
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    category: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    description: {
        type: String,
        default: ""
    }

}, { timestamps: true });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
