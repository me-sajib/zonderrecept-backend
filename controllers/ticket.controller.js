import mongoose from "mongoose";
import { TicketModel } from "../models/ticket.model.js";
import { UserModel } from "../models/user.model.js";
import winston from "winston";
import { ticketReplyEmailTemplate } from "../static/email/ticketReplyEmailTemplate.js";
import Email from "../lib/email/email.js";
import { saveEmailAllHistory } from "./email.controller.js";
import fs from "fs";

// Create a new ticket
export const createTicket = async (req, res) => {
	try {
		const { subject, message, priority, userId, guestName, guestEmail } =
			req.body;

		let user = null;
		let isGuest = false;

		if (userId) {
			// Validate userid is mongoDb id
			if (!mongoose.Types.ObjectId.isValid(userId)) {
				return res
					.status(400)
					.json({ success: false, message: "Invalid user ID" });
			}

			// Validate user exists
			user = await UserModel.findById(userId);
			if (!user) {
				return res
					.status(404)
					.json({ success: false, message: "User not found" });
			}
		} else if (guestName && guestEmail) {
			// Guest user
			isGuest = true;
		} else {
			return res.status(400).json({
				success: false,
				message:
					"Either userId or guest information (name and email) is required",
			});
		}

		// Process attachments if any
		const attachments = [];
		if (req.files && req.files.length > 0) {
			req.files.forEach((file) => {
				attachments.push({
					filename: file.filename,
					originalName: file.originalname,
					mimetype: file.mimetype,
					size: file.size,
					path: file.path,
				});
			});
		}

		const ticketData = {
			subject: subject || "Chat Support Request",
			message,
			priority: priority || "medium",
			attachments,
		};

		if (isGuest) {
			ticketData.guestName = guestName;
			ticketData.guestEmail = guestEmail;
			ticketData.isGuest = true;
		} else {
			ticketData.user = userId;
			ticketData.isGuest = false;
		}

		const newTicket = await TicketModel.create(ticketData);

		// send admin email
		await new Email({ email: "me.mrsajib@gmail.com" }).sendEmailTemplate(
			ticketReplyEmailTemplate({
				customerName: isGuest ? guestName : user?.firstName || "user",
				ticketSubject: subject,
				ticketId: newTicket._id,
				replyMessage: message,
				ticketUrl: `https://benzobestellen.com/admin/tickets/${newTicket._id}`,
			}),
			`New ticket from ${isGuest ? guestName : user?.firstName || "user"}`
		);

		// Populate user data if not guest
		if (!isGuest) {
			await newTicket.populate("user", "firstName lastName email");
		}

		return res.status(201).json({
			success: true,
			message: "Ticket created successfully",
			data: newTicket,
		});
	} catch (error) {
		winston.error(`Error creating ticket: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to create ticket",
			error: error.message,
		});
	}
};

// Get all tickets (admin)
export const getAllTickets = async (req, res) => {
	try {
		const tickets = await TicketModel.find()
			.populate("user", "firstName lastName email")
			.sort({ createdAt: -1 });

		return res.status(200).json({
			success: true,
			count: tickets.length,
			data: tickets,
		});
	} catch (error) {
		winston.error(`Error fetching tickets: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch tickets",
			error: error.message,
		});
	}
};

// Get tickets by user
export const getTicketsByUser = async (req, res) => {
	try {
		const { userId } = req.params;

		const tickets = await TicketModel.find({ user: userId }).sort({
			createdAt: -1,
		});

		return res.status(200).json({
			success: true,
			count: tickets.length,
			data: tickets,
		});
	} catch (error) {
		winston.error(`Error fetching user tickets: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch user tickets",
			error: error.message,
		});
	}
};

// Get ticket by ID (supports both authenticated users and guests)
export const getTicketById = async (req, res) => {
	try {
		const { id } = req.params;
		const { guestEmail } = req.query;

		const ticket = await TicketModel.findById(id).populate(
			"user",
			"firstName lastName email"
		);

		if (!ticket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		// If it's a guest ticket, verify email
		if (ticket.isGuest && guestEmail) {
			if (ticket.guestEmail !== guestEmail) {
				return res.status(403).json({
					success: false,
					message: "Access denied",
				});
			}
		}

		return res.status(200).json({
			success: true,
			data: ticket,
		});
	} catch (error) {
		winston.error(`Error fetching ticket: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch ticket",
			error: error.message,
		});
	}
};

// Update ticket status (admin)
export const updateTicketStatus = async (req, res) => {
	try {
		const { id } = req.params;
		const { status } = req.body;

		const validStatuses = ["open", "in-progress", "resolved", "closed"];
		if (!validStatuses.includes(status)) {
			return res.status(400).json({
				success: false,
				message: "Invalid status value",
			});
		}

		const updatedTicket = await TicketModel.findByIdAndUpdate(
			id,
			{ status },
			{ new: true }
		);

		if (!updatedTicket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Ticket status updated successfully",
			data: updatedTicket,
		});
	} catch (error) {
		winston.error(`Error updating ticket status: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to update ticket status",
			error: error.message,
		});
	}
};

// Add response to ticket
export const addTicketResponse = async (req, res) => {
	try {
		const { id } = req.params;
		const { message, isAdmin, guestEmail } = req.body;

		const ticket = await TicketModel.findById(id).populate(
			"user",
			"firstName lastName email"
		);

		if (!ticket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		// If it's a guest ticket and not admin, verify email
		if (ticket.isGuest && !isAdmin && guestEmail) {
			if (ticket.guestEmail !== guestEmail) {
				return res.status(403).json({
					success: false,
					message: "Access denied",
				});
			}
		}

		// Process attachments if any
		const attachments = [];
		if (req.files && req.files.length > 0) {
			req.files.forEach((file) => {
				attachments.push({
					filename: file.filename,
					originalName: file.originalname,
					mimetype: file.mimetype,
					size: file.size,
					path: file.path,
				});
			});
		}

		ticket.responses.push({
			message,
			isAdmin: isAdmin || false,
			attachments,
		});

		// If admin is responding, update status to in-progress if it's open
		if (isAdmin && ticket.status === "open") {
			ticket.status = "in-progress";
		}

		await ticket.save();

		// Send email notification when admin replies
		if (isAdmin) {
			try {
				const recipientEmail = ticket.isGuest
					? ticket.guestEmail
					: ticket.user.email;
				const customerName = ticket.isGuest
					? ticket.guestName
					: `${ticket.user.name || ""}`.trim() || "Customer";

				const ticketUrl = ticket.isGuest
					? `https://benzobestellen.com/chat?ticketId=${ticket._id}&email=${ticket.guestEmail}`
					: `https://benzobestellen.com/dashboard/tickets/${ticket._id}`;

				const emailContent = ticketReplyEmailTemplate({
					customerName,
					ticketSubject: ticket.subject,
					ticketId: ticket._id,
					replyMessage: message,
					ticketUrl,
				});

				const emailRecipient = ticket.isGuest
					? { email: ticket.guestEmail, name: ticket.guestName }
					: ticket.user;

				await new Email(emailRecipient, "benzobestellen").sendEmailTemplate(
					emailContent,
					`Re: ${ticket.subject}`
				);

				// Save email to history
				await saveEmailAllHistory({
					globalId: ticket._id,
					subject: `Re: ${ticket.subject}`,
					body: emailContent,
					recipient: emailRecipient.email,
					sender: "contact@benzobestellen.com",
					type: "ticket_reply",
				});

				// Save email to history
				await saveEmailAllHistory({
					globalId: ticket._id,
					subject: `Re: ${ticket.subject}`,
					body: emailContent,
					recipient: recipientEmail,
					sender: "contact@benzobestellen.com",
					type: "ticket_reply",
				});

				winston.info(
					`Ticket reply email sent to ${recipientEmail} for ticket ${ticket._id}`
				);
			} catch (emailError) {
				winston.error(
					`Failed to send ticket reply email: ${emailError.message}`
				);
				// Don't fail the response if email fails
			}
		}

		return res.status(200).json({
			success: true,
			message: "Response added successfully",
			data: ticket,
		});
	} catch (error) {
		winston.error(`Error adding ticket response: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to add response",
			error: error.message,
		});
	}
};

// Download attachment
export const downloadAttachment = async (req, res) => {
	try {
		const { ticketId, attachmentId } = req.params;

		const ticket = await TicketModel.findById(ticketId);
		if (!ticket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		// Find attachment in ticket or responses
		let attachment = null;

		// Check main ticket attachments
		attachment = ticket.attachments.id(attachmentId);

		// If not found, check response attachments
		if (!attachment) {
			for (const response of ticket.responses) {
				attachment = response.attachments.id(attachmentId);
				if (attachment) break;
			}
		}

		if (!attachment) {
			return res.status(404).json({
				success: false,
				message: "Attachment not found",
			});
		}

		// Check if file exists
		if (!fs.existsSync(attachment.path)) {
			return res.status(404).json({
				success: false,
				message: "File not found on server",
			});
		}

		// Set appropriate headers
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="${attachment.originalName}"`
		);
		res.setHeader("Content-Type", attachment.mimetype);

		// Stream the file
		const fileStream = fs.createReadStream(attachment.path);
		fileStream.pipe(res);
	} catch (error) {
		winston.error(`Error downloading attachment: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to download attachment",
			error: error.message,
		});
	}
};

// Close ticket (user or admin)
export const closeTicket = async (req, res) => {
	try {
		const { id } = req.params;

		const updatedTicket = await TicketModel.findByIdAndUpdate(
			id,
			{ status: "closed" },
			{ new: true }
		);

		if (!updatedTicket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Ticket closed successfully",
			data: updatedTicket,
		});
	} catch (error) {
		winston.error(`Error closing ticket: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to close ticket",
			error: error.message,
		});
	}
};

// Delete ticket (admin only)
export const deleteTicket = async (req, res) => {
	try {
		const { id } = req.params;

		const ticket = await TicketModel.findById(id);
		if (!ticket) {
			return res.status(404).json({
				success: false,
				message: "Ticket not found",
			});
		}

		// Delete associated files
		const deleteFiles = (attachments) => {
			attachments.forEach((attachment) => {
				if (fs.existsSync(attachment.path)) {
					fs.unlinkSync(attachment.path);
				}
			});
		};

		// Delete main ticket attachments
		if (ticket.attachments && ticket.attachments.length > 0) {
			deleteFiles(ticket.attachments);
		}

		// Delete response attachments
		ticket.responses.forEach((response) => {
			if (response.attachments && response.attachments.length > 0) {
				deleteFiles(response.attachments);
			}
		});

		await TicketModel.findByIdAndDelete(id);

		return res.status(200).json({
			success: true,
			message: "Ticket deleted successfully",
		});
	} catch (error) {
		winston.error(`Error deleting ticket: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to delete ticket",
			error: error.message,
		});
	}
};

// Get ticket statistics (admin)
export const getTicketStats = async (req, res) => {
	try {
		const totalTickets = await TicketModel.countDocuments();
		const openTickets = await TicketModel.countDocuments({ status: "open" });
		const inProgressTickets = await TicketModel.countDocuments({
			status: "in-progress",
		});
		const resolvedTickets = await TicketModel.countDocuments({
			status: "resolved",
		});
		const closedTickets = await TicketModel.countDocuments({
			status: "closed",
		});

		// Get tickets by priority
		const highPriorityTickets = await TicketModel.countDocuments({
			priority: "high",
		});
		const urgentPriorityTickets = await TicketModel.countDocuments({
			priority: "urgent",
		});

		// Get recent tickets
		const recentTickets = await TicketModel.find()
			.sort({ createdAt: -1 })
			.limit(5)
			.populate("user", "firstName lastName email");

		return res.status(200).json({
			success: true,
			data: {
				totalTickets,
				openTickets,
				inProgressTickets,
				resolvedTickets,
				closedTickets,
				highPriorityTickets,
				urgentPriorityTickets,
				recentTickets,
			},
		});
	} catch (error) {
		winston.error(`Error fetching ticket stats: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch ticket statistics",
			error: error.message,
		});
	}
};
