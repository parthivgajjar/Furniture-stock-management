const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        mobileNumber: user.mobileNumber
    };
}

function createToken(userId) {
    return jwt.sign(
        { sub: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

router.post("/signup", async (req, res) => {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        return res.status(503).json({
            message: "Authentication is not configured. Set JWT_SECRET to at least 32 characters."
        });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const username = typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const mobileInput = typeof body.mobileNumber === "string" ? body.mobileNumber.trim() : "";
    const mobileNumber = mobileInput.replace(/\D/g, "");
    const validMobileCharacters = /^\+?[\d\s()-]+$/.test(mobileInput);
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length > 100) {
        return res.status(400).json({ message: "Enter a name (up to 100 characters)." });
    }

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
        return res.status(400).json({
            message: "Username must be 3-30 characters using letters, numbers, or underscores."
        });
    }

    if (!validMobileCharacters || !/^\d{7,15}$/.test(mobileNumber)) {
        return res.status(400).json({
            message: "Enter a valid mobile number with 7-15 digits."
        });
    }

    if (password.length < 8 || password.length > 128) {
        return res.status(400).json({
            message: "Password must be between 8 and 128 characters."
        });
    }

    try {
        const existingUser = await User.findOne({
            $or: [{ username }, { mobileNumber }]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "That username or mobile number is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            username,
            mobileNumber,
            passwordHash
        });

        return res.status(201).json({
            token: createToken(user._id.toString()),
            user: publicUser(user)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "That username or mobile number is already registered."
            });
        }

        console.error("Signup error:", error);
        return res.status(500).json({ message: "Unable to create your account right now." });
    }
});

router.post("/login", async (req, res) => {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        return res.status(503).json({
            message: "Authentication is not configured. Set JWT_SECRET to at least 32 characters."
        });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const username = typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password || password.length > 128) {
        return res.status(400).json({ message: "Enter your username and password." });
    }

    try {
        const user = await User.findOne({ username }).select("+passwordHash");

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        return res.json({
            token: createToken(user._id.toString()),
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Unable to log in right now." });
    }
});

router.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(401).json({ message: "This account no longer exists." });
        }

        return res.json({ user: publicUser(user) });
    } catch (error) {
        console.error("Load account error:", error);
        return res.status(500).json({ message: "Unable to load your account." });
    }
});

module.exports = router;
