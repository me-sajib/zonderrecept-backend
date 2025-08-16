import { DiscountModel } from "../models/discount.model.js";

/**
 * Valideer een kortingscode en controleer of deze kan worden gebruikt
 * @param {string} code - De kortingscode
 * @param {string} userId - ID van de gebruiker (optioneel)
 * @returns {Promise<Object>} - Gevalideerde kortingsgegevens of foutmelding
 */
export const validateDiscount = async (code, userId = null) => {
	try {
		// Zoek de kortingscode in de database
		const discount = await DiscountModel.findOne({ discountCode: code });

		// Controleer of de kortingscode bestaat
		if (!discount) {
			return { valid: false, message: "Ongeldige kortingscode" };
		}

		// Controleer of de kortingscode actief is
		if (!discount.active) {
			return { valid: false, message: "Deze kortingscode is niet meer actief" };
		}

		// Controleer of de kortingscode is verlopen
		if (discount.expiry && new Date(discount.expiry) < new Date()) {
			return { valid: false, message: "Deze kortingscode is verlopen" };
		}

		// Controleer gebruikslimiet (als die is ingesteld)
		if (discount.usageLimit > 0 && discount.usageCount >= discount.usageLimit) {
			return { valid: false, message: "Deze kortingscode is al gebruikt" };
		}

		// Als de korting aan een specifieke gebruiker is gekoppeld, controleer dan of het de juiste gebruiker is
		if (
			discount.userId &&
			userId &&
			discount.userId.toString() !== userId.toString()
		) {
			return {
				valid: false,
				message: "Deze kortingscode is niet geldig voor dit account",
			};
		}

		// Kortingscode is geldig
		return {
			valid: true,
			discount: {
				_id: discount._id,
				code: discount.discountCode,
				value: discount.discountPresentence,
				type: discount.discountType || "regular",
			},
		};
	} catch (error) {
		console.error("Fout bij het valideren van kortingscode:", error);
		return {
			valid: false,
			message:
				"Er is een fout opgetreden bij het valideren van de kortingscode",
		};
	}
};

/**
 * Markeer een kortingscode als gebruikt
 * @param {string} code - De kortingscode
 * @param {string} orderId - ID van de bestelling
 * @returns {Promise<boolean>} - True als succesvol bijgewerkt
 */
export const markDiscountAsUsed = async (code, orderId) => {
	try {
		// Zoek de kortingscode
		const discount = await DiscountModel.findOne({ discountCode: code });

		if (!discount) {
			console.error(
				`Kortingscode ${code} niet gevonden bij markeren als gebruikt`
			);
			return false;
		}

		// Verhoog de gebruiksteller
		discount.usageCount = (discount.usageCount || 0) + 1;

		// Voeg de bestelling toe aan de metadata
		if (!discount.metadata) discount.metadata = {};
		if (!discount.metadata.orders) discount.metadata.orders = [];
		discount.metadata.orders.push({
			orderId,
			usedAt: new Date(),
		});

		// Als de gebruikslimiet is bereikt, maak de korting inactief
		if (discount.usageLimit > 0 && discount.usageCount >= discount.usageLimit) {
			discount.active = false;
		}

		// Sla de wijzigingen op
		await discount.save();
		return true;
	} catch (error) {
		console.error(
			"Fout bij het markeren van kortingscode als gebruikt:",
			error
		);
		return false;
	}
};

/**
 * Herstel een kortingscode als een bestelling is geannuleerd of terugbetaald
 * @param {string} code - De kortingscode
 * @param {string} orderId - ID van de bestelling
 * @returns {Promise<boolean>} - True als succesvol hersteld
 */
export const restoreDiscountUsage = async (code, orderId) => {
	try {
		// Zoek de kortingscode
		const discount = await DiscountModel.findOne({ discountCode: code });

		if (!discount) {
			console.error(
				`Kortingscode ${code} niet gevonden bij herstellen van gebruik`
			);
			return false;
		}

		// Controleer of de bestelling in de metadata staat
		if (
			!discount.metadata ||
			!discount.metadata.orders ||
			!discount.metadata.orders.some((order) => order.orderId === orderId)
		) {
			console.error(
				`Bestelling ${orderId} niet gevonden in kortingscode ${code}`
			);
			return false;
		}

		// Verlaag de gebruiksteller
		discount.usageCount = Math.max(0, (discount.usageCount || 0) - 1);

		// Verwijder de bestelling uit de metadata
		discount.metadata.orders = discount.metadata.orders.filter(
			(order) => order.orderId !== orderId
		);

		// Als de korting inactief was vanwege de gebruikslimiet, maak deze weer actief
		if (
			!discount.active &&
			discount.usageLimit > 0 &&
			discount.usageCount < discount.usageLimit
		) {
			discount.active = true;
		}

		// Sla de wijzigingen op
		await discount.save();
		return true;
	} catch (error) {
		console.error("Fout bij het herstellen van kortingscode gebruik:", error);
		return false;
	}
};
