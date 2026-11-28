import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, LockKeyhole, Mail } from "lucide-react";
import api from "../../api/api.js";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    gmail: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const { data } = await api.post("/admin/login", formData);

      if (!data.success) {
        throw new Error(data.message || "Login failed");
      }

      // Verify admin role
    //   if (data.user?.role !== "admin") {
    //     throw new Error("Access denied. Admin only.");
    //   }

      // If your backend returns a token and does not use cookies,
      // store it according to your existing authentication setup.

      navigate("/adminprofile", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111920] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#b5f36d] mb-4">
            <ShieldCheck size={34} className="text-[#111920]" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            DOC<span className="text-[#b5f36d]">med</span>
          </h1>

          <p className="text-gray-400 mt-2 text-sm">
            Administration Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#19232c] border border-white/10 rounded-2xl p-7 sm:p-9 shadow-2xl">

          <div className="mb-7">
            <p className="text-[#b5f36d] text-xs font-semibold tracking-widest uppercase mb-2">
              Secure Access
            </p>

            <h2 className="text-2xl font-bold text-white">
              Admin Login
            </h2>

            <p className="text-gray-400 text-sm mt-2">
              Sign in to manage your DOCmed platform.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Admin Email
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="email"
                  name="gmail"
                  value={formData.gmail}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  required
                  className="w-full bg-[#111920] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white outline-none focus:border-[#b5f36d] transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full bg-[#111920] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white outline-none focus:border-[#b5f36d] transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#b5f36d]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#b5f36d] text-[#111920] font-bold py-3.5 rounded-xl hover:bg-[#c7ff80] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </button>

          </form>

          <div className="mt-7 pt-5 border-t border-white/10 flex items-center justify-center gap-2">
            <LockKeyhole size={14} className="text-[#b5f36d]" />
            <p className="text-xs text-gray-500">
              Authorized administrators only
            </p>
          </div>

        </div>

        <p className="text-center text-gray-600 text-xs mt-7">
          © {new Date().getFullYear()} DOCmed. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default AdminLogin;
