const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Our database is one JSON file. It is made the first time the API starts.
const DB_FILE = path.join(__dirname, "data", "db.json");
const START_FILE = path.join(__dirname, "data", "start-products.json");

function startProducts() {
    return JSON.parse(fs.readFileSync(START_FILE, "utf8"));
}

function save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let db;

if (fs.existsSync(DB_FILE)) {
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
} else {
    db = {
        // A random secret for the tokens. It stays in db.json, which is not on GitHub.
        tokenSecret: crypto.randomBytes(32).toString("hex"),
        nextProductId: 1000,
        nextUserId: 1,
        nextInvoice: 1001,
        users: [],
        products: startProducts(),
        orders: []
    };
    save();
}

module.exports = { db, save, startProducts };
