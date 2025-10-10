import React, { useEffect, useState } from "react";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch("http://localhost:3000/listings/get");
        const data = await res.json();

        // ✅ Fix: handle array response
        if (Array.isArray(data)) setListings(data);
        else if (data.success && data.listings) setListings(data.listings);
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  if (loading)
    return <div className="p-6 text-center text-lg">Loading listings...</div>;

  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {listings.map((listing) => (
        <div
          key={listing._id}
          className="border rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200"
        >
          <img
            src={listing.images?.[0]}
            alt={listing.title}
            className="h-56 w-full object-cover"
          />
          <div className="p-4">
            <h2 className="text-xl font-semibold">{listing.title}</h2>
            <p className="text-gray-600 text-sm mt-1">{listing.address}</p>
            <p className="text-gray-900 font-bold mt-2">
              ${listing.price.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-1">
              {listing.bedrooms} bed • {listing.bathrooms} bath • {listing.area}{" "}
              sqft
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
