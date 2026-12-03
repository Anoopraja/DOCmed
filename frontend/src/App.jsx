import Medicine from "./pages/Medicines";
import Home from "./pages/Home";
import Footer from "./pages/Footer";
import Navbar from "./pages/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Cart from "./pages/Cart.jsx";
import Register from "./pages/Register.jsx";
import { Route, Routes } from "react-router-dom";
import Doctor from "./pages/Doctor.jsx";
import Emergency from "./pages/Emergency.jsx";
import UserProfile from "./pages/user/UserProfile.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import ShopowerProfile from "./pages/user/ShopownerProfile.jsx";
import AdminProfile from "./pages/user/AdminProfile.jsx";
import CheckOut from "./pages/CheckOut.jsx";
export default function App() {
  return (
    <div className="min-h-screen bg-docmed-page font-body text-docmed-ink">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/medicines" element={<Medicine />} />
          <Route path="/doctors" element={<Doctor />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/userprofile" element={<UserProfile />} />
          <Route path="/shopownerprofile" element={<ShopowerProfile />} />
          <Route path="/adminprofile" element={<AdminProfile />} />
          <Route path="/adminlogin" element={<AdminLogin />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/cart/checkout" element={<CheckOut />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}