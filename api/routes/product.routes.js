const express = require("express");
const { db, save, startProducts } = require("../database");
const { requireLogin, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

const TYPES = ["laptop", "custom-pc", "mouse", "keyboard", "headset", "accessory"];

function findProduct(id) {
    return db.products.find((p) => p.id === Number(id));
}

// Gives a message when the data is wrong, or "" when it is OK
function checkProduct(body) {
    if (!body) {
        return "Send the product as JSON";
    }
    if (!TYPES.includes(body.type)) {
        return "The type must be one of these: " + TYPES.join(", ");
    }
    if (typeof body.name !== "string" || body.name.trim() === "") {
        return "The product needs a name";
    }
    if (typeof body.price !== "number" || body.price <= 0) {
        return "The price must be a number bigger than 0";
    }
    if (!Number.isInteger(body.stock) || body.stock < 0) {
        return "The stock must be a whole number, 0 or more";
    }
    if (body.discount !== undefined) {
        if (typeof body.discount !== "number" || body.discount < 0 || body.discount > 99) {
            return "The discount must be from 0 to 99";
        }
    }
    return "";
}

function textOf(value) {
    if (typeof value === "string") {
        return value.trim();
    }
    return "";
}

// Keeps only the pieces of text in a list
function textList(value) {
    const list = [];
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) {
            if (textOf(value[i]) !== "") {
                list.push(textOf(value[i]));
            }
        }
    }
    return list;
}

// Takes only the fields that a product has. Anything else in the request is ignored.
function makeProduct(id, body) {
    let discount = 0;
    if (body.discount !== undefined) {
        discount = body.discount;
    }

    const photos = textList(body.photos).slice(0, 5);
    let image = textOf(body.image);
    if (image === "" && photos.length > 0) {
        image = photos[0];
    }

    return {
        id: id,
        type: body.type,
        name: textOf(body.name),
        brand: textOf(body.brand),
        price: body.price,
        category: textOf(body.category),
        color: textOf(body.color),
        image: image,
        cpu: textOf(body.cpu),
        ram: textOf(body.ram),
        storage: textOf(body.storage),
        display: textOf(body.display),
        variants: textList(body.variants),
        stock: body.stock,
        description: textOf(body.description),
        discount: discount,
        photos: photos
    };
}

// GET /api/products          everybody
// GET /api/products?type=laptop&search=asus
router.get("/", (req, res) => {
    const type = req.query.type;
    const search = textOf(req.query.search).toLowerCase();

    const found = [];
    for (let i = 0; i < db.products.length; i++) {
        const product = db.products[i];
        const text = (product.name + " " + product.brand).toLowerCase();
        const typeMatches = !type || product.type === type;
        if (typeMatches && text.includes(search)) {
            found.push(product);
        }
    }
    res.json(found);
});

// GET /api/products/78       everybody
router.get("/:id", (req, res) => {
    const product = findProduct(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
});

// POST /api/products         Admin only
router.post("/", requireLogin, requireAdmin, (req, res) => {
    const problem = checkProduct(req.body);
    if (problem !== "") {
        return res.status(400).json({ message: problem });
    }

    const product = makeProduct(db.nextProductId, req.body);
    db.nextProductId = db.nextProductId + 1;
    db.products.push(product);
    save();
    res.status(201).json(product);
});

// POST /api/products/reset   Admin only: puts back the products the shop started with
router.post("/reset", requireLogin, requireAdmin, (req, res) => {
    db.products = startProducts();
    save();
    res.json(db.products);
});

// PUT /api/products/78       Admin only
router.put("/:id", requireLogin, requireAdmin, (req, res) => {
    const oldProduct = findProduct(req.params.id);
    if (!oldProduct) {
        return res.status(404).json({ message: "Product not found" });
    }
    const problem = checkProduct(req.body);
    if (problem !== "") {
        return res.status(400).json({ message: problem });
    }

    const newProduct = makeProduct(oldProduct.id, req.body);
    db.products[db.products.indexOf(oldProduct)] = newProduct;
    save();
    res.json(newProduct);
});

// DELETE /api/products/78    Admin only
router.delete("/:id", requireLogin, requireAdmin, (req, res) => {
    const product = findProduct(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    db.products = db.products.filter((p) => p.id !== product.id);
    save();
    res.json({ message: product.name + " was deleted" });
});

module.exports = router;
