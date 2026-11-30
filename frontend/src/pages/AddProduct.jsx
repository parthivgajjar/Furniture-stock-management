
import { useState } from "react";
import API from "../services/api";

const BACKEND_URL =
    "https://furniture-stock-backend-parthiv.onrender.com";

function AddProduct() {

    const [product, setProduct] = useState({
        name: "",
        image: "",
        category: "",
        price: "",
        quantity: "",
        description: ""
    });

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Upload Image
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        // Check image type
        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image!");
            return;
        }

        // Check image size (5 MB)
        if (file.size > 5 * 1024 * 1024) {
            alert("Image size must be less than 5 MB!");
            return;
        }

        const formData = new FormData();
        formData.append("image", file);

        try {
            setUploading(true);

            const response = await API.post(
                "/products/upload",
                formData
            );

            setProduct(prev => ({
                ...prev,
                image: response.data.image
            }));

            alert("Image uploaded successfully!");

        } catch (error) {
            console.error(
                "Image Upload Error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                "Image upload failed! Check backend logs."
            );

        } finally {
            setUploading(false);
        }
    };

    // Add Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (uploading) {
            alert("Please wait for image upload to finish.");
            return;
        }

        try {
            setSaving(true);

            await API.post("/products/add", {
                ...product,
                price: Number(product.price),
                quantity: Number(product.quantity)
            });

            alert("Product added successfully!");

            setProduct({
                name: "",
                image: "",
                category: "",
                price: "",
                quantity: "",
                description: ""
            });

            e.target.reset();

        } catch (error) {
            console.error(
                "Add Product Error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                "Something went wrong while adding product!"
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6">

            <h1 className="text-2xl font-bold mb-6">
                Add New Furniture
            </h1>

            <form
                onSubmit={handleSubmit}
                className="bg-white p-6 rounded-xl shadow max-w-2xl"
            >

                <div className="mb-4">
                    <label className="block mb-2">
                        Product Name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={product.name}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block mb-2">
                        Furniture Image
                    </label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full border p-3 rounded-lg"
                        disabled={uploading}
                    />

                    {uploading && (
                        <p className="text-blue-600 mt-2">
                            Uploading image...
                        </p>
                    )}

                    {product.image && (
                        <img
                            src={`${BACKEND_URL}${product.image}`}
                            alt="Furniture Preview"
                            className="w-32 h-32 object-cover mt-3 rounded-lg"
                        />
                    )}
                </div>

                <div className="mb-4">
                    <label className="block mb-2">
                        Category
                    </label>

                    <select
                        name="category"
                        value={product.category}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                        required
                    >
                        <option value="">Select Category</option>
                        <option value="Sofa">Sofa</option>
                        <option value="Chair">Chair</option>
                        <option value="Table">Table</option>
                        <option value="Bed">Bed</option>
                        <option value="Wardrobe">Wardrobe</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block mb-2">
                            Price
                        </label>

                        <input
                            type="number"
                            name="price"
                            value={product.price}
                            onChange={handleChange}
                            min="0"
                            className="w-full border p-3 rounded-lg"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2">
                            Quantity
                        </label>

                        <input
                            type="number"
                            name="quantity"
                            value={product.quantity}
                            onChange={handleChange}
                            min="0"
                            className="w-full border p-3 rounded-lg"
                            required
                        />
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block mb-2">
                        Description
                    </label>

                    <textarea
                        name="description"
                        value={product.description}
                        onChange={handleChange}
                        className="w-full border p-3 rounded-lg"
                        rows="4"
                    />
                </div>

                <button
                    type="submit"
                    disabled={uploading || saving}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {saving
                        ? "Saving Product..."
                        : "Add Product"}
                </button>

            </form>
        </div>
    );
}

export default AddProduct;
