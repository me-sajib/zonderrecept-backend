import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
	userId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true,
	},
	type: {
		type: String,
		enum: ["home", "work", "billing", "shipping", "other"],
		default: "home",
	},
	label: {
		type: String,
		required: true, // Custom label like "Home", "Office", "Mom's House"
	},
	firstName: {
		type: String,
		required: true,
	},
	lastName: {
		type: String,
		required: true,
	},
	company: {
		type: String,
		default: "",
	},
	street: {
		type: String,
		required: true,
	},
	house: {
		type: String,
		required: true,
	},
	address: {
		type: String,
		required: true,
	},
	city: {
		type: String,
		required: true,
	},
	postalCode: {
		type: String,
		required: true,
	},
	country: {
		type: String,
		required: true,
		default: "NL",
	},
	phone: {
		type: String,
		default: "",
	},
	isDefault: {
		type: Boolean,
		default: false,
	},
	createdAt: {
		type: Date,
		default: Date.now,
	},
	updatedAt: {
		type: Date,
		default: Date.now,
	},
});

// Ensure only one default address per user
addressSchema.pre("save", async function (next) {
	if (this.isDefault) {
		await this.constructor.updateMany(
			{ userId: this.userId, _id: { $ne: this._id } },
			{ isDefault: false }
		);
	}
	next();
});

export const AddressModel = mongoose.model("Address", addressSchema);
