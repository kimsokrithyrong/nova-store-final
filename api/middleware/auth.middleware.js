const jwt = require("jsonwebtoken");
const { db } = require("../database");

// AUTHENTICATION: who are you?
// Reads the token. Without a good token the answer is 401.
function requireLogin(req, res, next) {
    const header = req.headers.authorization; // looks like: Bearer eyJhbGci...

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please log in first" });
    }

    let data;
    try {
        data = jwt.verify(header.substring(7), db.tokenSecret);
    } catch (error) {
        return res.status(401).json({ message: "Your login is not valid any more. Please log in again" });
    }

    // The account may have been deleted after the token was made
    const user = db.users.find((u) => u.id === data.id);
    if (!user) {
        return res.status(401).json({ message: "This account does not exist any more" });
    }

    req.user = user;
    next();
}

// AUTHORIZATION: are you allowed to do this?
// Use it after requireLogin. Other roles get 403.
function requireAdmin(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Only an Admin can do this" });
    }
    next();
}

module.exports = { requireLogin, requireAdmin };
