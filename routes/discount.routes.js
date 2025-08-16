import express from "express";
import {
	addDiscount,
	adminAddTrustpilotDiscount,
	deleteDiscount,
	getAdminTrustpilotDiscounts,
	getAllDiscounts,
	toggleDiscountActive,
} from "../controllers/discount.controller.js";

const router = express.Router();

// get all discount
router.get("/all", getAllDiscounts);

// add new discount
router.post("/add", addDiscount);

// delete discount
router.delete("/delete/:id", deleteDiscount);

router.patch("/toggle/:id", toggleDiscountActive);

// admin discount functionality
router.post("/trustpilot/admin-add", adminAddTrustpilotDiscount);
router.get("/trustpilot/admin", getAdminTrustpilotDiscounts);

export const discountRoutes = router;
