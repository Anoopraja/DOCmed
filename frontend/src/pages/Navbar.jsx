
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../../api/api.js";
import { User } from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Medicines", to: "/medicines" },
  // { label: "Doctors", to: "/doctors" },
  { label: "Emergency", to: "/emergency" },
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
        // Check normal user
        try {
          const { data } = await api.get("/user/me");

          if (active && data.success) {
            setUser(data.user);
            return;
          }
        } catch {
          // Continue to shopowner check
        }

        // Check shopowner
        try {
          const { data } = await api.get("/shopowner/me");

          if (active && data.success) {
            setUser(data.user);
            return;
          }
        } catch {
          // Continue to admin check
        }

        // Check admin
        try {
          const { data } = await api.get("/admin/me");

          const admin = data.admin || data.user;
          if (active && data.success && admin) {
            setUser({ ...admin, role: admin.role || "admin" });
            return;
          }
        } catch {
          // No authenticated user
        }

        if (active) {
          setUser(null);
          setCartCount(0);
        }
      } catch {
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
        console.error(
          "Cart count error:",
          error.response?.data || error.message
        );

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

  return (
    <header className="sticky top-0 z-50 border-b border-docmed-line bg-docmed-page/95 text-docmed-ink backdrop-blur-xl">

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-10">

        {/* LOGO */}
        <Link
          to="/"
          aria-label="DOCmed home"
          className="flex shrink-0 items-center gap-2"
          onClick={closeMenu}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-docmed-surface text-2xl font-bold text-docmed-ink">
            +
          </div>

          <span className="text-xl font-bold tracking-tight">
            DOC<span className="text-docmed-primary">med</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          className="hidden items-center gap-8 text-sm text-docmed-muted md:flex"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="group relative transition hover:text-docmed-primary"
            >
              {item.label}

              <span className="absolute -bottom-2 left-0 h-0.5 w-0 rounded-full bg-docmed-primary transition-all group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* CART */}
          <Link
            to="/cart"
            aria-label={`View cart with ${cartCount} items`}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-docmed-line text-docmed-muted transition hover:bg-docmed-surface-low hover:text-docmed-primary"
          >
            <span className="text-xl">🛒</span>

            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-docmed-primary px-1 text-[9px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* PROFILE - BESIDE CART */}
          {user && (
            <Link
              to={profileRoute}
              aria-label="My Profile"
              onClick={closeMenu} 
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-docmed-primary/30 text-docmed-primary transition hover:bg-docmed-primary/10"
            >
              {/* <img
                src={user.profileImage || "/default-profile.png"}
                alt="Profile"
                className="h-8 w-8 rounded-full object-cover"
              /> */}
              <User className="h-5 w-5" />
            </Link>
          )}

          {/* DESKTOP AUTH */}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden rounded-full border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white sm:block"
            >
              Logout
            </button>
          ) : (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                to="/login"
                className="rounded-full border border-docmed-line px-5 py-2.5 text-sm font-semibold text-docmed-ink transition hover:border-docmed-primary hover:text-docmed-primary"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-docmed-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-docmed-primary-hover"
              >
                Register
              </Link>
            </div>
          )}

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-docmed-line text-xl text-docmed-muted transition hover:bg-docmed-surface-low md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <nav
          className="border-t border-docmed-line bg-docmed-page px-5 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={closeMenu}
              className="block border-b border-docmed-line py-3 text-sm text-docmed-muted transition last:border-0 hover:text-docmed-primary"
            >
              {item.label}
            </Link>
          ))}

          {/* MOBILE AUTH */}
          <div className="grid grid-cols-2 gap-3 pt-5">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="col-span-2 rounded-md bg-red-500/10 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500 hover:text-white"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-md border border-docmed-line py-3 text-center text-sm font-semibold hover:border-docmed-primary hover:text-docmed-primary"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-md bg-docmed-primary py-3 text-center text-sm font-bold text-white hover:bg-docmed-primary-hover"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      )}

    </header>
  );
};

export default Navbar;
