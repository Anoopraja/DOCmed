
import { useState, useEffect } from "react";
import api from "../../api/api.js";
import Products from "./ProductCard.jsx";

import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

function Medicine() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Medicines");

  const [medicines, setMedicines] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Initial Fetch
  useEffect(() => {
    let cancelled = false;

    const fetchInitialMedicines = async () => {
      try {
        const response = await api.get("/product/allproducts");
        if (cancelled) return;

        const newMedicines = response.data.data || [];
        setMedicines(newMedicines);
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching medicines:", error);
        setError("Unable to fetch medicines.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchInitialMedicines();
    return () => {
      cancelled = true;
    };
  }, []);

  // Search and Category Filter
  const filteredMedicines = medicines.filter((medicine) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      medicine.name?.toLowerCase().includes(searchText) ||
      medicine.manufacturerName?.toLowerCase().includes(searchText) ||
      medicine.shortComposition1?.toLowerCase().includes(searchText) ||
      medicine.shortComposition2?.toLowerCase().includes(searchText);

    const matchesCategory =
      activeCategory === "All Medicines" ||
      (activeCategory === "Healthcare" && true);

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#090d0b] px-4 py-10 text-white sm:px-8 lg:px-16">

      <div className="mx-auto max-w-7xl">

        {/* Search */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#29372d] bg-[#151d18] px-4 py-3 transition focus-within:border-green-500">

            <Search className="text-green-500" size={21} />

            <input
              type="text"
              placeholder="Search medicines, manufacturers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-white outline-none placeholder:text-gray-500"
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={18} className="text-gray-400 hover:text-white" />
              </button>
            )}

          </div>

          <button className="flex items-center justify-center gap-2 rounded-xl border border-[#29372d] bg-[#151d18] px-6 py-3 text-gray-300 transition hover:border-orange-500">

            <SlidersHorizontal size={18} />
            Filters

          </button>

        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="mt-4 w-full animate-pulse rounded-2xl border border-white/10 bg-[#262d36] p-4"
        >
          {/* Medicine Name */}
          <div className="h-5 w-3/4 rounded-md bg-gray-600/50" />

          {/* Manufacturer */}
          <div className="mt-3 h-4 w-1/2 rounded-md bg-gray-600/40" />

          {/* Price Section */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="h-6 w-1/3 rounded-md bg-green-500/20" />
          </div>

          {/* Add To Cart Button */}
          <div className="mt-5 h-10 w-full rounded-xl bg-green-500/20" />

          {/* Buy Now Button */}
          <div className="mt-3 h-10 w-full rounded-xl bg-gray-600/30" />
        </div>
      ))}
    </div>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="py-20 text-center text-red-400">
            {error}
          </p>
        )}

        {/* Products */}
        {!loading && !error && (

          filteredMedicines.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMedicines.map((medicine) => (
                <Products key={medicine._id} product={medicine} />
              ))}
            </div>

          ) : (

            <div className="rounded-2xl border border-[#29372d] bg-[#121a15] py-20 text-center">

              <Search size={40} className="mx-auto mb-4 text-gray-600" />

              <h3 className="text-xl font-semibold">
                No medicines found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Try another medicine name.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All Medicines");
                }}
                className="mt-5 rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-black transition hover:bg-orange-600"
              >
                Clear Search
              </button>

            </div>

          )
        )}

      </div>
    </div>
  );
}

export default Medicine;
