
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  ShoppingBag,
  Search,
  Eye,
  MapPin,
  Phone,
  UserRound,
  RefreshCw,
  Store,
  IndianRupee,
  CalendarDays,
  X,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import api from "../../../api/api.js";

const getOrderStatus = (order) => order.orderStatus || order.status || "pending";
const getOrderUser = (order) => order.userId || order.user || {};
const getDeliveryAddress = (order) => {
  const address = order.deliveryAddress || order.address;
  if (!address) return "Address not available";
  if (typeof address === "string") return address;

  return [
    address.fullName,
    address.addressLine,
    [address.city, address.state, address.pincode].filter(Boolean).join(", "),
    address.landmark,
    address.phone,
  ].filter(Boolean).join(" | ") || "Address not available";
};

const ShopownerProfile = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Fetch pharmacy orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/shopowner/orders");

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Accept or reject an order
  const updateOrderStatus = async (orderId, status) => {
    const action = status === "accepted" ? "accept" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this order?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);
      setError("");

      await api.patch(`/shopowner/orders/${orderId}/status`, {
        status,
      });
      const savedStatus = status === "rejected" ? "cancelled" : status;

      // Update local state after successful API response
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: savedStatus }
            : order
        )
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?._id === orderId
          ? { ...previousOrder, orderStatus: savedStatus }
          : previousOrder
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${action} this order.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Dashboard statistics
  const pendingCount = orders.filter((order) => getOrderStatus(order) === "pending").length;

  const acceptedCount = orders.filter((order) => getOrderStatus(order) === "accepted").length;

  const cancelledCount = orders.filter((order) => getOrderStatus(order) === "cancelled").length;

  const deliveredCount = orders.filter((order) => getOrderStatus(order) === "delivered").length;

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesTab =
        activeTab === "all" || getOrderStatus(order) === activeTab;

      const customer = getOrderUser(order);
      const customerName =
        customer.username || order.customerName || "";

      const orderId = order._id || "";

      const matchesSearch =
        customerName.toLowerCase().includes(search.toLowerCase()) ||
        orderId.toLowerCase().includes(search.toLowerCase());

      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, search]);

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      title: "Pending Orders",
      value: pendingCount,
      icon: Clock,
      color: "text-docmed-primary",
      bg: "bg-docmed-warning/10",
    },
    {
      title: "Accepted Orders",
      value: acceptedCount,
      icon: CheckCircle,
      color: "text-docmed-primary",
      bg: "bg-docmed-primary/10",
    },
    {
      title: "Cancelled Orders",
      value: cancelledCount,
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-400/10",
    },
    {
      title: "Delivered Orders",
      value: deliveredCount,
      icon: CheckCircle,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
  ];

  const tabs = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Delivered", value: "delivered" },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case "accepted":
        return "bg-docmed-primary/10 text-docmed-primary border-docmed-primary/20";
      case "cancelled":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "delivered":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      default:
        return "bg-docmed-primary/10 text-docmed-primary border-orange-500/20";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="min-h-screen bg-docmed-page px-4 py-8 text-docmed-ink sm:px-6 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-docmed-primary">
              <Store size={17} />
              DOCmed Pharmacy
            </div>

            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Shop Owner Dashboard
            </h1>

            <p className="mt-2 text-sm text-docmed-muted">
              Manage your pharmacy orders and customer requests.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-docmed-line bg-docmed-surface px-5 py-3 text-sm font-semibold text-docmed-muted transition hover:border-docmed-primary/40 hover:text-docmed-primary disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-md border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* STATISTICS */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-md border border-docmed-line bg-docmed-surface p-5 transition hover:border-docmed-line"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-md p-3 ${stat.bg} ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <p className="mt-5 text-sm text-docmed-muted">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-3xl font-bold">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* ORDER MANAGEMENT */}
        <section className="mt-12">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-2xl font-bold">
                Manage Orders
              </h2>

              <p className="mt-2 text-sm text-docmed-muted">
                Review customer requests and update order status.
              </p>
            </div>

            {/* SEARCH */}
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-docmed-muted"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer or order ID..."
                className="w-full rounded-md border border-docmed-line bg-docmed-surface py-3 pl-12 pr-4 text-sm text-docmed-ink outline-none transition placeholder:text-docmed-muted focus:border-docmed-primary"
              />
            </div>
          </div>

          {/* TABS */}
          <div className="mt-7 flex gap-2 overflow-x-auto pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`shrink-0 rounded-md px-5 py-3 text-sm font-semibold transition ${
                  activeTab === tab.value
                    ? "bg-docmed-primary text-white"
                    : "border border-docmed-line bg-docmed-surface text-docmed-muted hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ORDERS */}
          {loading ? (
            <div className="flex min-h-60 flex-col items-center justify-center text-docmed-muted">
              <LoaderCircle className="h-9 w-9 animate-spin text-docmed-primary" />
              <p className="mt-4 text-sm">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="mt-5 rounded-md border border-docmed-line bg-docmed-surface px-6 py-16 text-center">
              <Package className="mx-auto h-12 w-12 text-docmed-muted" />

              <h3 className="mt-4 text-xl font-bold">
                No Orders Found
              </h3>

              <p className="mt-2 text-sm text-docmed-muted">
                No {activeTab === "all" ? "" : activeTab} orders available right now.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 xl:grid-cols-2">

              {filteredOrders.map((order) => (
                <article
                  key={order._id}
                  className="rounded-md border border-docmed-line bg-docmed-surface p-5 sm:p-6"
                >

                  {/* ORDER HEADER */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-docmed-muted">
                        Order ID
                      </p>

                      <h3 className="mt-1 font-bold">
                        #{order._id?.slice(-8).toUpperCase()}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(getOrderStatus(order))}`}
                    >
                      {getOrderStatus(order)}
                    </span>
                  </div>

                  <div className="my-5 border-t border-docmed-line" />

                  {/* CUSTOMER */}
                  <div className="flex items-center gap-3">
                    <div className="rounded-md bg-docmed-primary/10 p-3 text-docmed-primary">
                      <UserRound size={21} />
                    </div>

                    <div>
                      <p className="text-xs text-docmed-muted">
                        Customer
                      </p>

                      <h4 className="font-semibold">
                        {getOrderUser(order).username ||
                          order.customerName ||
                          "Customer"}
                      </h4>

                      <p className="mt-1 text-xs text-docmed-muted">
                        {getOrderUser(order).gmail || order.customerEmail || ""}
                      </p>
                    </div>
                  </div>

                  {/* ITEMS */}
                  <div className="mt-5">
                    <p className="mb-3 text-sm font-semibold text-docmed-muted">
                      Ordered Medicines
                    </p>

                    <div className="space-y-3">
                      {(order.items || []).slice(0, 3).map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {item.itemName ||
                                item.product?.name ||
                                item.name ||
                                "Medicine"}
                            </p>

                            <p className="mt-1 text-xs text-docmed-muted">
                              Qty: {item.quantity || 1}
                            </p>
                          </div>

                          <p className="shrink-0 font-semibold text-docmed-primary">
                            ₹{item.price || 0}
                          </p>
                        </div>
                      ))}

                      {(order.items || []).length > 3 && (
                        <p className="text-xs text-docmed-muted">
                          +{order.items.length - 3} more items
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ADDRESS AND DATE */}
                  <div className="mt-5 space-y-3 border-t border-docmed-line pt-5">

                    <div className="flex items-start gap-2 text-sm text-docmed-muted">
                      <MapPin size={17} className="mt-0.5 shrink-0 text-docmed-primary" />
                      <span>
                        {getDeliveryAddress(order)}
                      </span>
                    </div>

                    {(order.deliveryAddress?.phone || getOrderUser(order).phone) && (
                      <div className="flex items-center gap-2 text-sm text-docmed-muted">
                        <Phone size={16} className="text-docmed-primary" />
                        {order.deliveryAddress?.phone || getOrderUser(order).phone}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-docmed-muted">
                      <CalendarDays size={15} />
                      {formatDate(order.createdAt)}
                    </div>

                  </div>

                  {/* TOTAL */}
                  <div className="mt-5 flex items-center justify-between rounded-md bg-docmed-page p-4">
                    <span className="text-sm text-docmed-muted">
                      Total Amount
                    </span>

                    <span className="flex items-center gap-1 text-xl font-bold text-docmed-primary">
                      <IndianRupee size={18} />
                      {order.totalAmount || order.total || 0}
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="col-span-2 flex items-center justify-center gap-2 rounded-md border border-docmed-line py-3 text-sm font-semibold text-docmed-muted transition hover:bg-docmed-surface-low hover:text-white"
                    >
                      <Eye size={17} />
                      View Order Details
                    </button>

                    {getOrderStatus(order) === "pending" && (
                      <>
                        <button
                          onClick={() =>
                            updateOrderStatus(order._id, "accepted")
                          }
                          disabled={updatingId === order._id}
                          className="flex items-center justify-center gap-2 rounded-md bg-docmed-primary py-3 text-sm font-bold text-white transition hover:bg-docmed-primary-hover disabled:opacity-50"
                        >
                          {updatingId === order._id ? (
                            <LoaderCircle size={17} className="animate-spin" />
                          ) : (
                            <CheckCircle size={17} />
                          )}
                          Accept
                        </button>

                        <button
                          onClick={() =>
                            updateOrderStatus(order._id, "rejected")
                          }
                          disabled={updatingId === order._id}
                          className="flex items-center justify-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                        >
                          <XCircle size={17} />
                          Reject
                        </button>
                      </>
                    )}

                  </div>

                </article>
              ))}

            </div>
          )}
        </section>

        {/* ORDER DETAILS MODAL */}
        {selectedOrder && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-md border border-docmed-line bg-docmed-surface p-6 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  Order Details
                </h2>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-md p-2 text-docmed-muted transition hover:bg-docmed-surface-low hover:text-white"
                >
                  <X size={21} />
                </button>
              </div>

              <p className="mt-2 text-sm text-docmed-muted">
                Order #{selectedOrder._id?.slice(-8).toUpperCase()}
              </p>

              <div className="mt-6 space-y-4">

                <div className="rounded-md bg-docmed-page p-4">
                  <p className="text-xs text-docmed-muted">Customer</p>
                  <p className="mt-1 font-semibold">
                    {getOrderUser(selectedOrder).username ||
                      selectedOrder.customerName ||
                      "Customer"}
                  </p>
                </div>

                <div className="rounded-md bg-docmed-page p-4">
                  <p className="text-xs text-docmed-muted">Delivery Address</p>
                  <p className="mt-1 text-sm">
                    {getDeliveryAddress(selectedOrder)}
                  </p>
                </div>

                <div className="rounded-md bg-docmed-page p-4">
                  <p className="mb-3 text-xs text-docmed-muted">
                    All Ordered Items
                  </p>

                  {(selectedOrder.items || []).map((item, index) => (
                    <div
                      key={item._id || index}
                      className="flex justify-between gap-3 border-b border-docmed-line py-3 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {item.itemName || item.product?.name || item.name || "Medicine"}
                        </p>

                        <p className="mt-1 text-xs text-docmed-muted">
                          Quantity: {item.quantity || 1}
                        </p>
                      </div>

                      <p className="text-sm font-bold text-docmed-primary">
                        ₹{item.price || 0}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between rounded-md border border-docmed-primary/20 bg-docmed-primary/5 p-4">
                  <span className="font-semibold">Total Amount</span>
                  <span className="font-bold text-docmed-primary">
                    ₹{selectedOrder.totalAmount || selectedOrder.total || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-docmed-muted">Current Status</span>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(getOrderStatus(selectedOrder))}`}
                  >
                    {getOrderStatus(selectedOrder)}
                  </span>
                </div>

                {getOrderStatus(selectedOrder) === "pending" && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() =>
                        updateOrderStatus(selectedOrder._id, "accepted")
                      }
                      disabled={updatingId === selectedOrder._id}
                      className="rounded-md bg-docmed-primary py-3 font-bold text-white transition hover:bg-docmed-primary-hover disabled:opacity-50"
                    >
                      Accept Order
                    </button>

                    <button
                      onClick={() =>
                        updateOrderStatus(selectedOrder._id, "rejected")
                      }
                      disabled={updatingId === selectedOrder._id}
                      className="rounded-md bg-red-500/10 py-3 font-bold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                    >
                      Reject Order
                    </button>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
};

export default ShopownerProfile;
