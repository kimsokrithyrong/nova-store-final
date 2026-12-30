const express = require("express");
const { db, save } = require("../database");
const { requireLogin, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

// Every address in this file is for the Admin only
router.use(requireLogin, requireAdmin);

// GET /api/users
router.get("/", (req, res) => {
    const list = [];
    for (let i = 0; i < db.users.length; i++) {
        const user = db.users[i];
        // Never send the passwordHash
        list.push({ id: user.id, email: user.email, role: user.role, lastLogin: user.lastLogin });
    }
    res.json(list);
});

// DELETE /api/users/2
router.delete("/:id", (req, res) => {
    const user = db.users.find((u) => u.id === Number(req.params.id));
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin") {
        return res.status(400).json({ message: "An Admin account cannot be deleted" });
    }
    db.users = db.users.filter((u) => u.id !== user.id);
    save();
    res.json({ message: user.email + " was deleted" });
});

module.exports = router;
