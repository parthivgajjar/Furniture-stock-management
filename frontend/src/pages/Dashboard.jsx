
import { useEffect, useState } from "react";
import API, { BACKEND_URL } from "../services/api";

function Dashboard() {

    const [stats, setStats] = useState({
        totalProducts: 0,
        totalStock: 0,
        lowStockCount: 0,
        recentProducts: [],
        categoryStock: []
    });

    useEffect(() => {
        getDashboardData();
    }, []);

    const getDashboardData = async () => {
        try {
            const response = await API.get("/products/dashboard/stats");
            setStats(response.data);
        } catch (error) {
            console.log("Dashboard Error:", error);
        }
    };

    return (
        <div className="p-6">

            <h1 className="text-2xl font-bold mb-6">
                Dashboard
            </h1>

            {/* Main Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                <div className="bg-white p-5 rounded-xl shadow">
                    <h2 className="text-gray-500">Total Products</h2>
                    <p className="text-3xl font-bold">
                        {stats.totalProducts}
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl shadow">
                    <h2 className="text-gray-500">Total Stock</h2>
                    <p className="text-3xl font-bold">
                        {stats.totalStock}
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl shadow">
                    <h2 className="text-gray-500">Low Stock</h2>
                    <p className="text-3xl font-bold text-red-500">
                        {stats.lowStockCount}
                    </p>
                </div>

            </div>

            {/* Category Wise Stock */}
            <h2 className="text-xl font-bold mt-8 mb-4">
                Category-wise Stock
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                {stats.categoryStock.map((item) => (

                    <div
                        key={item._id}
                        className="bg-white p-5 rounded-xl shadow border-l-4 border-blue-500"
                    >

                        <h3 className="text-gray-500 font-medium">
                            {item._id} Stock
                        </h3>

                        <p className="text-3xl font-bold mt-2">
                            {item.totalStock}
                        </p>

                        <p className="text-sm text-gray-500 mt-2">
                            {item.totalProducts} Products
                        </p>

                    </div>

                ))}

                {stats.categoryStock.length === 0 && (
                    <p>No category stock available.</p>
                )}

            </div>

            {/* Recent Products */}
            <h2 className="text-xl font-bold mt-8 mb-4">
                Recent Products
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

                {stats.recentProducts.map((product) => (

                    <div
                        key={product._id}
                        className="overflow-hidden rounded-xl bg-white shadow transition-shadow hover:shadow-lg"
                    >
                        <div className="flex h-56 items-center justify-center bg-gray-50 p-4">
                            {product.image ? (
                                <img
                                    src={`${BACKEND_URL}${product.image}`}
                                    alt={product.name}
                                    className="h-full w-full object-contain"
                                />
                            ) : (
                                <span className="text-sm text-gray-400">
                                    No image available
                                </span>
                            )}
                        </div>

                        <div className="p-4">
                            <h3 className="truncate text-lg font-semibold text-gray-800">
                                {product.name}
                            </h3>
                            <div className="mt-2 flex items-center justify-between gap-3 text-sm text-gray-500">
                                <span>{product.category} · Stock: {product.quantity}</span>
                                <span className="shrink-0 font-semibold text-gray-800">
                                    ₹{product.price}
                                </span>
                            </div>
                        </div>
                    </div>

                ))}

                {stats.recentProducts.length === 0 && (
                    <p className="rounded-xl bg-white p-5 text-gray-500 shadow">
                        No recent products available.
                    </p>
                )}

            </div>

        </div>
    );
}

export default Dashboard;
