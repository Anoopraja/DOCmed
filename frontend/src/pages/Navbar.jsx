
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../../api/api.js";
import {
  User,
  Home,
  Pill,
  Stethoscope,
  Ambulance,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  { label: "Home", to: "/", icon: Home },
  { label: "Medicines", to: "/medicines", icon: Pill },
  { label: "Doctors", to: "/doctors", icon: Stethoscope },
  { label: "Emergency", to: "/emergency", icon: Ambulance },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  // GET CURRENT USER
  useEffect(() => {
    let active = true;

    const getCurrentUser = async () => {
      try {
        const paths = [
          "/user/me",
          "/shopowner/me",
          "/admin/me",
        ];

        for (const path of paths) {
          try {
            const { data } = await api.get(path);

            if (active && data.success) {
              setUser(data.user);
              return;
            }
          } catch (error) {
            // Try next role
          }
        }

        if (active) {
          setUser(null);
          setCartCount(0);
        }
      } catch (error) {
        if (active) {
          setUser(null);
          setCartCount(0);
        }
      }
    };

    getCurrentUser();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  // GET CART COUNT
  useEffect(() => {
    let active = true;

    const fetchCartCount = async () => {
      if (!user || user.role === "admin") {
        setCartCount(0);
        return;
      }

      try {
        const { data } = await api.get("/cart");

        if (active && data.success) {
          const total = data.data.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
          );

          setCartCount(total);
        }
      } catch (error) {
        if (active) setCartCount(0);
      }
    };

    fetchCartCount();

    return () => {
      active = false;
    };
  }, [user]);

  // LOGOUT
  const handleLogout = async () => {
    try {
      const logoutPath =
        user?.role === "shopowner"
          ? "/shopowner/logout"
          : user?.role === "admin"
            ? "/admin/logout"
            : "/user/logout";

      await api.post(logoutPath);
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      setCartCount(0);
      setMenuOpen(false);

      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      navigate("/login");
    }
  };

  // PROFILE ROUTE
  const profileRoute =
    user?.role === "shopowner"
      ? "/shopownerprofile"
      : user?.role === "admin"
        ? "/adminprofile"
        : "/userprofile";

  const isActive = (path) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  return (
    <>
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-docmed-line bg-docmed-page/95 text-docmed-ink backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-10">

          {/* LOGO */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-docmed-surface text-2xl font-bold">
              +
            </div>

            <span className="text-xl font-bold tracking-tight">
              DOC<span className="text-docmed-primary">med</span>
            </span>
          </Link>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-3">

            {/* CART */}
            <Link
              to="/cart"
              aria-label={`Cart with ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-docmed-line text-xl transition hover:bg-docmed-surface-low hover:text-docmed-primary"
            >
              🛒

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-docmed-primary px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* PROFILE */}
            {user && (
              <Link
                to={profileRoute}
                aria-label="My Profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-docmed-primary/30 text-docmed-primary transition hover:bg-docmed-primary/10"
              >
                <User size={20} />
              </Link>
            )}

            {/* DESKTOP LOGIN / LOGOUT */}
            <div className="hidden sm:block">
              {user ? (
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
                >
                  Logout
                </button>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    className="rounded-full border border-docmed-line px-5 py-2.5 text-sm font-semibold"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="rounded-full bg-docmed-primary px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* DESKTOP BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 hidden border-t border-docmed-line bg-docmed-page/95 backdrop-blur-xl md:block">
        <div className="mx-auto flex max-w-3xl items-center justify-around px-4 py-3">

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-1 text-xs font-medium transition ${
                  active
                    ? "text-docmed-primary"
                    : "text-docmed-muted hover:text-docmed-primary"
                }`}
              >
                <Icon size={21} />
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={() => setMenuOpen((open) => !open)}
            className={`flex flex-col items-center gap-1 text-xs font-medium ${
              menuOpen ? "text-docmed-primary" : "text-docmed-muted"
            }`}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
            Menu
          </button>
        </div>
      </nav>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-docmed-line bg-docmed-page/95 backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-around px-1 py-3">

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={`flex min-w-0 flex-col items-center gap-1 text-[10px] font-medium transition ${
                  active
                    ? "text-docmed-primary"
                    : "text-docmed-muted"
                }`}
              >
                <Icon size={21} />
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={() => setMenuOpen((open) => !open)}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
              menuOpen ? "text-docmed-primary" : "text-docmed-muted"
            }`}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
            Menu
          </button>
        </div>
      </nav>

      {/* MENU PANEL */}
      {menuOpen && (
        <div className="fixed bottom-[65px] left-0 right-0 z-40 border-t border-docmed-line bg-docmed-page p-5 shadow-2xl">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3">

            {user ? (
              <>
                <Link
                  to={profileRoute}
                  onClick={closeMenu}
                  className="rounded-lg border border-docmed-line p-3 text-center text-sm"
                >
                  My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-red-500/10 p-3 text-sm font-semibold text-red-400"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-lg border border-docmed-line p-3 text-center text-sm"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-lg bg-docmed-primary p-3 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
