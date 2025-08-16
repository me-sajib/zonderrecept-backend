import express from "express";
import {
	contactUsEmail,
	getEmailHistory,
	getCustomerEmailHistory,
	marketingCampaign,
	orderPlaceEmail,
	otpEmail,
	paymentRequest,
	paymentRequestEmail,
	sendWelcomeEmail,
	updateOrderEmail,
	sendOrderEditEmail,
	sendOrderEditAdminEmail,
	orderCustomEmailSend,
} from "../controllers/email.controller.js";

const router = express.Router();

router.post("/payment/request", paymentRequest);
router.post("/campaign/customer", marketingCampaign);
router.post("/contact", contactUsEmail);
router.post("/order-custom-email", orderCustomEmailSend);
// email history by order history

router.get("/history/byOrder/:orderId", getEmailHistory);

router.get("/customer-history/:email", getCustomerEmailHistory);

// email test api
router.post("/welcome-email", sendWelcomeEmail);
router.post("/payment-request-email", paymentRequestEmail);
router.post("/order-place-email", orderPlaceEmail);
router.post("/otp-email", otpEmail);
router.post("/update-order-email", updateOrderEmail);

router.post("/order-edit-email", sendOrderEditEmail);
router.post("/order-edit-admin-email", sendOrderEditAdminEmail);

export const emailRoutes = router;
