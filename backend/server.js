
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const Product = require("./models/Product");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Home route
app.get("/", (req, res) => {
    res.send("Furniture Stock Management Backend is Running!");
});

// Product routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { dbName: "furnitureDB" })
    .then(async () => {
        console.log("MongoDB Connected Successfully!");

        console.log("Database Name:", mongoose.connection.name);
        console.log("Product Collection:", Product.collection.name);

        const productCount = await Product.countDocuments();

        console.log("Total Products in Database:", productCount);

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
        process.exit(1);
    });
