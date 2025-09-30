// cartController.js
import cartModel from "../models/cartModel.js";
import productModel from "../models/productModel.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { errorMessages, successMessages } from "../utils/messagesHandler.js";
import categoryModel from "../models/categoryModel.js";

// ➕ Add product to cart (no update logic here)
export const addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body; 
    const userId = req.user.id;

    // check if product exists
    const product = await productModel.findByPk(product_id);
    if (!product) {
      return sendError(res, 404, errorMessages.PRODUCT_NOT_FOUND);
    }

    // check if product already exists in cart
    const existingItem = await cartModel.findOne({
      where: { user_id: userId, product_id, is_deleted: false },
    });

    if (existingItem) {
      return sendError(res, 400, "Product already exists in cart")
    }

    // add fresh product to cart
    const newItem = await cartModel.create({
      user_id: userId,
      product_id,
      quantity: quantity || 1,
    });

    return sendSuccess(res, 201, successMessages.CART_ITEM_ADDED, newItem);
  } catch (error) {
    return sendError(res, 500, errorMessages.CART_ADD_FAILED, error.message);
  }
};

// 🛒 Get all products in logged-in user's cart
export const getUserCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cartItems = await cartModel.findAll({
      where: { user_id: userId, is_deleted: false },
      include: [
        {
          model: productModel,
          attributes: [
            "id",
            "products_name",
            "price",
            "products_image",
            "colors",
            "tags",
          ],
          include: [
            {
              model: categoryModel,
              attributes: ["categories_name"], // ✅ include category name
            },
          ],
        },
      ],
    });

    return sendSuccess(res, 200, successMessages.CART_ITEMS_FETCHED, cartItems);
  } catch (error) {
    return sendError(res, 500, errorMessages.CART_FETCH_FAILED, error.message);
  }
};

// ✏️ Update quantity of product in cart
export const updateCartQuantity = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const userId = req.user.id;

    const cartItem = await cartModel.findOne({
      where: { user_id: userId, product_id, is_deleted: false },
    });

    if (!cartItem) {
      return sendError(res, 404, errorMessages.CART_ITEM_NOT_FOUND);
    }

    if (quantity <= 0) {
      return sendError(res, 400, "Quantity must be greater than 0");
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    return sendSuccess(res, 200, successMessages.CART_ITEM_UPDATED, cartItem);
  } catch (error) {
    return sendError(res, 500, errorMessages.CART_UPDATE_FAILED, error.message);
  }
};

// ❌ Soft delete item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const cartItem = await cartModel.findOne({
      where: { id, user_id: userId, is_deleted: false },
    });

    if (!cartItem) {
      return sendError(res, 404, errorMessages.CART_ITEM_NOT_FOUND);
    }

    cartItem.is_deleted = true;
    await cartItem.save();

    return sendSuccess(res, 200, successMessages.CART_ITEM_REMOVED);
  } catch (error) {
    return sendError(res, 500, errorMessages.CART_REMOVE_FAILED, error.message);
  }
};
