import mongoose from "mongoose";

const emailHistorySchema = new mongoose.Schema(
	{
		orderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Order",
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
				"shipping_update",
				"order_delivered",
				"ticket_reply",
				"marketing",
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

export const EmailHistoryModel = mongoose.model(
	"EmailHistory",
	emailHistorySchema
);
