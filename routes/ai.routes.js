import express from "express";
import { getAIResponse } from "../controllers/ai.controller.js";

const router = express.Router();

// AI chat response endpoint
router.post("/chat-response", getAIResponse);

export const aiRoutes = router;
