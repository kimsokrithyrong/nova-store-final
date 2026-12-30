const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db, save } = require("../database");
const { requireLogin } = require("../middleware/auth.middleware");

const router = express.Router();

// A person who creates an account with one of these emails is an Admin. Write them in lowercase.
const ADMIN_EMAILS = ["sokrithyrong@novastore.com", "hong@novastore.com"];

const LOGIN_HOURS = 8;

function findByEmail(email) {
    return db.users.find((u) => u.email === email);
}

// Reads the email and the password from the request. Gives null when one of them is not text.
function readLogin(body) {
    if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
        return null;
    }
    return { email: body.email.trim().toLowerCase(), password: body.password };
}

// What the website gets after a login. The password is never sent back.
function loginAnswer(user) {
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, db.tokenSecret, {
        expiresIn: LOGIN_HOURS + "h"
    });
    const expires = new Date(Date.now() + LOGIN_HOURS * 60 * 60 * 1000);

    user.lastLogin = new Date().toISOString();
    save();

    return {
        accessToken: token,
        expiresAt: expires.toISOString(),
        email: user.email,
        role: user.role
    };
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
    const login = readLogin(req.body);

    if (login === null || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.email)) {
        return res.status(400).json({ message: "Enter a full email address, like name@example.com" });
    }
    if (login.password.length < 6) {
        return res.status(400).json({ message: "The password needs at least 6 characters" });
    }

    // bcrypt changes the password into a code that nobody can read
    const passwordHash = await bcrypt.hash(login.password, 10);

    if (findByEmail(login.email)) {
        return res.status(409).json({ message: "This email already has an account" });
    }

    let role = "customer";
    if (ADMIN_EMAILS.includes(login.email)) {
        role = "admin";
    }

    const user = {
        id: db.nextUserId,
        email: login.email,
        passwordHash: passwordHash,
        role: role,
        createdAt: new Date().toISOString()
    };
    db.nextUserId = db.nextUserId + 1;
    db.users.push(user);

    res.status(201).json(loginAnswer(user)); // loginAnswer also saves the database
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    const login = readLogin(req.body);
    if (login === null) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = findByEmail(login.email);
    let correct = false;
    if (user) {
        correct = await bcrypt.compare(login.password, user.passwordHash);
    }
    if (!correct) {
        return res.status(401).json({ message: "Wrong email or password" });
    }

    res.json(loginAnswer(user));
});

// GET /api/auth/me
router.get("/me", requireLogin, (req, res) => {
    res.json({ id: req.user.id, email: req.user.email, role: req.user.role });
});

module.exports = router;
