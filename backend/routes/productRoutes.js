
const fs = require("fs");
const express = require("express");
const router = express.Router();
const multer = require("multer");
const mongoose = require("mongoose");
const path = require("path");
const Product = require("../models/Product");
const requireAuth = require("../middleware/requireAuth");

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

router.use(requireAuth);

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
        const body = req.body && typeof req.body === "object" ? req.body : {};
        const product = new Product({
            name: body.name,
            image: body.image,
            category: body.category,
            price: body.price,
            quantity: body.quantity,
            description: body.description,
            owner: req.user.id
        });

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
        const products = await Product.find({ owner: req.user.id });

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
        const body = req.body && typeof req.body === "object" ? req.body : {};
        const allowedFields = ["name", "image", "category", "price", "quantity", "description"];
        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                updates[field] = body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No product fields were provided." });
        }

        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id },
            updates,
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
        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id
        });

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
        const ownerId = new mongoose.Types.ObjectId(req.user.id);
        const ownerFilter = { owner: ownerId };
        const totalProducts = await Product.countDocuments(ownerFilter);

        const products = await Product.find(ownerFilter).select("quantity");

        const categoryStock = await Product.aggregate([
            {
                $match: ownerFilter
            },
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

        const lowStockProducts = await Product.find({
            ...ownerFilter,
            quantity: { $lt: 5 }
        });

        const recentProducts = await Product.find(ownerFilter)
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
