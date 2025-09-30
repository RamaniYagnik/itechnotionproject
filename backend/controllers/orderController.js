import orderModel from "../models/orderModel.js";
import cartModel from "../models/cartModel.js";
import productModel from "../models/productModel.js";
import razorpayInstance from "../utils/razorpay.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { errorMessages, successMessages } from "../utils/messagesHandler.js";
import categoryModel from "../models/categoryModel.js";
import crypto from "crypto"

// ----------------- CREATE ORDER -----------------
export const createOrder = async (req, res) => {
  try {
    const user_id = req.user.id; 
    const cartItems = await cartModel.findAll({
      where: { user_id, is_deleted: false },
      include: { model: productModel },
    });

    if (!cartItems.length) {
      return sendError(res, 404, errorMessages.CART_ITEM_NOT_FOUND);
    }

    const items = cartItems.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.productModel.price,
    }));

    const orderValue = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = 0;
    const grandTotal = orderValue + shipping;

    // Create Razorpay order
    const razorpayOrder = await razorpayInstance.orders.create({
      amount: grandTotal * 100, // in paise
      currency: "INR",
      receipt: `order_rcpt_${Date.now()}`,
    });

    // Save order in DB
    const order = await orderModel.create({
      user_id,
      items,
      orderValue,
      shipping,
      grandTotal,
      razorpayOrderId: razorpayOrder.id,
    });

    return sendSuccess(res, 200, successMessages.CART_ITEM_ADDED, {
      order,
      razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, errorMessages.SERVER_ERROR);
  }
};

// ----------------- GET PAID ORDERS -----------------
export const getPaidOrders = async (req, res) => {
  try {
    // Fetch all paid orders
    const orders = await orderModel.findAll({
      where: { status: "Paid" },
      order: [["id", "DESC"]],
    });

    // Map items to include product details
    const ordersWithProducts = await Promise.all(
      orders.map(async (order) => {
        const items = await Promise.all(
          order.items.map(async (item) => {
            const product = await productModel.findOne({
              where: { id: item.product_id },
              include: { model: categoryModel },
            });

            return {
              product_id: item.product_id,
              products_name: product?.products_name || null,
              products_image: product?.products_image || null,
              categories_name: product?.categoryModel?.categories_name || null,
              price: item.price,
              quantity: item.quantity,
              color: product?.colors || null,
            };
          })
        );

        return {
          order_id: order.id,
          user_id: order.user_id,
          orderValue: order.orderValue,
          shipping: order.shipping, 
          grandTotal: order.grandTotal,
          status:order.status,
          orderStatus: order.orderStatus,
          items,
        };
      })
    );

    return sendSuccess(res, 200, "Paid orders fetched successfully", ordersWithProducts);
  } catch (err) {
    console.error(err);
    return sendError(res, 500, errorMessages.SERVER_ERROR);
  }
};

// ----------------- VERIFY PAYMENT -----------------
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    // Validate signature
    const generatedSignature = await crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return sendError(res, 400, errorMessages.CART_ITEM_NOT_FOUND);
    }

    // Update order status
    const order = await orderModel.findOne({
      where: { razorpayOrderId: razorpay_order_id },
    });
    if (!order) return sendError(res, 404, errorMessages.CART_ITEM_NOT_FOUND);

    order.status = "Paid";
    order.orderStatus = "confirmed";
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    // Optionally, clear user's cart
    await cartModel.update(
      { is_deleted: true },
      { where: { user_id: order.user_id } }
    );

    return sendSuccess(res, 200, successMessages.PAYMENT_VERIFIED, { order });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, errorMessages.SERVER_ERROR);
  }
};
