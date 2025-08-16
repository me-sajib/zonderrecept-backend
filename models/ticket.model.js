import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema({
	filename: {
		type: String,
		required: true,
	},
	originalName: {
		type: String,
		required: true,
	},
	mimetype: {
		type: String,
		required: true,
	},
	size: {
		type: Number,
		required: true,
	},
	path: {
		type: String,
		required: true,
	},
	uploadedAt: {
		type: Date,
		default: Date.now,
	},
});

const ticketSchema = new mongoose.Schema(
	{
		subject: {
			type: String,
			required: [true, "Subject is required"],
			trim: true,
		},
		message: {
			type: String,
			required: [true, "Message is required"],
			trim: true,
		},
		status: {
			type: String,
			enum: ["open", "in-progress", "resolved", "closed"],
			default: "open",
		},
		priority: {
			type: String,
			enum: ["low", "medium", "high", "urgent"],
			default: "medium",
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: function () {
				return !this.isGuest;
			},
		},
		// Guest user fields
		isGuest: {
			type: Boolean,
			default: false,
		},
		guestName: {
			type: String,
			required: function () {
				return this.isGuest;
			},
			trim: true,
		},
		guestEmail: {
			type: String,
			required: function () {
				return this.isGuest;
			},
			trim: true,
			lowercase: true,
		},
		attachments: [attachmentSchema],
		responses: [
			{
				message: {
					type: String,
					required: true,
				},
				isAdmin: {
					type: Boolean,
					default: false,
				},
				attachments: [attachmentSchema],
				createdAt: {
					type: Date,
					default: Date.now,
				},
			},
		],
	},
	{ timestamps: true }
);

export const TicketModel = mongoose.model("Ticket", ticketSchema);
