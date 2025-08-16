import { AddressModel } from "../models/address.model.js";

// Get all addresses for a user
export const getUserAddresses = async (req, res) => {
	try {
		const userId = req.params.userId;
		const addresses = await AddressModel.find({ userId }).sort({
			isDefault: -1,
			createdAt: -1,
		});

		res.status(200).json({
			status: true,
			data: addresses,
		});
	} catch (error) {
		res.status(500).json({
			status: false,
			message: error.message,
		});
	}
};

// Create new address
export const createAddress = async (req, res) => {
	try {
		const {
			userId,
			type,
			label,
			firstName,
			lastName,
			company,
			street,
			house,
			address,
			city,
			postalCode,
			country,
			phone,
			isDefault,
		} = req.body;

		const newAddress = new AddressModel({
			userId,
			type,
			label,
			firstName,
			lastName,
			company,
			street,
			house,
			address,
			city,
			postalCode,
			country,
			phone,
			isDefault,
		});

		await newAddress.save();

		res.status(201).json({
			status: true,
			message: "Address created successfully",
			data: newAddress,
		});
	} catch (error) {
		res.status(500).json({
			status: false,
			message: error.message,
		});
	}
};

// Update address
export const updateAddress = async (req, res) => {
	try {
		const addressId = req.params.id;
		const updateData = req.body;
		updateData.updatedAt = new Date();

		const address = await AddressModel.findByIdAndUpdate(
			addressId,
			updateData,
			{ new: true }
		);

		if (!address) {
			return res.status(404).json({
				status: false,
				message: "Address not found",
			});
		}

		res.status(200).json({
			status: true,
			message: "Address updated successfully",
			data: address,
		});
	} catch (error) {
		res.status(500).json({
			status: false,
			message: error.message,
		});
	}
};

// Delete address
export const deleteAddress = async (req, res) => {
	try {
		const addressId = req.params.id;
		const address = await AddressModel.findByIdAndDelete(addressId);

		if (!address) {
			return res.status(404).json({
				status: false,
				message: "Address not found",
			});
		}

		res.status(200).json({
			status: true,
			message: "Address deleted successfully",
		});
	} catch (error) {
		res.status(500).json({
			status: false,
			message: error.message,
		});
	}
};

// Set default address
export const setDefaultAddress = async (req, res) => {
	try {
		const addressId = req.params.id;
		const address = await AddressModel.findById(addressId);

		if (!address) {
			return res.status(404).json({
				status: false,
				message: "Address not found",
			});
		}

		// Remove default from all other addresses for this user
		await AddressModel.updateMany(
			{ userId: address.userId },
			{ isDefault: false }
		);

		// Set this address as default
		address.isDefault = true;
		await address.save();

		res.status(200).json({
			status: true,
			message: "Default address updated successfully",
			data: address,
		});
	} catch (error) {
		res.status(500).json({
			status: false,
			message: error.message,
		});
	}
};
