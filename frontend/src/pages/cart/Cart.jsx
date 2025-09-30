import React, { useEffect, useState, useContext } from "react";
import api from "../../api/Api";
import { formatINR } from "../../util/Priceformatter";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/Authcontext";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { auth } = useContext(AuthContext);

  const parseField = (field) => {
    try {
      if (!field) return [];
      if (typeof field === "string") {
        if (field.startsWith("[") && field.endsWith("]")) {
          return JSON.parse(field).map((item) => item.replace(/"/g, "").trim());
        }
        return field.split(",").map((item) => item.trim());
      }
      if (Array.isArray(field)) return field;
      return [];
    } catch {
      return [];
    }
  };

  const fetchCartItems = async () => {
    try {
      const res = await api.get("/carts");
      setCartItems(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch cart items");
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartItems();
  }, []);

  const orderValue = cartItems.reduce(
    (sum, item) => sum + (item.productModel?.price || 0) * item.quantity,
    0
  );
  const shipping = 0;
  const grandTotal = orderValue + shipping;

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // ----------------- PLACE ORDER -----------------
  const placeOrder = async () => {
    if (!auth.isAuthenticated) return toast.error("Please login to proceed");

    const resScript = await loadRazorpayScript();
    if (!resScript) return toast.error("Failed to load Razorpay script");

    try {
      const res = await api.post("/orders/create");
      const { razorpayOrder, key } = res.data.data;

      const options = {
        key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "My Store",
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            const verifyRes = await api.post("/orders/verify-payment", response);
            toast.success(verifyRes.data.message || "Payment successful!");
            fetchCartItems();
          } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Payment verification failed");
          }
        },
        theme: { color: "#000000" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create order");
    }
  };

  if (loading) {
    return (
      <div className="p-6 min-h-screen flex justify-center items-center">
        <p>Loading cart items...</p>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="p-6 min-h-screen">
        <h2 className="text-2xl font-bold text-center mb-6">Your Cart</h2>
        <p className="text-center text-gray-500">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h2 className="text-2xl font-bold text-center mb-6">Your Cart</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const product = item.productModel;
            if (!product) return null;

            const colors = parseField(product.colors);

            return (
              <div key={item.id} className="bg-white shadow rounded-lg flex p-4 relative">
                <div className="w-32 h-32 flex-shrink-0 mr-4">
                  <img
                    src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${product.products_image}`}
                    alt={product.products_name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{product.categoryModel?.categories_name}</p>
                    <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
                      {product.products_name}
                    </h3>
                    <p className="text-indigo-600 font-bold text-lg">₹ {formatINR(product.price)}</p>
                    {colors.length > 0 && <p className="text-sm mt-1 text-gray-600">Color: {colors.join(", ")}</p>}
                  </div>
                </div>

                <button
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                  onClick={async () => {
                    try {
                      const res = await api.delete(`/carts/${item.id}`);
                      toast.success(res.data.message || "Item removed from cart");
                      setCartItems((prev) => prev.filter((i) => i.id !== item.id));
                    } catch (err) {
                      console.error(err);
                      toast.error(err.response?.data?.message || "Failed to remove item");
                    }
                  }}
                >
                  &#10005;
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-white shadow rounded-lg p-6 h-fit">
          <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
          <div className="flex justify-between text-gray-600 mb-2">
            <span>Order Value</span>
            <span>₹ {formatINR(orderValue)}</span>
          </div>
          <div className="flex justify-between text-gray-600 mb-2">
            <span>Shipping</span>
            <span className="text-green-600">{shipping === 0 ? "Free" : `₹ ${formatINR(shipping)}`}</span>
          </div>
          <hr className="my-3" />
          <div className="flex justify-between font-bold text-lg">
            <span>Grand Total</span>
            <span>₹ {formatINR(grandTotal)}</span>
          </div>
          <button
            className="mt-6 w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition"
            onClick={placeOrder}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
