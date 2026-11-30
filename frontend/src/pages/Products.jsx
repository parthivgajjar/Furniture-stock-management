
import { useEffect, useState } from "react";
import API, { BACKEND_URL } from "../services/api";

function Products() {

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);

    // Get all products
    const fetchProducts = async () => {
        try {
            const response = await API.get("/products");
            setProducts(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Delete product
    const deleteProduct = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (confirmDelete) {
            try {
                await API.delete(`/products/delete/${id}`);

                alert("Product deleted successfully!");

                fetchProducts();

            } catch (error) {
                console.log(error);
                alert("Unable to delete product");
            }
        }
    };

    // Edit product
    const editProduct = async (product) => {

        const newName = window.prompt(
            "Enter product name:",
            product.name
        );

        if (newName === null || newName.trim() === "") {
            return;
        }

        const newPrice = window.prompt(
            "Enter product price:",
            product.price
        );

        if (newPrice === null || newPrice.trim() === "") {
            return;
        }

        const newQuantity = window.prompt(
            "Enter product quantity:",
            product.quantity
        );

        if (newQuantity === null || newQuantity.trim() === "") {
            return;
        }

        if (
            !Number.isFinite(Number(newPrice)) ||
            Number(newPrice) < 0 ||
            !Number.isInteger(Number(newQuantity)) ||
            Number(newQuantity) < 0
        ) {
            alert("Please enter a valid price and quantity.");
            return;
        }

        try {
            await API.put(`/products/update/${product._id}`, {
                name: newName.trim(),
                price: Number(newPrice),
                quantity: Number(newQuantity)
            });

            alert("Product updated successfully!");

            fetchProducts();

        } catch (error) {
            console.log(error);
            alert("Unable to update product");
        }
    };

// Increase or decrease stock
const updateStock = async (product, action) => {

    const amount = window.prompt("Enter quantity:");

    if (
        amount === null ||
        amount.trim() === "" ||
        !Number.isInteger(Number(amount)) ||
        Number(amount) <= 0
    ) {
        alert("Please enter a valid quantity.");
        return;
    }

    const change = Number(amount);

    let newQuantity;

    if (action === "increase") {
        newQuantity = product.quantity + change;
    } else {
        newQuantity = product.quantity - change;
    }

    if (newQuantity < 0) {
        alert("Stock cannot be negative!");
        return;
    }

    try {
        await API.put(`/products/update/${product._id}`, {
            quantity: newQuantity
        });

        alert("Stock updated successfully!");

        fetchProducts();

    } catch (error) {
        console.log(error);
        alert("Unable to update stock");
    }
};

    // Search and filter
    const filteredProducts = products.filter((product) => {

        const matchSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchCategory =
            category === "All" || product.category === category;

        return matchSearch && matchCategory;
    });

    if (loading) {
        return <div className="p-6">Loading products...</div>;
    }

    return (

        <div className="p-6">

            <h1 className="text-2xl font-bold mb-6">
                All Furniture Products
            </h1>

            {/* Search and Filter */}
            <div className="flex gap-4 mb-6">

                <input
                    type="text"
                    placeholder="Search furniture..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border p-3 rounded-lg w-full"
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border p-3 rounded-lg"
                >
                    <option value="All">All Categories</option>

                    {[...new Set(products.map((p) => p.category))].map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}

                </select>

            </div>

            {/* Product Table */}
            <div className="bg-white rounded-xl shadow overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-4">Image</th>
                            <th className="p-4">Product Name</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Price</th>
                            <th className="p-4">Quantity</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredProducts.map((product) => (

                            <tr key={product._id} className="border-t">

                                {/* Product Image */}
                                <td className="p-4">

                                    {product.image ? (

                                        <img
                                            src={`${BACKEND_URL}${product.image}`}
                                            alt={product.name}
                                            className="w-16 h-16 object-cover rounded-lg"
                                        />

                                    ) : (

                                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                                            No Image
                                        </div>

                                    )}

                                </td>

                                <td className="p-4">
                                    {product.name}
                                </td>

                                <td className="p-4">
                                    {product.category}
                                </td>

                                <td className="p-4">
                                    ₹{product.price}
                                </td>

                                
<td className="p-4">
    <div className="flex items-center gap-2">

        <span className={`font-semibold ${
    product.quantity < 5
        ? "text-red-600"
        : "text-green-600"
}`}>
    {product.quantity}
</span>

{product.quantity < 5 && (
    <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs">
        Low Stock
    </span>
)}

        <button
            onClick={() => updateStock(product, "increase")}
            className="bg-green-600 text-white px-3 py-1 rounded"
        >
            +
        </button>

        <button
            onClick={() => updateStock(product, "decrease")}
            className="bg-orange-500 text-white px-3 py-1 rounded"
        >
            -
        </button>

    </div>
</td>


                                <td className="p-4">

                                    <button
                                        onClick={() => editProduct(product)}
                                        className="bg-blue-600 text-white px-3 py-2 rounded mr-2"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteProduct(product._id)}
                                        className="bg-red-600 text-white px-3 py-2 rounded"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        ))}

                        {filteredProducts.length === 0 && (

                            <tr>
                                <td colSpan="6" className="p-6 text-center">
                                    No products found
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default Products;
