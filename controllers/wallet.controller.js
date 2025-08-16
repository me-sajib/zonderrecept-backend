import mongoose from "mongoose";
import Email from "../lib/email/email.js";
import { WalletsModel } from "../models/wallets.model.js";
import { TransactionModel } from "../models/transaction.model.js";
import { UserModel } from "../models/user.model.js";
import { walletPaymentRequestEmailTemplate } from "../static/email/walletPaymentRequestEmailTemplate.js";
import { EmailHistoryModel } from "../models/email-history.model.js";
import { OrderModel } from "../models/order.model.js";

const saveEmailToHistory = async (
	transactionId,
	subject,
	body,
	recipient,
	sender,
	type
) => {
	try {
		await EmailHistoryModel.create({
			subject,
			body,
			recipient,
			sender,
			type,
			sentAt: new Date(),
		});
	} catch (error) {
		console.error("Error saving email to history:", error);
	}
};

// Get wallet by user email
export const getWalletByEmail = async (req, res) => {
	try {
		const { email } = req.params;

		if (!email) {
			return res
				.status(400)
				.json({ status: false, message: "Email is required" });
		}

		let wallet = await WalletsModel.findOne({ email });

		// If wallet doesn't exist, create one
		if (!wallet) {
			const user = await UserModel.findOne({ email });

			if (!user) {
				return res
					.status(404)
					.json({ status: false, message: "User not found" });
			}

			wallet = await WalletsModel.create({
				userId: user._id,
				email: user.email,
				balance: 0,
			});
		}

		return res.status(200).json({ status: true, data: wallet });
	} catch (error) {
		console.error("Error getting wallet:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Create a deposit transaction
export const createDeposit = async (req, res) => {
	const session = await mongoose.startSession();
	session.startTransaction();

	try {
		const { email, amount, paymentMethod, reference } = req.body;

		if (!email || !amount || !paymentMethod) {
			return res.status(400).json({
				status: false,
				message: "Email, amount, and payment method are required",
			});
		}

		if (amount <= 0) {
			return res
				.status(400)
				.json({ status: false, message: "Amount must be greater than 0" });
		}

		const user = await UserModel.findOne({ email });

		if (!user) {
			return res.status(404).json({ status: false, message: "User not found" });
		}

		let wallet = await WalletsModel.findOne({ email }).session(session);

		if (!wallet) {
			wallet = await WalletsModel.create(
				[
					{
						userId: user._id,
						email: user.email,
						balance: 0,
					},
				],
				{ session }
			);
			wallet = wallet[0];
		}

		// Create a pending transaction
		const transaction = await TransactionModel.create(
			[
				{
					walletId: wallet._id,
					userId: user._id,
					email: user.email,
					type: "deposit",
					amount: amount,
					status: "pending",
					paymentMethod,
					description: `Deposit via ${paymentMethod}`,
					reference: reference || `DEP-${Date.now()}`,
					paymentLinkSent: false,
				},
			],
			{ session }
		);

		await session.commitTransaction();
		session.endSession();

		return res.status(201).json({
			status: true,
			message: "Deposit transaction created",
			data: transaction[0],
		});
	} catch (error) {
		await session.abortTransaction();
		session.endSession();
		console.error("Error creating deposit:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Send payment link for deposit
export const sendPaymentLink = async (req, res) => {
	try {
		const { transactionId, payment_url, expiry_date } = req.body;

		if (!transactionId || !payment_url) {
			return res.status(400).json({
				status: false,
				message: "Transaction ID and payment URL are required",
			});
		}

		const transaction = await TransactionModel.findById(transactionId);

		if (!transaction) {
			return res
				.status(404)
				.json({ status: false, message: "Transaction not found" });
		}

		if (transaction.status !== "pending") {
			return res.status(400).json({
				status: false,
				message: `Transaction is already ${transaction.status}`,
			});
		}

		const user = await UserModel.findById(transaction.userId?._id);

		if (!user) {
			return res.status(404).json({ status: false, message: "User not found" });
		}

		// Update transaction with payment URL and mark as payment link sent
		transaction.paymentUrl = payment_url;
		transaction.expiryDate =
			expiry_date || new Date(Date.now() + 24 * 60 * 60 * 1000); // Default 24 hours
		transaction.paymentLinkSent = true;
		transaction.paymentLinkSentAt = new Date();
		await transaction.save();

		// Send email with payment link
		const site = "https://benzobestellen.com"; // Or get from user preferences
		const subject = "Betalingsverzoek voor wallet storting";

		const htmlContent = await walletPaymentRequestEmailTemplate({
			expiry_date: transaction.expiryDate,
			payment_url,
			name: user.firstName + " " + user.lastName || user.name,
			order_url: `${site}/dashboard/wallet`,
			orderDate: transaction.createdAt,
			site,
			order_items: [
				{
					name: `Wallet storting (${transaction.paymentMethod})`,
					quantity: 1,
					price: transaction.amount,
				},
			],
			shipping: 0,
			subtotal: transaction.amount,
			total: transaction.amount,
			support_url: `${site}/contact`,
		});

		try {
			await new Email(user, site).sendEmailTemplate(htmlContent, subject);

			// save email history - wallet_payment_request
			await saveEmailToHistory(
				transaction._id,
				subject,
				htmlContent,
				user.email,
				"contact@benzobestellen.com",
				"wallet_payment_request"
			);

			// result
			return res.status(200).json({
				status: true,
				message: "Payment link sent successfully",
			});
		} catch (emailError) {
			console.error("Error sending email:", emailError);
			return res.status(500).json({
				status: false,
				message: "Failed to send payment email",
				error: emailError.message,
			});
		}
	} catch (error) {
		console.error("Error sending payment link:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Complete a deposit transaction
export const completeDeposit = async (req, res) => {
	const session = await mongoose.startSession();
	session.startTransaction();

	try {
		const { transactionId } = req.params;

		if (!transactionId) {
			return res
				.status(400)
				.json({ status: false, message: "Transaction ID is required" });
		}

		const transaction =
			await TransactionModel.findById(transactionId).session(session);

		if (!transaction) {
			return res
				.status(404)
				.json({ status: false, message: "Transaction not found" });
		}

		if (transaction.status !== "pending") {
			return res.status(400).json({
				status: false,
				message: `Transaction is already ${transaction.status}`,
			});
		}

		const wallet = await WalletsModel.findById(transaction.walletId).session(
			session
		);

		if (!wallet) {
			return res
				.status(404)
				.json({ status: false, message: "Wallet not found" });
		}

		// Update wallet balance
		wallet.balance += Number(transaction.amount);
		await wallet.save({ session });

		// Update transaction status
		transaction.status = "completed";
		await transaction.save({ session });

		await session.commitTransaction();
		session.endSession();

		return res.status(200).json({
			status: true,
			message: "Deposit completed successfully",
			data: { transaction, wallet },
		});
	} catch (error) {
		await session.abortTransaction();
		session.endSession();
		console.error("Error completing deposit:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Pay for order using wallet balance
export const payOrderFromWallet = async (req, res) => {
	const session = await mongoose.startSession();
	session.startTransaction();

	try {
		const { orderId, email } = req.body;

		if (!orderId || !email) {
			return res
				.status(400)
				.json({ status: false, message: "Order ID and email are required" });
		}

		const order = await OrderModel.findById(orderId).session(session);

		if (!order) {
			return res
				.status(404)
				.json({ status: false, message: "Order not found" });
		}

		if (order.paymentStatus === "paid") {
			return res
				.status(400)
				.json({ status: false, message: "Order is already paid" });
		}

		const wallet = await WalletsModel.findOne({ email }).session(session);

		if (!wallet) {
			return res
				.status(404)
				.json({ status: false, message: "Wallet not found" });
		}

		const orderAmount =
			order.discountPrice > 0 ? order.discountPrice : order.totalAmount;

		if (wallet.balance < orderAmount) {
			return res.status(400).json({
				status: false,
				message: "Insufficient balance",
				data: {
					balance: wallet.balance,
					required: orderAmount,
					missing: orderAmount - Number(wallet.balance),
				},
			});
		}

		// Create transaction with reference number
		const reference = `ORD-${order._id}`;
		const transaction = await TransactionModel.create(
			[
				{
					walletId: wallet._id,
					userId: wallet.userId,
					email: wallet.email,
					type: "order_payment",
					amount: -orderAmount,
					status: "completed",
					orderId: order._id,
					description: `Payment for order #${order._id}`,
					reference: reference,
				},
			],
			{ session }
		);

		// Update wallet balance
		const previousBalance = wallet.balance;
		wallet.balance -= orderAmount;
		await wallet.save({ session });

		// Update order payment status
		order.paymentStatus = "paid";
		order.paymentMethod = "wallet";
		order.orderStatus = "ready-for-shipping";
		order.paymentReference = reference;
		order.paymentDate = new Date();
		await order.save({ session });

		await session.commitTransaction();
		session.endSession();

		return res.status(200).json({
			status: true,
			message: "Payment successful",
			data: {
				order,
				wallet,
				transaction: transaction[0],
				reference,
				previousBalance,
				newBalance: wallet.balance,
			},
		});
	} catch (error) {
		await session.abortTransaction();
		session.endSession();
		console.error("Error paying from wallet:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Get transaction history
export const getTransactionHistory = async (req, res) => {
	try {
		const { email } = req.params;

		if (!email) {
			return res
				.status(400)
				.json({ status: false, message: "Email is required" });
		}

		const transactions = await TransactionModel.find({ email })
			.sort({ createdAt: -1 })
			.populate("orderId", "orderNumber totalAmount");

		return res.status(200).json({ status: true, data: transactions });
	} catch (error) {
		console.error("Error getting transaction history:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Get transaction by ID
export const getTransactionById = async (req, res) => {
	try {
		const { id } = req.params;

		// Validate if the ID is a valid MongoDB ObjectId
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res
				.status(400)
				.json({ success: false, message: "Invalid transaction ID" });
		}

		// Find transaction by ID
		const transaction = await TransactionModel.findById(id).populate(
			"userId",
			"email firstName lastName"
		);

		if (!transaction) {
			return res
				.status(404)
				.json({ success: false, message: "Transaction not found" });
		}

		return res.status(200).json({ success: true, data: transaction });
	} catch (error) {
		console.error("Error getting transaction by ID:", error);
		return res.status(500).json({ success: false, message: "Server error" });
	}
};

// Get wallet spending analytics
export const getWalletAnalytics = async (req, res) => {
	try {
		const { email, period } = req.params;

		// Find user by email
		const user = await UserModel.findOne({ email });
		if (!user) {
			return res.status(404).json({ status: false, message: "User not found" });
		}

		// Set date range based on period
		const startDate = new Date();
		switch (period) {
			case "week":
				startDate.setDate(startDate.getDate() - 7);
				break;
			case "month":
				startDate.setMonth(startDate.getMonth() - 1);
				break;
			case "quarter":
				startDate.setMonth(startDate.getMonth() - 3);
				break;
			case "year":
				startDate.setFullYear(startDate.getFullYear() - 1);
				break;
			default:
				startDate.setMonth(startDate.getMonth() - 1); // Default to 1 month
		}

		// Get transactions within date range
		const transactions = await TransactionModel.find({
			userId: user._id,
			createdAt: { $gte: startDate },
		}).sort({ createdAt: 1 });

		// Calculate analytics data
		const totalSpent = transactions
			.filter((t) => t.type === "withdrawal" && t.status === "completed")
			.reduce((sum, t) => sum + t.amount, 0);

		const totalDeposited = transactions
			.filter((t) => t.type === "deposit" && t.status === "completed")
			.reduce((sum, t) => sum + t.amount, 0);

		// Get previous period for comparison
		const previousPeriodStart = new Date(startDate);
		switch (period) {
			case "week":
				previousPeriodStart.setDate(previousPeriodStart.getDate() - 7);
				break;
			case "month":
				previousPeriodStart.setMonth(previousPeriodStart.getMonth() - 1);
				break;
			case "quarter":
				previousPeriodStart.setMonth(previousPeriodStart.getMonth() - 3);
				break;
			case "year":
				previousPeriodStart.setFullYear(previousPeriodStart.getFullYear() - 1);
				break;
		}

		// Get previous period transactions
		const previousTransactions = await TransactionModel.find({
			userId: user._id,
			createdAt: { $gte: previousPeriodStart, $lt: startDate },
		});

		const previousTotalSpent = previousTransactions
			.filter((t) => t.type === "withdrawal" && t.status === "completed")
			.reduce((sum, t) => sum + t.amount, 0);

		// Calculate spending trend percentage
		let spendingTrend = 0;
		if (previousTotalSpent > 0) {
			spendingTrend =
				((totalSpent - previousTotalSpent) / previousTotalSpent) * 100;
		}

		// Get transaction count
		const transactionCount = transactions.filter(
			(t) => t.status === "completed"
		).length;

		// Calculate average spending
		const averageSpending =
			transactionCount > 0 ? totalSpent / transactionCount : 0;

		// Find largest transaction
		const completedTransactions = transactions.filter(
			(t) => t.status === "completed" && t.type === "withdrawal"
		);
		let largestTransaction = null;
		if (completedTransactions.length > 0) {
			largestTransaction = completedTransactions.reduce((max, t) =>
				t.amount > max.amount ? t : max
			);
		}

		// Group transactions by category
		const categories = {};
		completedTransactions.forEach((t) => {
			const category = t.category || "Other";
			if (!categories[category]) {
				categories[category] = 0;
			}
			categories[category] += t.amount;
		});

		// Convert to array for chart
		const categoryData = Object.entries(categories).map(([name, value]) => ({
			name,
			value,
		}));

		// Find most frequent category
		let mostFrequentCategory = null;
		let maxAmount = 0;
		for (const [category, amount] of Object.entries(categories)) {
			if (amount > maxAmount) {
				maxAmount = amount;
				mostFrequentCategory = category;
			}
		}

		// Group transactions by day for timeline
		const timelineData = [];
		const dateMap = new Map();

		transactions
			.filter((t) => t.type === "withdrawal" && t.status === "completed")
			.forEach((t) => {
				const date = new Date(t.createdAt).toISOString().split("T")[0];
				if (!dateMap.has(date)) {
					dateMap.set(date, 0);
				}
				dateMap.set(date, dateMap.get(date) + t.amount);
			});

		for (const [date, amount] of dateMap.entries()) {
			timelineData.push({ date, amount });
		}

		// Sort timeline data by date
		timelineData.sort((a, b) => new Date(a.date) - new Date(b.date));

		// Prepare response
		const analyticsData = {
			summary: {
				totalSpent,
				totalDeposited,
				spendingTrend: Number.parseFloat(spendingTrend.toFixed(2)),
				transactionCount,
				averageSpending,
				largestTransaction: largestTransaction
					? {
							amount: largestTransaction.amount,
							date: largestTransaction.createdAt,
							description: largestTransaction.description,
						}
					: null,
				mostFrequentCategory,
			},
			charts: {
				categoryData,
				timelineData,
			},
		};

		return res.status(200).json({ status: true, data: analyticsData });
	} catch (error) {
		console.error("Error getting wallet analytics:", error);
		return res.status(500).json({
			status: false,
			message: "Er is een fout opgetreden bij het ophalen van de gegevens",
		});
	}
};

// Admin: Get all transactions with pagination and filters
export const getAdminWalletTransactions = async (req, res) => {
	try {
		const {
			page = 1,
			limit = 10,
			search,
			status,
			type,
			dateFilter,
			sortField = "createdAt",
			sortDirection = "desc",
		} = req.query;

		// Build query
		const query = {};

		// Search filter
		if (search) {
			query.email = { $regex: search, $options: "i" };
		}

		// Status filter - handle payment link sent status
		if (status && status !== "all") {
			if (status === "payment_link_sent") {
				query.paymentLinkSent = true;
				query.status = "pending";
			} else {
				query.status = status;
			}
		}

		// Type filter
		if (type && type !== "all") {
			query.type = type;
		}

		// Date filter
		if (dateFilter && dateFilter !== "all") {
			const now = new Date();
			let startDate;

			switch (dateFilter) {
				case "today":
					startDate = new Date(now.setHours(0, 0, 0, 0));
					break;
				case "week":
					startDate = new Date(now);
					startDate.setDate(startDate.getDate() - 7);
					break;
				case "month":
					startDate = new Date(now);
					startDate.setMonth(startDate.getMonth() - 1);
					break;
			}

			if (startDate) {
				query.createdAt = { $gte: startDate };
			}
		}

		// Build sort object
		const sort = {};
		sort[sortField] = sortDirection === "asc" ? 1 : -1;

		// Calculate pagination
		const skip = (Number.parseInt(page) - 1) * Number.parseInt(limit);

		// Execute query with pagination
		const [transactions, totalCount] = await Promise.all([
			TransactionModel.find(query)
				.sort(sort)
				.skip(skip)
				.limit(Number.parseInt(limit))
				.populate("userId", "firstName lastName email")
				.populate("orderId", "orderNumber totalAmount"),
			TransactionModel.countDocuments(query),
		]);

		return res.status(200).json({
			status: true,
			data: {
				transactions,
				totalCount,
				currentPage: Number.parseInt(page),
				totalPages: Math.ceil(totalCount / Number.parseInt(limit)),
				hasNextPage: skip + Number.parseInt(limit) < totalCount,
				hasPrevPage: Number.parseInt(page) > 1,
			},
		});
	} catch (error) {
		console.error("Error getting admin wallet transactions:", error);
		return res.status(500).json({
			status: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Admin: Get all transactions
export const getAllTransactions = async (req, res) => {
	try {
		const transactions = await TransactionModel.find({}).sort({
			createdAt: -1,
		});

		return res.status(200).json({ status: true, data: transactions });
	} catch (error) {
		console.error("Error getting all transactions:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};

// Admin: Manually adjust wallet balance
export const adjustWalletBalance = async (req, res) => {
	const session = await mongoose.startSession();
	session.startTransaction();

	try {
		const { email, amount, description } = req.body;

		if (!email || amount === undefined || !description) {
			return res.status(400).json({
				status: false,
				message: "Email, amount, and description are required",
			});
		}

		const wallet = await WalletsModel.findOne({ email }).session(session);

		if (!wallet) {
			return res
				.status(404)
				.json({ status: false, message: "Wallet not found" });
		}

		// Prevent negative balance
		if (wallet.balance + amount < 0) {
			return res.status(400).json({
				status: false,
				message: "Adjustment would result in negative balance",
			});
		}

		// Create transaction record
		const transactionType = amount > 0 ? "deposit" : "withdrawal";
		await TransactionModel.create(
			[
				{
					walletId: wallet._id,
					userId: wallet.userId,
					email: wallet.email,
					type: transactionType,
					amount: Math.abs(amount),
					status: "completed",
					description: description,
					reference: `ADJ-${Date.now()}`,
				},
			],
			{ session }
		);

		// Update wallet balance
		wallet.balance += amount;
		await wallet.save({ session });

		await session.commitTransaction();
		session.endSession();

		return res.status(200).json({
			status: true,
			message: "Wallet balance adjusted successfully",
			data: wallet,
		});
	} catch (error) {
		await session.abortTransaction();
		session.endSession();
		console.error("Error adjusting wallet balance:", error);
		return res
			.status(500)
			.json({ status: false, message: "Server error", error: error.message });
	}
};
