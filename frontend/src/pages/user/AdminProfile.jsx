
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Store,
  ShoppingBag,
  Package,
  IndianRupee,
  ShieldCheck,
  LogOut,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
  Activity,
  Pill,
  Clock,
  CheckCircle,
  XCircle,
  Settings,
  CalendarDays,
} from "lucide-react";

import api from "../../../api/api.js";

const AdminProfile = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({
    buyers: 0,
    shopowners: 0,
    orders: 0,
    medicines: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    revenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      const profileResponse = await api.get("/admin/me");
      const profile = profileResponse.data?.admin;

      if (!profile) {
        throw new Error("Admin profile was not returned by the server.");
      }

      setAdmin(profile);

      const [usersResult, ordersResult, productsResult] = await Promise.allSettled([
        api.get("/admin/alluser"),
        api.get("/order/all"),
        api.get("/product/allproducts"),
      ]);

      const allUsers = usersResult.status === "fulfilled" &&
        Array.isArray(usersResult.value.data?.data)
        ? usersResult.value.data.data
        : [];
      const orders = ordersResult.status === "fulfilled" &&
        Array.isArray(ordersResult.value.data?.orders)
        ? ordersResult.value.data.orders
        : [];

      const failedResult = [usersResult, ordersResult, productsResult].find(
        (result) => result.status === "rejected"
      );

      setError(
        failedResult
          ? failedResult.reason?.response?.data?.message ||
          "Some dashboard data could not be loaded."
          : ""
      );

      setStats({
        buyers: allUsers.filter((user) => user.role === "user").length,
        shopowners: allUsers.filter((user) => user.role === "shopowner").length,
        orders: ordersResult.status === "fulfilled"
          ? (ordersResult.value.data?.count ?? orders.length)
          : 0,
        medicines: productsResult.status === "fulfilled"
          ? (productsResult.value.data?.totalProducts ??
            productsResult.value.data?.count ??
            0)
          : 0,
        pending: orders.filter((order) =>
          String(order.orderStatus).toLowerCase() === "pending"
        ).length,
        accepted: orders.filter((order) =>
          ["accepted", "processing", "shipped", "delivered"].includes(
            String(order.orderStatus).toLowerCase()
          )
        ).length,
        rejected: orders.filter((order) =>
          ["rejected", "cancelled"].includes(
            String(order.orderStatus).toLowerCase()
          )
        ).length,
        revenue: orders.reduce(
          (total, order) => total + (Number(order.totalAmount) || 0),
          0
        ),
      });
    } catch (err) {
      setAdmin(null);
      setError(err.response?.data?.message || err.message || "Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      fetchDashboard();
    });
  }, [fetchDashboard]);

  // Admin logout
  const handleLogout = async () => {
    try {
      await api.post("/admin/logout");
      setAdmin(null);
      navigate("/adminlogin");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to logout."
      );
    }
  };

  const quickStats = [
    {
      title: "Total Buyers",
      value: stats.buyers,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      path: "/admin/buyers",
    },
    {
      title: "Shop Owners",
      value: stats.shopowners,
      icon: Store,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
      path: "/admin/shopowners",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: ShoppingBag,
      color: "text-docmed-primary",
      bg: "bg-docmed-warning/10",
      path: "/admin/orders",
    },
    {
      title: "Medicines",
      value: stats.medicines,
      icon: Pill,
      color: "text-docmed-primary",
      bg: "bg-docmed-primary/10",
      path: "/admin/medicines",
    },
  ];

  const orderStats = [
    {
      title: "Pending Orders",
      value: stats.pending,
      icon: Clock,
      color: "text-docmed-primary",
    },
    {
      title: "Accepted Orders",
      value: stats.accepted,
      icon: CheckCircle,
      color: "text-docmed-primary",
    },
    {
      title: "Rejected Orders",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  const managementLinks = [
    {
      title: "Manage Buyers",
      description: "View and manage registered customers.",
      icon: Users,
      path: "/admin/buyers",
    },
    {
      title: "Manage Shopowners",
      description: "Monitor registered pharmacies and owners.",
      icon: Store,
      path: "/admin/shopowners",
    },
    {
      title: "Manage Orders",
      description: "Monitor all platform orders.",
      icon: ShoppingBag,
      path: "/admin/orders",
    },
    {
      title: "Manage Medicines",
      description: "Control medicine listings and categories.",
      icon: Package,
      path: "/admin/medicines",
    },
    {
      title: "Manage Profile",
      description: "View your administrator account.",
      icon: Settings,
      path: "/admin/settings",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-docmed-page text-docmed-ink">
        <LoaderCircle className="h-10 w-10 animate-spin text-docmed-primary" />
        <p className="mt-4 text-sm text-docmed-muted">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-docmed-page px-5 text-docmed-ink">
        <div className="w-full max-w-md rounded-md border border-docmed-line bg-docmed-surface p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-400" />

          <h2 className="mt-4 text-2xl font-bold">
            Admin Profile Unavailable
          </h2>

          <p className="mt-3 text-sm text-docmed-muted">
            {error || "Please login with your admin account."}
          </p>

          <Link
            to="/adminlogin"
            className="mt-6 inline-flex rounded-md bg-docmed-primary px-6 py-3 font-bold text-white hover:bg-docmed-primary-hover"
          >
            Admin Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-docmed-page px-4 py-8 text-docmed-ink sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-docmed-primary">
              <ShieldCheck size={18} />
              DOCmed Administration
            </div>

            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-docmed-muted">
              Monitor and manage your healthcare platform.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchDashboard}
              className="inline-flex items-center gap-2 rounded-md border border-docmed-line bg-docmed-surface px-4 py-3 text-sm font-semibold text-docmed-muted transition hover:text-docmed-primary"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-md border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* ADMIN PROFILE CARD */}
        <section className="relative overflow-hidden rounded-md border border-docmed-line bg-docmed-surface p-6 sm:p-9">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-docmed-primary/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">

            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-md bg-docmed-primary text-3xl font-extrabold text-white">
              {admin.profileImage ? (
                <img
                  src={admin.profileImage}
                  alt={admin.username || "Admin"}
                  className="h-full w-full object-cover"
                />
              ) : (
                (admin.username || "A").charAt(0).toUpperCase()
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold">
                  {admin.username || "Administrator"}
                </h2>

                <span className="inline-flex items-center gap-1 rounded-full border border-docmed-primary/20 bg-docmed-primary/10 px-3 py-1 text-xs font-bold text-docmed-primary">
                  <ShieldCheck size={13} />
                  ADMIN
                </span>
              </div>

              <p className="mt-2 text-sm text-docmed-muted">
                {admin.email || admin.gmail || "Email unavailable"}
              </p>

              <p className="mt-2 flex items-center gap-2 text-xs text-docmed-muted">
                <CalendarDays size={14} />
                Administrator Account
              </p>
            </div>

            <div className="rounded-md border border-docmed-primary/20 bg-docmed-primary/5 p-4">
              <p className="text-xs text-docmed-muted">
                Account Status
              </p>
              <p className="mt-2 flex items-center gap-2 font-bold text-docmed-primary">
                <Activity size={17} />
                Active
              </p>
            </div>
          </div>
        </section>

        {/* PLATFORM STATISTICS */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              Platform Overview
            </h2>
            <p className="mt-1 text-sm text-docmed-muted">
              Overall DOCmed platform statistics.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {quickStats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.title}
                  to={stat.path}
                  className="rounded-md border border-docmed-line bg-docmed-surface p-5 transition hover:-translate-y-1 hover:border-docmed-primary/30"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-md p-3 ${stat.bg} ${stat.color}`}>
                      <Icon size={22} />
                    </div>

                    <ArrowUpRight size={18} className="text-docmed-muted" />
                  </div>

                  <p className="mt-5 text-sm text-docmed-muted">
                    {stat.title}
                  </p>

                  <h3 className="mt-1 text-3xl font-extrabold">
                    {stat.value}
                  </h3>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ORDER OVERVIEW */}
        <section className="mt-10">
          <h2 className="text-xl font-bold">
            Order Overview
          </h2>

          <p className="mt-1 text-sm text-docmed-muted">
            Monitor order processing across all pharmacies.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {orderStats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-md border border-docmed-line bg-docmed-surface p-5"
                >
                  <div className="flex items-center gap-3">
                    <Icon size={22} className={item.color} />
                    <p className="text-sm text-docmed-muted">
                      {item.title}
                    </p>
                  </div>

                  <h3 className={`mt-4 text-3xl font-bold ${item.color}`}>
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </div>
        </section>

        {/* REVENUE */}
        <section className="mt-5 rounded-md border border-docmed-primary/20 bg-docmed-primary/5 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-md bg-docmed-primary/10 p-3 text-docmed-primary">
              <IndianRupee size={25} />
            </div>

            <div>
              <p className="text-sm text-docmed-muted">
                Reported Order Revenue
              </p>

              <h2 className="mt-1 text-3xl font-extrabold text-docmed-primary">
                ₹{stats.revenue.toLocaleString("en-IN")}
              </h2>
            </div>
          </div>

          <p className="mt-3 text-xs text-docmed-muted">
            Revenue definition must be determined by your backend.
            This value should not automatically be treated as platform profit.
          </p>
        </section>

        {/* MANAGEMENT */}
        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Platform Management
            </h2>

            <p className="mt-2 text-sm text-docmed-muted">
              Access and manage DOCmed platform resources.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {managementLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  to={item.path}
                  className="group rounded-md border border-docmed-line bg-docmed-surface p-6 transition hover:-translate-y-1 hover:border-docmed-primary/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-md bg-docmed-primary/10 p-3 text-docmed-primary">
                      <Icon size={24} />
                    </div>

                    <ArrowUpRight
                      size={20}
                      className="text-docmed-muted transition group-hover:text-docmed-primary"
                    />
                  </div>

                  <h3 className="mt-5 font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-docmed-muted">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-docmed-line py-7 text-center text-sm text-docmed-muted">
          DOCmed Admin Dashboard · Manage your healthcare ecosystem.
        </footer>

      </div>
    </main>
  );
};

export default AdminProfile;
