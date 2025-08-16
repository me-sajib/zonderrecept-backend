import { EmailHistoryModel } from "../models/email-history.model.js";

/**
 * Save email to history
 * @param {Object} options - Email history options
 * @returns {Promise<Object>} - Saved email history document
 */
export const saveEmailHistory = async (options) => {
	try {
		const {
			email,
			subject,
			body,
			templateId,
			templateName,
			sentBy,
			type = "transactional",
			status = "sent",
			metadata = {},
			relatedTo,
			relatedId,
			orderId,
			transactionId,
			userId,
			tracking = {
				opened: false,
				openedAt: null,
				clicked: false,
				clickedAt: null,
				links: [],
			},
		} = options;

		const emailHistory = new EmailHistoryModel({
			email,
			subject,
			body,
			templateId,
			templateName,
			sentBy,
			type,
			status,
			metadata,
			relatedTo,
			relatedId,
			orderId,
			transactionId,
			userId,
			tracking,
			sentAt: new Date(),
		});

		return await emailHistory.save();
	} catch (error) {
		console.error("Error saving email history:", error);
		throw error;
	}
};

/**
 * Update email history status
 * @param {string} id - Email history ID
 * @param {string} status - New status
 * @returns {Promise<Object>} - Updated email history document
 */
export const updateEmailHistoryStatus = async (id, status) => {
	try {
		return await EmailHistoryModel.findByIdAndUpdate(
			id,
			{ status },
			{ new: true }
		);
	} catch (error) {
		console.error("Error updating email history status:", error);
		throw error;
	}
};

/**
 * Track email open
 * @param {string} id - Email history ID
 * @returns {Promise<Object>} - Updated email history document
 */
export const trackEmailOpen = async (id) => {
	try {
		const emailHistory = await EmailHistoryModel.findById(id);
		if (emailHistory) {
			return await emailHistory.markAsOpened();
		}
		return null;
	} catch (error) {
		console.error("Error tracking email open:", error);
		throw error;
	}
};

/**
 * Track email link click
 * @param {string} id - Email history ID
 * @param {string} url - Clicked URL
 * @returns {Promise<Object>} - Updated email history document
 */
export const trackEmailClick = async (id, url) => {
	try {
		const emailHistory = await EmailHistoryModel.findById(id);
		if (emailHistory) {
			return await emailHistory.trackClick(url);
		}
		return null;
	} catch (error) {
		console.error("Error tracking email click:", error);
		throw error;
	}
};
