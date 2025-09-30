import express from "express";
import { addToCart, getUserCart, removeFromCart, updateCartQuantity } from "../controllers/cartController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/add", verifyToken, addToCart);
router.get("/", verifyToken, getUserCart);
router.put("/update",verifyToken,updateCartQuantity)
router.delete("/:id", verifyToken, removeFromCart);

export default router;
