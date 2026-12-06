
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  ShoppingBag,
  MapPin,
  CreditCard,
  CalendarDays,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import api from "../../api/api.js";

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const value = String(status || "pending").toLowerCase();

  const styles = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    accepted: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    shipped: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    delivered: "bg-green-500/10 text-green-400 border-green-500/20",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return styles[value] || styles.pending;
};

const getStatusIcon = (status) => {
  const value = String(status || "pending").toLowerCase();

  if (value === "delivered") return CheckCircle2;
  if (value === "cancelled") return XCircle;
  if (value === "shipped") return Truck;

  return Clock;
};

export default function OrderInfo() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState([]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/order/my-orders");

      const result =
        response.data.orders ??
        response.data.data?.orders ??
        response.data.data ??
        [];

      if (!response.data.success) {
        throw new Error(response.data.message || "Unable to fetch orders");
      }

      setOrders(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while loading orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const toggleOrder = (orderId) => {
    setExpandedOrders((previous) =>
      previous.includes(orderId)
        ? previous.filter((id) => id !== orderId)
        : [...previous, orderId]
    );
  };

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const response = await api.put(`/order/cancel/${orderId}`);

      if (!response.data.success) {
        throw new Error(response.data.message || "Unable to cancel order");
      }

      await fetchOrders();
    } catch (err) {
      console.error("Cancel order error:", err);

      alert(
        err.response?.data?.message ||
          err.message ||
          "Failed to cancel order"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const totalOrders = orders.length;

  const activeOrders = orders.filter((order) => {
    const status = String(order.orderStatus || "").toLowerCase();
    return !["delivered", "cancelled"].includes(status);
  }).length;

  const deliveredOrders = orders.filter(
    (order) =>
      String(order.orderStatus || "").toLowerCase() === "delivered"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111920] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="animate-spin text-[#b5f36d]" size={30} />
          <p className="text-gray-400 text-sm">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111920] text-white px-4 py-8 md:px-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-[#b5f36d] text-sm font-medium mb-2">
              DOCmed / My Account
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              My Orders
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              Track and manage your medicine orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#19232c] rounded-2xl p-5 border border-white/5">
            <div className="flex justify-between items-center">
              <p className="text-gray-400 text-sm">Total Orders</p>
              <Package className="text-[#b5f36d]" size={21} />
            </div>
            <h2 className="text-2xl font-bold mt-3">{totalOrders}</h2>
          </div>

          <div className="bg-[#19232c] rounded-2xl p-5 border border-white/5">
            <div className="flex justify-between items-center">
              <p className="text-gray-400 text-sm">Active Orders</p>
              <Clock className="text-orange-400" size={21} />
            </div>
            <h2 className="text-2xl font-bold mt-3">{activeOrders}</h2>
          </div>

          <div className="bg-[#19232c] rounded-2xl p-5 border border-white/5">
            <div className="flex justify-between items-center">
              <p className="text-gray-400 text-sm">Delivered</p>
              <CheckCircle2 className="text-green-400" size={21} />
            </div>
            <h2 className="text-2xl font-bold mt-3">{deliveredOrders}</h2>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!error && orders.length === 0 && (
          <div className="bg-[#19232c] border border-white/5 rounded-2xl py-16 px-5 text-center">
            <div className="w-16 h-16 rounded-full bg-[#b5f36d]/10 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="text-[#b5f36d]" size={30} />
            </div>

            <h2 className="text-xl font-semibold mb-2">
              No orders yet
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              Your medicine orders will appear here.
            </p>

            <a
              href="/medicines"
              className="inline-flex items-center gap-2 bg-[#b5f36d] text-[#111920] px-5 py-3 rounded-xl font-semibold text-sm hover:bg-[#a5e45e] transition"
            >
              Browse Medicines
            </a>
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-5">
          {orders.map((order) => {
            const orderId = order._id;
            const status = order.orderStatus || "pending";
            const StatusIcon = getStatusIcon(status);
            const expanded = expandedOrders.includes(orderId);
            const items = Array.isArray(order.items) ? order.items : [];
            const address = order.deliveryAddress || {};

            return (
              <div
                key={orderId}
                className="bg-[#19232c] border border-white/5 rounded-2xl overflow-hidden"
              >
                {/* Order Header */}
                <div className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="text-gray-400 text-xs mb-1">
                        Order ID
                      </p>

                      <p className="font-semibold text-sm break-all">
                        #{orderId}
                      </p>

                      <div className="flex items-center gap-2 text-gray-400 text-xs mt-2">
                        <CalendarDays size={14} />
                        {formatDate(order.createdAt)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-medium capitalize ${getStatusStyle(status)}`}
                      >
                        <StatusIcon size={14} />
                        {status}
                      </span>

                      <span className="text-[#b5f36d] font-bold text-lg">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-white/5 mt-5 pt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-2">
                        <ShoppingBag size={14} />
                        {items.length} item(s)
                      </span>

                      <span className="flex items-center gap-2 uppercase">
                        <CreditCard size={14} />
                        {order.paymentMethod || "N/A"}
                      </span>

                      <span className="capitalize">
                        Payment: {order.paymentStatus || "pending"}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleOrder(orderId)}
                      className="flex items-center gap-2 text-[#b5f36d] text-sm font-medium"
                    >
                      {expanded ? "Hide Details" : "View Details"}
                      {expanded ? (
                        <ChevronUp size={17} />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {expanded && (
                  <div className="border-t border-white/5 p-4 md:p-6 space-y-6">

                    {/* Products */}
                    <div>
                      <h3 className="font-semibold mb-4">
                        Ordered Medicines
                      </h3>

                      <div className="space-y-3">
                        {items.map((item, index) => (
                          <div
                            key={item._id || item.productId || index}
                            className="flex items-center gap-4 bg-[#111920] rounded-xl p-3"
                          >
                            <div className="w-14 h-14 rounded-lg bg-[#19232c] flex items-center justify-center shrink-0 overflow-hidden">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.itemName || "Medicine"}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Package
                                  className="text-gray-500"
                                  size={24}
                                />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">
                                {item.itemName || "Medicine"}
                              </p>

                              <p className="text-gray-400 text-xs mt-1">
                                Quantity: {item.quantity}
                              </p>
                            </div>

                            <p className="font-semibold text-sm whitespace-nowrap">
                              {formatPrice(
                                Number(item.price || 0) *
                                  Number(item.quantity || 0)
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <MapPin className="text-[#b5f36d]" size={18} />
                        Delivery Address
                      </h3>

                      <div className="bg-[#111920] rounded-xl p-4 text-sm space-y-1">
                        <p className="font-semibold">
                          {address.fullName || "Name unavailable"}
                        </p>

                        <p className="text-gray-400">
                          {address.phone}
                        </p>

                        <p className="text-gray-400">
                          {address.addressLine}, {address.landmark}
                        </p>

                        <p className="text-gray-400">
                          {address.city}, {address.state} - {address.pincode}
                        </p>

                        <p className="text-[#b5f36d] text-xs mt-2">
                          {address.addressType || "Home"}
                        </p>
                      </div>
                    </div>

                    {/* Price Details */}
                    <div>
                      <h3 className="font-semibold mb-3">
                        Price Details
                      </h3>

                      <div className="bg-[#111920] rounded-xl p-4 space-y-3 text-sm">
                        <div className="flex justify-between text-gray-400">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotalAmount)}</span>
                        </div>

                        <div className="flex justify-between text-gray-400">
                          <span>Delivery Fee</span>
                          <span>
                            {Number(order.deliveryFee || 0) === 0
                              ? "Free"
                              : formatPrice(order.deliveryFee)}
                          </span>
                        </div>

                        <div className="border-t border-white/10 pt-3 flex justify-between font-bold">
                          <span>Total</span>
                          <span className="text-[#b5f36d]">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Payment and Cancel */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <p className="text-gray-400 text-xs">
                        Payment status:{" "}
                        <span className="text-white capitalize">
                          {order.paymentStatus || "pending"}
                        </span>
                      </p>

                      {String(status).toLowerCase() === "pending" && (
                        <button
                          onClick={() => handleCancelOrder(orderId)}
                          disabled={cancellingId === orderId}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition text-sm"
                        >
                          <XCircle size={16} />
                          {cancellingId === orderId
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
