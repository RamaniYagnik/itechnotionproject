import express from "express";
import { createOrder, getPaidOrders, verifyPayment } from "../controllers/orderController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create", verifyToken, createOrder);
router.post("/verify-payment", verifyToken, verifyPayment);
router.get("/paid-orders", verifyToken, getPaidOrders)

export default router;
