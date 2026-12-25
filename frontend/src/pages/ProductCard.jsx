
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api.js";

export default function ProductCard({ product }) {
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const price = Number(
  product.price ?? product["price(₹)"] ?? 0
);

  if (!product) return null;
  const addToCart = async (productId, redirectToCart = false) => {
  try {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setLoading(true);
    setAction(redirectToCart ? "buy" : "add");
    setMessage("");

    const { data } = await api.post("/cart/add", {
      productId,
      quantity: 1
    });

    if (data.success) {
      if (redirectToCart) {
        navigate("/cart");
        return;
      }
      setMessage("Product added to cart successfully!");
    } else {
      setMessage(data.message || "Unable to add product.");
    }

  } catch (error) {
    console.error(
      "Error adding to cart:",
      error.response?.data || error.message
    );

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      navigate("/login", { state: { from: location }, replace: true });
      return;
    }

    setMessage(
      error.response?.data?.message ||
      "Unable to add product to cart."
    );

  } finally {
    setLoading(false);
    setAction("");
  }
};

  return (
    <div className="mx-auto mt-4 w-full max-w-[320px]
    h-[300px] overflow-hidden rounded-md border border-docmed-line bg-docmed-surface p-4 transition hover:border-docmed-line/50">

      {/* Medicine Name */}
      <h3 className="text-base font-semibold leading-relaxed text-docmed-ink sm:text-lg">
        {product.name}
      </h3>

      {/* Manufacturer */}
      <p className="mt-2 text-sm text-docmed-muted">
        {product.manufacturer_name}
      </p>

      {/* Price */}
      <div className="mt-4 border-t border-docmed-line pt-3">
        <span className="text-xl font-bold text-docmed-success">
          ₹{Number(price).toFixed(2)}
        </span>
      </div>

      {/* Status Message */}
      {message && (
        <p className="mt-3 text-sm text-center text-docmed-success">
          {message}
        </p>
      )}

      {/* Add To Cart */}
      <button
        onClick={() => addToCart(product._id)}
        disabled={loading}
        className="mt-4 w-full rounded-md bg-docmed-primary py-2.5 text-sm font-semibold text-[white] transition hover:bg-docmed-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading && action === "add" ? "Adding..." : "Add to Cart"}
      </button>

      {/* Buy Now */}
      <button
        onClick={() => addToCart(product._id, true)}
        disabled={loading}
        className="mt-2 w-full rounded-md border border-docmed-line py-2.5 text-sm font-semibold text-docmed-success transition hover:bg-docmed-primary-hover/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading && action === "buy" ? "Adding..." : "Buy Now"}
      </button>

    </div>
  );
}
