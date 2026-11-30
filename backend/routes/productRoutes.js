
const fs = require("fs");
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const Product = require("../models/Product");

// Create uploads folder
const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// 1. Upload Product Image (POST)
router.post("/upload", upload.single("image"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }

        res.json({
            message: "Image uploaded successfully",
            image: `/uploads/${req.file.filename}`
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 2. Add Product (POST)
router.post("/add", async (req, res) => {
    try {
        const product = new Product(req.body);

        await product.save();

        res.status(201).json({
            message: "Product added successfully",
            product: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. Get All Products (GET)
router.get("/", async (req, res) => {
    try {
        const products = await Product.find();

        res.json(products);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 4. Update Product (PUT)
router.put("/update/:id", async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully",
            product: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 5. Delete Product (DELETE)
router.delete("/delete/:id", async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 6. Dashboard Statistics
router.get("/dashboard/stats", async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();

        const products = await Product.find();

        const categoryStock = await Product.aggregate([
            {
                $group: {
                    _id: "$category",
                    totalStock: { $sum: "$quantity" },
                    totalProducts: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        const totalStock = products.reduce(
            (total, product) => total + product.quantity,
            0
        );

        const lowStockProducts = products.filter(
            product => product.quantity < 5
        );

        const recentProducts = await Product.find()
            .sort({ createdAt: -1 })
            .limit(6);

        res.json({
            totalProducts,
            totalStock,
            lowStockCount: lowStockProducts.length,
            lowStockProducts,
            recentProducts,
            categoryStock
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
