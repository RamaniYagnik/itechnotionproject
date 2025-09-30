import express from "express";
import userRoutes from "./userRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import productRoutes from "./productRoutes.js";
import passwordRoutes from "./passwordRoutes.js";
import cartRoutes from "./cartRoutes.js"
import orderRoutes from "./orderRoutes.js"

const router = express.Router();

router.use("/users", userRoutes);
router.use("/categories", categoryRoutes); // Example for category routes
router.use("/products", productRoutes); // Example for product routes
router.use("/password", passwordRoutes); // Password routes
router.use("/carts",cartRoutes)
router.use("/orders",orderRoutes)

export default router;
