import React, { useEffect, useState, useContext } from "react";
import api from "../../api/Api";
import { AuthContext } from "../../context/Authcontext";
import { toast } from "react-toastify";
import { formatINR } from "../../util/Priceformatter";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    if (!auth.isAuthenticated) return;

    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/paid-orders");
        setOrders(res.data.data || []);
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [auth.isAuthenticated]);

  if (loading) {
    return (
      <div className="p-6 min-h-screen flex justify-center items-center">
        <p>Loading your orders...</p>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="p-6 min-h-screen">
        <h2 className="text-2xl font-bold text-center mb-6">Your Orders</h2>
        <p className="text-center text-gray-500">No paid orders yet.</p>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h2 className="text-2xl font-bold text-center mb-8">Your Orders</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {orders.map((order) => (
          <div
            key={order.order_id}
            className="bg-white shadow hover:shadow-lg rounded-lg p-6 transition"
          >
            {/* Order Header */}
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold">Order #{order.order_id}</h3>
                <p className="text-sm text-gray-500">
                  Order Date: {new Date(order.created_at || Date.now()).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-col items-end gap-1">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${order.status === "Paid"
                      ? "bg-green-100 text-green-800"
                      : order.status === "Pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                >
                Payment-status :- {order.status}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${order.orderStatus === "confirmed"
                      ? "bg-blue-100 text-blue-800"
                      : order.orderStatus === "canceled"
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                >
                Order :- {order.orderStatus}
                </span>
              </div>
            </div>

            {/* Products */}
            <div className="border-t border-gray-200 mt-2 pt-4 space-y-4">
              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${item.products_image}`}
                      alt={item.products_name}
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                    <div>
                      <p className="text-gray-800 font-medium">{item.products_name}</p>
                      <p className="text-sm text-gray-500">
                        Category: {item.categories_name}
                      </p>
                      {item.color && (
                        <p className="text-sm text-gray-500">
                          Color: {Array.isArray(item.color) ? item.color.join(", ") : item.color}
                        </p>
                      )}
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                  </div>
                  <div className="text-gray-800 font-semibold">
                    ₹ {formatINR(item.price)}
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">
              <span className="text-gray-600 font-medium">Order Total:</span>
              <span className="text-gray-900 font-bold">
                ₹ {formatINR(order.grandTotal)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Order;
