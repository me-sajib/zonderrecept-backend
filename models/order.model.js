import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
	orderNumber: { type: String, required: true, unique: true },
	firstName: { type: String, required: false },
	lastName: { type: String, required: false },
	email: { type: String, required: true },
	phone: { type: String, required: true },
	address: { type: String, required: true },
	streetNumber: { type: String, required: true },
	houseNumber: { type: String, required: true },
	city: { type: String, required: true },
	postalCode: { type: String, required: true },
	country: { type: String, required: true },
	paymentMethod: { type: String, required: true },
	paymentStatus: { type: String, default: "pending" },
	orderStatus: { type: String, default: "processing" },
	discountAmount: { type: String, default: 0 },
	discountPercentage: { type: Number, default: 0 },
	discountType: { type: String, default: "percentage" },
	discountCode: { type: String },
	discountPrice: { type: String, default: 0 },
	user: {
		_id: { type: mongoose.Schema.Types.ObjectId },
		name: { type: String, required: true },
		email: { type: String, required: true },
		role: { type: String, required: true },
	},
	items: [
		{
			name: { type: String, required: true },
			price: { type: Number, required: true },
			totalPrice: { type: Number, required: true },
			originalPrice: { type: Number },
			priceTier: { type: Number, default: 1 },
			quantity: { type: Number, required: true },
			imageUrl: { type: String },
			dosage: { type: String },
			sku: { type: String },
			prices: {
				1: { type: Number },
				3: { type: Number },
				10: { type: Number },
			},
		},
	],
	shipping: { type: Number, required: true },
	subtotal: { type: Number, required: true },
	totalAmount: { type: Number, required: true },
	site: { type: String, required: true },
	notes: { type: String, required: false },
	isGuestOrder: { type: Boolean, default: false },
	createdAt: { type: Date, default: Date.now },
	sendEmail: { type: Array },
});

orderSchema.pre("save", function (next) {
	this.updatedAt = new Date();
	next();
});
export const OrderModel = mongoose.model("Order", orderSchema);
