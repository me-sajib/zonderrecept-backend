import Email from "../lib/email/email.js";
import { DiscountModel } from "../models/discount.model.js";
import { UserModel } from "../models/user.model.js";
import { trustpilotDiscountEmailTemplate } from "../static/email/trustpilotDiscountTemplate.js";
import { validateDiscount } from "../utils/discountUtils.js";
import { saveEmailHistory } from "../utils/saveEmailHistory.js";

// GET all discounts
export const getAllDiscounts = async (req, res) => {
	try {
		const discounts = await DiscountModel.find();
		res.status(200).json(discounts);
	} catch (error) {
		res.status(500).json({ message: "Error fetching discounts", error });
	}
};

// POST add new discount
export const addDiscount = async (req, res) => {
	const { discountCode, discountPresentence, expiry } = req.body;

	if (!discountCode || !discountPresentence) {
		return res.status(400).json({ message: "Code and value are required" });
	}

	try {
		const exists = await DiscountModel.findOne({ discountCode });
		if (exists) {
			return res.status(409).json({ message: "Discount code already exists" });
		}

		const discount = new DiscountModel({
			discountCode,
			discountPresentence,
			expiry: expiry || null,
			active: true,
		});

		await discount.save();
		res.status(201).json(discount);
	} catch (error) {
		res.status(500).json({ message: "Error adding discount", error });
	}
};

// DELETE discount by code
export const deleteDiscount = async (req, res) => {
	const { id } = req.params;

	try {
		const deleted = await DiscountModel.findOneAndDelete({ _id: id });
		if (!deleted) {
			return res.status(404).json({ message: "Discount not found" });
		}
		res.status(200).json({ message: "Discount deleted", deleted });
	} catch (error) {
		res.status(500).json({ message: "Error deleting discount", error });
	}
};

export const toggleDiscountActive = async (req, res) => {
	try {
		const { id } = req.params;

		const discount = await DiscountModel.findById({ _id: id });
		if (!discount)
			return res.status(404).json({ message: "Discount not found" });

		discount.active = !discount.active;
		await discount.save();

		res.status(200).json(discount);
	} catch (err) {
		res
			.status(500)
			.json({ message: "Failed to toggle active status", error: err });
	}
};
export const adminAddTrustpilotDiscount = async (req, res) => {
	try {
		const { email, reviewUrl } = req.body;

		if (!email) {
			return res.status(400).json({ message: "E-mail is verplicht" });
		}

		// Controleer of de e-mail in ons systeem bestaat
		const user = await UserModel.findOne({ email });
		if (!user) {
			return res
				.status(404)
				.json({ message: "Geen gebruiker gevonden met dit e-mailadres" });
		}

		// Controleer of gebruiker al een Trustpilot korting heeft
		const existingDiscount = await DiscountModel.findOne({
			userId: user._id,
			discountType: "trustpilot_review",
			active: true,
		});

		if (existingDiscount) {
			return res.status(400).json({
				message: "Deze gebruiker heeft al een Trustpilot kortingscode",
				discount: existingDiscount,
			});
		}

		// Genereer een unieke kortingscode
		const code = `TP-${generateRandomCode(8)}`;

		// Bereken vervaldatum (30 dagen vanaf nu)
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 30);

		// Maak de korting aan
		const discount = new DiscountModel({
			discountCode: code,
			discountPresentence: 15, // 15% korting
			discountType: "trustpilot_review",
			expiry: expiryDate,
			active: true,
			userId: user._id,
			createdBy: req.user?._id,
			metadata: {
				reviewUrl,
				email,
				manuallyAdded: true,
				addedBy: req.user?._id,
			},
			usageLimit: 1, // Kan slechts één keer worden gebruikt
			usageCount: 0,
		});

		await discount.save();

		// Genereer de email template
		const emailTemplate = await trustpilotDiscountEmailTemplate({
			name: user.name || user.firstName || "",
			discountCode: code,
			expiryDate: expiryDate,
			site: "benzobestellen.com",
		});

		// Verstuur de email
		const emailSubject =
			"Bedankt voor je Trustpilot beoordeling - Hier is je 15% kortingscode";

		try {
			await new Email(user).sendEmailTemplate(emailTemplate, emailSubject);

			// Sla de email op in de email geschiedenis
			// await saveEmailHistory({
			// 	email: user.email,
			// 	subject: emailSubject,
			// 	body: emailTemplate,
			// 	templateName: "Trustpilot Korting",
			// 	sentBy: req.user?._id || "system",
			// 	type: "marketing",
			// 	status: "sent",
			// 	userId: user._id,
			// 	metadata: {
			// 		discountCode: code,
			// 		discountType: "trustpilot_review",
			// 		expiryDate: expiryDate,
			// 	},
			// });
		} catch (emailError) {
			console.error("Fout bij het versturen van de email:", emailError);
			// We gaan door met de functie, zelfs als het versturen van de email mislukt
		}

		res.status(200).json({
			message: "Trustpilot kortingscode succesvol toegevoegd aan klant",
			discount: {
				code: discount.discountCode,
				user: {
					name: user.name || user.firstName,
					email: user.email,
				},
			},
		});
	} catch (error) {
		console.error("Fout bij het toevoegen van Trustpilot korting:", error);
		res.status(500).json({ message: "Kon geen kortingscode toevoegen", error });
	}
};

export const getAdminTrustpilotDiscounts = async (req, res) => {
	try {
		const { page = 1, limit = 20 } = req.query;

		const query = { discountType: "trustpilot_review" };

		// Tel totaal aantal documenten
		const total = await DiscountModel.countDocuments(query);

		// Haal kortingen op met paginering
		const discounts = await DiscountModel.find(query)
			.populate("userId", "name firstName email")
			.populate("createdBy", "name email")
			.sort({ createdAt: -1 })
			.skip((Number.parseInt(page) - 1) * Number.parseInt(limit))
			.limit(Number.parseInt(limit));

		res.status(200).json({
			message: "Trustpilot kortingen succesvol opgehaald",
			data: {
				discounts,
				pagination: {
					total,
					page: Number.parseInt(page),
					limit: Number.parseInt(limit),
					pages: Math.ceil(total / Number.parseInt(limit)),
				},
			},
		});
	} catch (error) {
		console.error("Fout bij het ophalen van Trustpilot kortingen:", error);
		res
			.status(500)
			.json({ message: "Kon Trustpilot kortingen niet ophalen", error });
	}
};

/**
 * Genereer een willekeurige alfanumerieke code
 * @param {number} length - Lengte van de code
 * @returns {string} - Willekeurige alfanumerieke code
 */
const generateRandomCode = (length = 6) => {
	const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Vergelijkbare tekens verwijderd
	let result = "";
	for (let i = 0; i < length; i++) {
		result += characters.charAt(Math.floor(Math.random() * characters.length));
	}
	return result;
};
