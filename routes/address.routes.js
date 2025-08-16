import express from "express";
import {
	getUserAddresses,
	createAddress,
	updateAddress,
	deleteAddress,
	setDefaultAddress,
} from "../controllers/address.controller.js";

const router = express.Router();

router.get("/user/:userId", getUserAddresses);
router.post("/create", createAddress);
router.put("/:id", updateAddress);
router.delete("/:id", deleteAddress);
router.put("/default/:id", setDefaultAddress);

export const addressRoutes = router;
