import mongoose from "mongoose";

const ordersEmailHistorySchema = new mongoose.Schema(
	{
		orderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Order",
			required: false,
		},
		transactionId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Transaction",
			required: false,
		},
		globalId: {
			type: String,
			required: false,
		},
		subject: {
			type: String,
			required: true,
		},
		body: {
			type: String,
			required: true,
		},
		recipient: {
			type: String,
			required: true,
		},
		sender: {
			type: String,
			required: true,
		},
		type: {
			type: String,
			enum: [
				"payment_request",
				"wallet_payment_request",
				"order_confirmation",
				"order_update",
				"shipping_update",
				"ticket_reply",
				"order_delivered",
				"new_order",
				"other",
			],
			default: "other",
		},
		sentAt: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
	}
);

export const OrderEmailHistoryModel = mongoose.model(
	"OrderEmailHistory",
	ordersEmailHistorySchema
);
