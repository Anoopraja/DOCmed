import InfiniteScroll from "react-infinite-scroll-component";
import { useState, useEffect } from "react";
import api from "../../api/api.js";
import Products from "./ProductCard.jsx";

import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

const searchMedicines = async (query) => {
  const response = await api.get("/product/search", {
    params: { q: query },
  });

  return Array.isArray(response.data.medicines)
    ? response.data.medicines
    : [];
};

function Medicine() {

  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [searchResponse, setSearchResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Medicines
  const fetchInitialMedicines = async (offset = 0) => {
    try {
      if (offset === 0) {
        setLoading(true);
      }

      setError("");

      console.log("Fetching offset:", offset);

      const response = await api.get(
        `/product/allproducts?limit=40&offset=${offset}`
      );

      const newMedicines = response.data.data || [];


      console.log("Received medicines:", newMedicines.length);

      setMedicines((prev) =>
        offset === 0
          ? newMedicines
          : [...prev, ...newMedicines]
      );

      setHasMore(newMedicines.length === 40);

    } catch (error) {
      console.error("Medicine fetch error:", error);

      setError("Unable to fetch medicines.");

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => fetchInitialMedicines(0), 0);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) return;

    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      try {
        const results = await searchMedicines(query);
        if (!cancelled) setSearchResponse({ query, results, error: "" });
      } catch (searchRequestError) {
        console.error("Search error:", searchRequestError);
        if (!cancelled) {
          setSearchResponse({
            query,
            results: [],
            error: "Unable to search medicines. Please try again.",
          });
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [search]);

  const searchText = search.trim().toLowerCase();
  const searchResponseMatches = searchResponse?.query === search.trim();
  const searchResults = searchResponseMatches ? searchResponse.results : null;
  const searchError = searchResponseMatches ? searchResponse.error : "";
  const searchLoading = searchText.length >= 2 && !searchResponseMatches;
  const locallyFilteredMedicines = searchText
    ? medicines.filter((medicine) =>
      [
        medicine.name,
        medicine.manufacturerName,
        medicine.shortComposition1,
        medicine.shortComposition2,
      ].some((value) => value?.toLowerCase().includes(searchText))
    )
    : medicines;
  const isShowingSearchResults = searchText.length >= 2 && searchResults !== null;
  const displayedMedicines = isShowingSearchResults
    ? searchResults
    : locallyFilteredMedicines;

  return (
    <div className="min-h-screen bg-docmed-page px-4 py-10 text-docmed-ink sm:px-8 lg:px-16">

      <div className="mx-auto max-w-7xl">

        {/* Search */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-md border border-docmed-line bg-docmed-surface-low px-4 py-3 transition focus-within:border-green-500">

            <Search className="text-docmed-success" size={21} />

            <input
              type="text"
              placeholder="Search medicines, manufacturers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-docmed-ink outline-none placeholder:text-docmed-muted"
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={18} className="text-docmed-muted hover:text-white" />
              </button>
            )}

          </div>

          <button className="flex items-center justify-center gap-2 rounded-md border border-docmed-line bg-docmed-surface-low px-6 py-3 text-docmed-muted transition hover:border-orange-500">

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
                className="mt-4 w-full animate-pulse rounded-md border border-docmed-line bg-docmed-surface p-4"
              >
                {/* Medicine Name */}
                <div className="h-5 w-3/4 rounded-md bg-gray-600/50" />

                {/* Manufacturer */}
                <div className="mt-3 h-4 w-1/2 rounded-md bg-gray-600/40" />

                {/* Price Section */}
                <div className="mt-6 border-t border-docmed-line pt-4">
                  <div className="h-6 w-1/3 rounded-md bg-docmed-primary/20" />
                </div>

                {/* Add To Cart Button */}
                <div className="mt-5 h-10 w-full rounded-md bg-docmed-primary/20" />

                {/* Buy Now Button */}
                <div className="mt-3 h-10 w-full rounded-md bg-gray-600/30" />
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

        {!loading && searchError && (
          <p className="py-6 text-center text-red-400">{searchError}</p>
        )}

        {/* Products */}
        {!loading && !error && !searchError && (
          searchLoading ? (
            <p className="py-20 text-center text-docmed-muted">Searching medicines...</p>
          ) : displayedMedicines.length > 0 ? (
            isShowingSearchResults ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {displayedMedicines.map((medicine) => (
                  <Products key={medicine._id} product={medicine} />
                ))}
              </div>
            ) : (

              <InfiniteScroll
                dataLength={medicines.length}
                next={() => fetchInitialMedicines(medicines.length)}
                hasMore={hasMore}
                loader={
                  <p className="col-span-full py-8 text-center text-docmed-muted">
                    Loading more medicines...
                  </p>
                }
                endMessage={
                  <p className="col-span-full py-8 text-center text-docmed-muted">
                    All medicines loaded.
                  </p>
                }
              >
                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-stretch gap-4 sm:gap-5">
                  {displayedMedicines.map((medicine, index) => (
                    <div key={`${medicine._id}-${index}`} className="min-w-0 h-full">
                      <Products product={medicine} />
                    </div>
                  ))}
                </div>
              </InfiniteScroll>
            )

          ) : (

            <div className="rounded-md border border-docmed-line bg-docmed-surface py-20 text-center">

              <Search size={40} className="mx-auto mb-4 text-docmed-muted" />

              <h3 className="text-xl font-semibold">
                No medicines found
              </h3>

              <p className="mt-2 text-sm text-docmed-muted">
                Try another medicine name.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                }}
                className="mt-5 rounded-md bg-docmed-primary px-5 py-2.5 font-semibold text-white transition hover:bg-docmed-primary-hover"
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
