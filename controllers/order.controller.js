import { OrderModel } from "../models/order.model.js";
import { newOrderEmailTemplate } from "../static/email/newOrderEmailTemplate.js";
import { newOrderAdminTemplate } from "../static/email/newOrderAdminTemplate.js";
import { UserModel } from "../models/user.model.js";
import Email from "../lib/email/email.js";
import bcrypt from "bcryptjs";
import { OrderEditHistoryModel } from "../models/order-edit-history.model.js";
import mongoose from "mongoose";
import { NotificationModel } from "../models/notification.model.js";
import { DiscountModel } from "../models/discount.model.js";
import { OrderEmailHistoryModel } from "../models/order-email-history.model.js";
import { validateDiscount } from "../utils/discountUtils.js";
import { orderStatusUpdateEmailTemplate } from "../static/email/orderStatusUpdateEmailTemplate.js";
import { saveEmailToHistory } from "./email.controller.js";
import { v4 as uuidv4 } from "uuid";
import { orderPaymentConfirmationTemplate } from "../static/email/orderPaymentConfirmationTemplate.js";
import { bankPaymentDetailsTemplate } from "../static/email/bankPaymentDetailsTemplate.js";

export const getAllOrders = async (req, res) => {
	const orders = await OrderModel.find({}).sort({ createdAt: -1 });

	res.json({ status: true, data: orders });
};

export const getOrderById = async (req, res) => {
	// const order = await OrderModel.findById(req.params.id);

	if (!req.params.id) {
		return res.send({
			message: "orderid required",
			success: false,
		});
	}

	const order = await OrderModel.findById({ _id: req.params.id });
	if (!order) {
		return res.json({ status: false, message: "Order not found" });
	}
	res.json({ status: true, data: order });
};

export const getOrderByCustomer = async (req, res) => {
	// show desc
	const orders = await OrderModel.find({ email: req.params.email }).sort({
		createdAt: -1,
	});
	if (!orders) {
		return res.json({ status: false, message: "No orders found" });
	}
	res.json({ status: true, data: orders });
};

export const createOrder = async (req, res) => {
	const {
		user,
		email,
		firstName,
		lastName,
		street,
		house,
		address,
		city,
		country,
		postalCode,
		phone,
		items,
		site,
		paymentStatus,
		paymentMethod,
		discountPrice,
		discountAmount,
		discountPercentage,
		discountCode,
		isGuestOrder,
	} = req.body;

	// Calculate total amount and verify stock
	let subtotal = 0;
	for (const item of items) {
		// Use totalPrice if available (from tiered pricing), otherwise calculate
		if (item.totalPrice) {
			subtotal += item.totalPrice;
		} else {
			subtotal += item.price * item.quantity;
		}
	}
	const fullName = firstName + " " + lastName;
	const userData = await UserModel.findOne({ email: user.email });
	const orderData = await OrderModel.find({});

	const shipping = 5;

	const totalAmount = subtotal + shipping;

	const orderCreated = {
		orderNumber: `300${orderData.length + 2}`,
		firstName,
		lastName,
		phone,
		user,
		email,
		items: items.map((item) => ({
			...item,
			price: item.price,
		})),
		totalAmount,
		streetNumber: street,
		houseNumber: house,
		address,
		city,
		postalCode,
		country,
		shipping,
		subtotal,
		paymentMethod,
		paymentStatus,
		isGuestOrder: isGuestOrder,
		site,
	};

	if (discountPrice) {
		orderCreated.discountPrice = discountPrice;
		orderCreated.discountAmount = discountAmount;
		orderCreated.discountPercentage = discountPercentage;
		orderCreated.discountCode = discountCode;
	}

	const order = await OrderModel.create(orderCreated);

	const sendOrderEmail = async ({ name, site, orderId, support_url }) => {
		// Prepare the HTML content for the user and admin email templates
		const htmlContentUser = await newOrderEmailTemplate({
			name,
			site,
			support_url,
			orderId,
		});

		const bankPaymentDetailsContent = await bankPaymentDetailsTemplate({
			name,
			totalAmount,
			orderId,
		});

		// save email to orderEmailHistory
		const bankPaymentDetailsHistory = await OrderEmailHistoryModel.create({
			orderId: order._id,
			subject: "Betaalgegevens voor uw bestelling",
			body: bankPaymentDetailsContent,
			recipient: user.email,
			sender: "info@zonderrecept.net",
			type: "payment_request",
		});

		// save email history to db
		const saveOrderHistoryEmail = await OrderEmailHistoryModel.create({
			orderId: order._id,
			subject: "Uw bestelling is succesvol geplaatst!",
			body: htmlContentUser,
			recipient: user.email,
			sender: "info@zonderrecept.net",
			type: "new_order",
		});

		const emailPromises = [
			new Email(user, site).sendEmailTemplate(
				htmlContentUser,
				"Uw bestelling is succesvol geplaatst!"
			),
		];

		// after order email send then 5 seconds later send the bank payment details email
		setTimeout(async () => {
			await new Email(user, site).sendEmailTemplate(
				bankPaymentDetailsContent,
				"Betaalgegevens voor uw bestelling"
			);
		}, 5000);

		try {
			await Promise.all(emailPromises);
		} catch (err) {
			// Detailed error logging
			console.error("Error sending emails:", err);
			// Optional: Send failure notifications or handle retries
		}
	};

	// Usage:
	sendOrderEmail({
		name: userData?.name || fullName,
		email,
		items,
		site,
		totalAmount,
		orderId: order?.orderNumber || order._id,
		adminOrderLink: "https://zonderrecept.net/admin",
		orderDate: order.createdAt,
		support_url:
			site === "https://zonderrecept.net"
				? "https://zonderrecept.net/contact"
				: "https://zolpidem-kopen.net/contact",
	});

	res.send({
		status: true,
		data: order,
		message: "Order created successfully",
	});
};

export const createCustomOrder = async (req, res) => {
	const {
		email,
		firstName,
		lastName,
		address,
		streetNumber,
		houseNumber,
		city,
		country,
		postalCode,
		phone,
		items,
		site,
		paymentStatus,
		paymentMethod,
	} = req.body;

	// Calculate total amount and verify stock
	let subtotal = 0;
	for (const item of items) {
		subtotal += item.price * item.quantity;
	}
	const fullName = firstName + " " + lastName;
	const userData = await UserModel.findOne({ email: email });

	let user;

	if (!userData) {
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash("1234", salt);

		// Create user
		user = await UserModel.create({
			name: fullName,
			email,
			password: hashedPassword,
		});
	}

	const shipping = 10;

	const totalAmount = subtotal + shipping;

	const order = await OrderModel.create({
		orderNumber: `BENZO-${uuidv4().slice(0, 8).toUpperCase()}`,
		firstName,
		lastName,
		phone,
		user: userData || user,
		email,
		items: items.map((item) => ({
			...item,
			price: item.price,
		})),
		totalAmount,
		address,
		streetNumber,
		houseNumber,
		city,
		postalCode,
		country,
		shipping,
		subtotal,
		paymentMethod,
		paymentStatus,
		site,
	});

	// const admins = await AdminModel.find({});

	const sendOrderEmail = async ({
		name,
		email,
		site,
		orderId,
		adminOrderLink,
		items,
		orderDate,
		support_url,
		totalAmount,
	}) => {
		// Prepare the HTML content for the user and admin email templates
		const htmlContentUser = await newOrderEmailTemplate({
			name,
			site,
			support_url,
			orderId,
		});

		const htmlContentAdmin = await newOrderAdminTemplate({
			name,
			email,
			items,
			site,
			totalAmount,
			orderId,
			adminOrderLink,
			orderDate,
		});

		// Create an array of promises to send emails in parallel
		const emailPromises = [
			new Email(userData || user, site).sendEmailTemplate(
				htmlContentUser,
				"Uw bestelling is succesvol geplaatst!"
			),

			new Email("", site).sendEmailTemplate(
				htmlContentAdmin,
				"Nieuwe bestelling plaatsen bij Admin"
			),
		];

		try {
			// Wait for both emails to be sent
			await Promise.all(emailPromises);
		} catch (err) {
			// Detailed error logging
			console.error("Error sending emails:", err);
			// Optional: Send failure notifications or handle retries
		}
	};

	// Usage:
	sendOrderEmail({
		name: fullName,
		email,
		items,
		site,
		totalAmount,
		orderId: order?.orderNumber,
		adminOrderLink: "https://zonderrecept.net/admin",
		orderDate: order.createdAt,
		support_url:
			site === "https://zonderrecept.net"
				? "https://zonderrecept.net/contact"
				: "https://zolpidem-kopen.net/contact",
	});

	res.send({
		status: true,
		data: order,
		message: "Order created successfully",
	});
};

export const orderUpdate = async (req, res) => {
	try {
		const { id } = req.params;
		const {
			items,
			streetNumber,
			houseNumber,
			address,
			city,
			postalCode,
			country,
			notes,
			phone,
			orderStatus,
			paymentStatus,
			paymentMethod,
			discountType,
			discountCode,
			discountPercentage,
			discountAmount,
			discountPrice,
		} = req.body;

		// Validate the order ID
		if (!mongoose.Types.ObjectId.isValid(id)) {
			console.log("Invalid order ID format:", id);
			return res.status(400).json({
				status: false,
				message: "Invalid order ID format",
			});
		}

		// Find the order
		const order = await OrderModel.findById(id);

		if (!order) {
			console.log("Order not found:", id);
			return res.status(404).json({
				status: false,
				message: "Order not found",
			});
		}

		// Check if order can be edited based on status
		const canEditQuantity =
			order.paymentStatus !== "paid" &&
			(order.orderStatus === "processing" || order.orderStatus === "pending");
		const canEditShipping = !["shipped", "delivered"].includes(
			order.orderStatus
		);

		// Create update object and track changes
		const updateData = {};
		const changes = {};

		// Handle items update (only if not paid)
		if (items && Array.isArray(items)) {
			if (!canEditQuantity) {
				console.log("Cannot modify items for paid orders");
				return res.status(400).json({
					status: false,
					message: "Cannot modify items for orders that have already been paid",
				});
			}

			updateData.items = items;
			changes.items = true;

			// Recalculate totals
			const subtotal = items.reduce(
				(sum, item) => sum + item.price * item.quantity,
				0
			);
			updateData.subtotal = subtotal;
			updateData.totalAmount = subtotal + (order.shipping || 5.0); // Default to 5.0 if shipping is not set
			changes.subtotal = true;
			changes.totalAmount = true;
		}

		// Handle shipping address update (only if not shipped)
		if (!canEditShipping && (address || city || postalCode || country)) {
			console.log("Cannot update shipping address for shipped orders");
			return res.status(400).json({
				status: false,
				message: "Cannot update shipping address for shipped orders",
			});
		}

		// Update shipping address fields if provided
		if (address) {
			updateData.address = address;
			changes.address = true;
		}

		if (streetNumber) {
			updateData.streetNumber = streetNumber;
			changes.streetNumber = true;
		}

		if (houseNumber) {
			updateData.houseNumber = houseNumber;
			changes.houseNumber = true;
		}

		if (city) {
			updateData.city = city;
			changes.city = true;
		}

		if (postalCode) {
			updateData.postalCode = postalCode;
			changes.postalCode = true;
		}

		if (country) {
			updateData.country = country;
			changes.country = true;
		}

		// Phone can always be updated
		if (phone) {
			updateData.phone = phone;
			changes.phone = true;
		}

		// Notes can always be updated
		if (notes !== undefined) {
			updateData.notes = notes;
			changes.notes = true;
		}

		// update order status if provided
		if (orderStatus) {
			updateData.orderStatus = orderStatus;
			changes.orderStatus = true;
		}

		// update payment status if provided
		if (paymentStatus) {
			updateData.paymentStatus = paymentStatus;
			changes.paymentStatus = true;
		}

		// paymentMethod
		if (paymentMethod) {
			updateData.paymentMethod = paymentMethod;
			changes.paymentMethod = true;
		}

		// update discount code if provided
		if (discountCode || discountCode === "") {
			updateData.discountCode = discountCode;
			changes.discountCode = true;
		}

		// update discount presentence if provided
		if (discountPercentage || discountPercentage === 0) {
			updateData.discountPercentage = discountPercentage;
			changes.discountPercentage = true;
		}

		// update discount amount if provided
		if (discountAmount || discountAmount === 0) {
			updateData.discountAmount = discountAmount;
			changes.discountAmount = true;
		}

		// update discount price if provided
		if (discountPrice || discountPrice === 0 || updateData.discountPrice) {
			updateData.discountPrice = discountPrice;
			changes.discountPrice = true;
		}

		if (discountType) {
			updateData.discountType = discountType;
			changes.discountType = true;
		}

		// Update the order
		const updatedOrder = await OrderModel.findByIdAndUpdate(
			id,
			{ $set: updateData },
			{ new: true }
		);

		if (!updatedOrder) {
			console.log("Failed to update order");
			return res.status(500).json({
				status: false,
				message: "Failed to update order",
			});
		}

		// Track order edit history
		try {
			await OrderEditHistoryModel.create({
				orderId: order._id,
				userId: req.user?._id || null,
				changes,
				previousState: {
					items: order.items,
					address: order.address,
					streetNumber: order.streetNumber,
					houseNumber: order.houseNumber,
					city: order.city,
					postalCode: order.postalCode,
					country: order.country,
					phone: order.phone,
					notes: order.notes,
					subtotal: order.subtotal,
					totalAmount: order.totalAmount,
				},
				newState: {
					items: updateData.items || order.items,
					address: updateData.address || order.address,
					streetNumber: updateData.streetNumber || order.streetNumber,
					houseNumber: updateData.houseNumber || order.houseNumber,
					city: updateData.city || order.city,
					postalCode: updateData.postalCode || order.postalCode,
					country: updateData.country || order.country,
					phone: updateData.phone || order.phone,
					notes: updateData.notes || order.notes,
					subtotal: updateData.subtotal || order.subtotal,
					totalAmount: updateData.totalAmount || order.totalAmount,
				},
			});

			// send email to customer was updated his order
			const htmlContent = await orderStatusUpdateEmailTemplate({
				customerName: order.user.name,
				orderId: order?.orderNumber || order._id,
				orderStatus: updateData?.orderStatus || order.orderStatus,
				orderItems: updateData.items || order.items,
				totalAmount:
					order?.discountPercentage > 0
						? order.discountPrice
						: order.totalAmount,
				orderUrl: `https://zonderrecept.net/dashboard/orders/${order._id}`,
				orderDate: order.createdAt,
			});

			// when payment status is paid then send email to customer
			if (updateData.paymentStatus === "paid") {
				const confirmPayHtmlContent = await orderPaymentConfirmationTemplate({
					customerName: order.user.name,
					orderId: order?.orderNumber || order._id,
					paymentMethod: order.paymentMethod,
					totalAmount:
						order?.discountPercentage > 0
							? order.discountPrice
							: order.totalAmount,
					orderUrl: `https://zonderrecept.net/dashboard/orders/${order._id}`,
					orderDate: order.createdAt,
				});
				await new Email(order.user, "zonderrecept.net").sendEmailTemplate(
					confirmPayHtmlContent,
					"Uw betaling is succesvol ontvangen"
				);
			}

			if (
				updateData.orderStatus === "shipped" ||
				updateData.orderStatus === "resend" ||
				updateData.orderStatus === "ready-for-shipping" ||
				updateData.orderStatus === "cancelled"
			) {
				await new Email(order.user, "zonderrecept.net").sendEmailTemplate(
					htmlContent,
					"Uw bestelstatus is gewijzigd"
				);
			}

			// await new Email(order.user, "zonderrecept.net").sendEmailTemplate(
			// 	htmlContent,
			// 	"Bestelstatus gewijzigd"
			// );

			const sender = "info@zonderrecept.net";

			await saveEmailToHistory(
				order._id,
				"Bestelstatus gewijzigd",
				htmlContent,
				order.email,
				sender,
				"order_update"
			);
		} catch (historyError) {
			console.error("Error creating edit history:", historyError);
			// Continue execution even if history tracking fails
		}

		// Create a notification for the admin
		try {
			await NotificationModel.create({
				userId: order.user || "system",
				message: `Order #${order._id} was edited by customer`,
				type: "order",
				actionUrl: `/admin/orders/${order._id}`,
				orderId: order._id,
			});
		} catch (notificationError) {
			console.error("Error creating notification:", notificationError);
			// Continue execution even if notification creation fails
		}

		return res.status(200).json({
			status: true,
			message: "Order updated successfully",
			data: updatedOrder,
			changes,
		});
	} catch (error) {
		console.error("Error updating order:", error);
		return res.status(500).json({
			status: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Delete an order

export const deleteOrder = async (req, res) => {
	const { id } = req.params;

	if (!id) {
		return res.send({
			success: false,
			message: "order id required",
		});
	}
	const result = await OrderModel.deleteOne({ _id: id });
	res.status(200).send({ status: true, result, message: "Order deleted" });
};

export const getDiscount = async (req, res) => {
	try {
		const { discountCode } = req.body;

		if (!discountCode) {
			return res.send({
				success: false,
				message: "invalid request body",
			});
		}

		if (discountCode) {
			const discountValidation = await validateDiscount(discountCode);

			if (!discountValidation.valid) {
				return res.status(202).json({
					success: false,
					message: discountValidation.message,
				});
			}
			// Controleer of de kortingspercentage overeenkomt met wat in de database staat
			// // Dit is een extra veiligheidscontrole om manipulatie te voorkomen
			// if (discountValidation.discount.value !== discountPercentage) {
			// 	return res.status(202).json({
			// 		status: false,
			// 		message: "Ongeldige kortingspercentage",
			// 	});
			// }
		}

		// find Discount
		const findDiscount = await DiscountModel.findOne({ discountCode });
		if (!findDiscount) {
			return res.send({
				success: false,
				message: "Kortingscode komt niet overeen",
			});
		}
		if (!findDiscount.active) {
			return res.send({
				success: false,
				message: "Kortingscode uitgeschakeld",
			});
		}

		// discount usageLimit check
		if (findDiscount.usageLimit > 0) {
			if (findDiscount.usageCount >= findDiscount.usageLimit) {
				return res.send({
					success: false,
					message: "Kortingscode is uitgevoerd",
				});
			}

			// update discount usageCount
			await DiscountModel.findOneAndUpdate(
				{ discountCode: discountCode },
				{ $inc: { usageCount: 1 } }
			);
		}

		// static discount
		return res.send({
			success: true,
			discount: findDiscount?.discountPresentence,
		});
	} catch (error) {
		console.log(error);
	}
};

/**
 * Update an order
 * This is the main endpoint used by the frontend to update orders
 */

// Keep the existing customerEditOrder function for backward compatibility
export const customerEditOrder = async (req, res) => {
	try {
		const { id } = req.params;
		const { items, address, city, postalCode, country, phone, notes } =
			req.body;
		const userId = req.user?._id; // Assuming you have authentication middleware

		// Find the order
		const order = await OrderModel.findById(id);

		if (!order) {
			return res.status(404).json({
				status: false,
				message: "Order not found",
			});
		}

		// Check if order belongs to the user (if user is authenticated)
		if (userId && order.user && order.user.toString() !== userId.toString()) {
			return res.status(403).json({
				status: false,
				message: "You are not authorized to edit this order",
			});
		}

		// Check if order can be edited (only processing orders)
		if (order.orderStatus !== "processing" && order.orderStatus !== "pending") {
			return res.status(400).json({
				status: false,
				message: "Only orders in processing or pending status can be edited",
			});
		}

		// Create update object
		const updateData = {};
		const changes = {};

		// Handle items update (only if not paid)
		if (items && order.paymentStatus !== "paid") {
			updateData.items = items;
			changes.items = true;

			// Recalculate totals
			const subtotal = items.reduce(
				(sum, item) => sum + item.price * item.quantity,
				0
			);
			updateData.subtotal = subtotal;
			updateData.totalAmount = subtotal + order.shipping;
			changes.subtotal = true;
			changes.totalAmount = true;
		} else if (items && order.paymentStatus === "paid") {
			return res.status(400).json({
				status: false,
				message: "Cannot modify items for orders that have already been paid",
			});
		}

		// Handle shipping address update (only if not shipped)
		if (["shipped", "delivered"].includes(order.orderStatus)) {
			// Cannot update shipping for shipped orders
			if (address || city || postalCode || country) {
				return res.status(400).json({
					status: false,
					message: "Cannot update shipping address for shipped orders",
				});
			}
		} else {
			// Can update shipping address
			if (address) {
				updateData.address = address;
				changes.address = true;
			}
			if (city) {
				updateData.city = city;
				changes.city = true;
			}
			if (postalCode) {
				updateData.postalCode = postalCode;
				changes.postalCode = true;
			}
			if (country) {
				updateData.country = country;
				changes.country = true;
			}
		}

		// Phone can always be updated
		if (phone) {
			updateData.phone = phone;
			changes.phone = true;
		}

		// Notes can always be updated
		if (notes !== undefined) {
			updateData.notes = notes;
			changes.notes = true;
		}

		// If nothing was changed
		if (Object.keys(changes).length === 0) {
			return res.status(400).json({
				status: false,
				message: "No changes were made to the order",
			});
		}

		// Update the order
		const updatedOrder = await OrderModel.findByIdAndUpdate(
			id,
			{ $set: updateData },
			{ new: true }
		);

		// Track order edit history
		try {
			await OrderEditHistoryModel.create({
				orderId: order._id,
				userId: req.user?._id || null,
				changes,
				previousState: {
					items: order.items,
					address: order.address,
					city: order.city,
					postalCode: order.postalCode,
					country: order.country,
					phone: order.phone,
					notes: order.notes,
					subtotal: order.subtotal,
					totalAmount: order.totalAmount,
				},
				newState: {
					items: updateData.items || order.items,
					address: updateData.address || order.address,
					city: updateData.city || order.city,
					postalCode: updateData.postalCode || order.postalCode,
					country: updateData.country || order.country,
					phone: updateData.phone || order.phone,
					notes: updateData.notes || order.notes,
					subtotal: updateData.subtotal || order.subtotal,
					totalAmount: updateData.totalAmount || order.totalAmount,
				},
			});
		} catch (historyError) {
			console.error("Error creating edit history:", historyError);
		}

		// Create a notification for the admin
		try {
			await NotificationModel.create({
				userId: order.user || "system",
				message: `Order #${order._id} was edited by customer`,
				type: "order",
				actionUrl: `/admin/orders/${order._id}`,
				orderId: order._id,
			});
		} catch (notificationError) {
			console.error("Error creating notification:", notificationError);
		}

		// Send email notifications

		return res.status(200).json({
			status: true,
			message: "Order updated successfully",
			data: updatedOrder,
			changes,
		});
	} catch (error) {
		console.error("Error updating order:", error);
		return res.status(500).json({
			status: false,
			message: "Server error",
			error: error.message,
		});
	}
};

/**
 * Get order by ID
 */

/**
 * Get order edit history
 */
export const getOrderEditHistory = async (req, res) => {
	try {
		const { orderId } = req.params;

		// Validate the order ID
		if (!mongoose.Types.ObjectId.isValid(orderId)) {
			return res.status(400).json({
				status: false,
				message: "Invalid order ID format",
			});
		}

		// Find the order to check if it exists
		const order = await OrderModel.findById(orderId);

		if (!order) {
			return res.status(404).json({
				status: false,
				message: "Order not found",
			});
		}

		const history = await OrderEditHistoryModel.find({ orderId })
			.sort({ editedAt: -1 })
			.populate("userId", "name email");

		return res.status(200).json({
			status: true,
			data: history,
		});
	} catch (error) {
		console.error("Error fetching order edit history:", error);
		return res.status(500).json({
			status: false,
			message: "Server error",
			error: error.message,
		});
	}
};

/**
 * Check if an order can be edited
 */
export const getOrderEditability = async (req, res) => {
	try {
		const { id } = req.params;

		// Validate the order ID
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				status: false,
				message: "Invalid order ID format",
			});
		}

		const order = await OrderModel.findById(id);

		if (!order) {
			return res.status(404).json({
				status: false,
				message: "Order not found",
			});
		}

		// Determine what can be edited
		const canEditQuantity =
			order.paymentStatus !== "paid" &&
			(order.orderStatus === "processing" || order.orderStatus === "pending");

		const canEditShipping = !["shipped", "delivered"].includes(
			order.orderStatus
		);

		const canEdit =
			order.orderStatus === "processing" || order.orderStatus === "pending";

		return res.status(200).json({
			status: true,
			data: {
				canEdit,
				canEditQuantity,
				canEditShipping,
			},
		});
	} catch (error) {
		console.error("Error checking order editability:", error);
		return res.status(500).json({
			status: false,
			message: "Server error",
			error: error.message,
		});
	}
};
