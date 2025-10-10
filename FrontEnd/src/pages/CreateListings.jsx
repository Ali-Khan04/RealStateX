import React, { useState } from "react";

export default function CreateListing() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    address: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setImageFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ Upload images
      const form = new FormData();
      imageFiles.forEach((file) => form.append("images", file));

      const uploadRes = await fetch("http://localhost:3000/listings/upload", {
        method: "POST",
        body: form,
      });
      const uploadData = await uploadRes.json();
      if (!uploadData.success) throw new Error("Upload failed");

      // 2️⃣ Create listing
      const createRes = await fetch("http://localhost:3000/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          bedrooms: Number(formData.bedrooms),
          bathrooms: Number(formData.bathrooms),
          area: Number(formData.area),
          images: uploadData.urls,
        }),
      });

      const data = await createRes.json();
      if (data.success) {
        alert("Listing created successfully!");
      } else {
        throw new Error(data.message || "Failed to create listing");
      }
    } catch (error) {
      console.error("Error creating listing:", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Create New Listing</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="title"
          placeholder="Title"
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        ></textarea>
        <input
          type="number"
          name="price"
          placeholder="Price"
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <input
          type="text"
          name="address"
          placeholder="Address"
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            name="bedrooms"
            placeholder="Bedrooms"
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="bathrooms"
            placeholder="Bathrooms"
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="area"
            placeholder="Area (sqft)"
            onChange={handleChange}
            className="border p-2 rounded"
          />
        </div>
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="border p-2 w-full rounded"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Listing"}
        </button>
      </form>
    </div>
  );
}
