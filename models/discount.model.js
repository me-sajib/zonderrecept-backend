import mongoose from "mongoose";

const discountSchema = new mongoose.Schema(
	{
		discountCode: { type: String, required: true },
		discountPresentence: { type: Number, required: true },
		expiry: { type: Date },
		active: { type: Boolean, default: true },

		// Nieuwe velden voor Trustpilot kortingen
		discountType: {
			type: String,
			enum: ["regular", "trustpilot_review", "referral", "seasonal", "welcome"],
			default: "regular",
		},
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: false,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: false,
		},
		metadata: {
			type: Object,
			default: {},
		},
		usageLimit: {
			type: Number,
			default: 0, // 0 betekent onbeperkt gebruik
		},
		usageCount: {
			type: Number,
			default: 0,
		},
	},
	{ timestamps: true }
);

// Voeg een index toe voor sneller zoeken op discountCode
discountSchema.index({ discountCode: 1 }, { unique: true });

// Voeg een index toe voor het filteren op discountType
discountSchema.index({ discountType: 1 });

// Voeg een samengestelde index toe voor het zoeken op userId en discountType
discountSchema.index({ userId: 1, discountType: 1 });

export const DiscountModel = mongoose.model("Discount", discountSchema);
