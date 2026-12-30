const express = require("express");
const { db, save } = require("../database");
const { requireLogin, requireAdmin } = require("../middleware/auth.middleware");
const { priceOf, roundMoney } = require("../price");

const router = express.Router();

const DELIVERY = 10;
const VAT_RATE = 0.1;
const STATUSES = ["Confirmed", "Shipped", "Delivered"];
const PAYMENTS = ["Cash on delivery", "Bank transfer", "Card (demo)"];

function isFilled(value) {
    return typeof value === "string" && value.trim() !== "";
}

// GET /api/orders   the Admin sees every order, a customer sees only their own
router.get("/", requireLogin, (req, res) => {
    if (req.user.role === "admin") {
        return res.json(db.orders);
    }
    const myOrders = db.orders.filter((order) => order.email === req.user.email);
    res.json(myOrders);
});

// POST /api/orders  customers only
router.post("/", requireLogin, (req, res) => {
    if (req.user.role === "admin") {
        return res.status(403).json({ message: "The Admin cannot buy from the shop" });
    }

    const body = req.body;
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
        return res.status(400).json({ message: "The cart is empty" });
    }
    const shipping = body.shipping;
    if (!shipping || !isFilled(shipping.fullName) || !isFilled(shipping.phone) ||
        !isFilled(shipping.address) || !isFilled(shipping.city)) {
        return res.status(400).json({ message: "Name, phone, address and city are required" });
    }
    if (!PAYMENTS.includes(body.payment)) {
        return res.status(400).json({ message: "Choose a payment method" });
    }

    // Step 1: check every item. Nothing is saved yet.
    const orderItems = [];
    const amounts = {}; // how many pieces of each product, for example { 78: 2 }
    let subtotal = 0;

    for (let i = 0; i < body.items.length; i++) {
        const item = body.items[i];
        const product = db.products.find((p) => item && p.id === item.productId);

        if (!product) {
            return res.status(400).json({ message: "One of the products is not for sale any more" });
        }
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            return res.status(400).json({ message: "The quantity must be 1 or more" });
        }
        if (!product.variants.includes(item.variant)) {
            return res.status(400).json({ message: "Choose an option for " + product.name + " again" });
        }

        if (amounts[product.id] === undefined) {
            amounts[product.id] = 0;
        }
        amounts[product.id] = amounts[product.id] + item.quantity;
        if (amounts[product.id] > product.stock) {
            return res.status(409).json({
                message: "Not enough stock for " + product.name + ". Only " + product.stock + " left."
            });
        }

        const price = priceOf(product, item.variant);
        subtotal = subtotal + price * item.quantity;
        orderItems.push({
            productId: product.id,
            name: product.name,
            variant: item.variant,
            price: price,
            quantity: item.quantity
        });
    }

    // Step 2: everything is OK, so lower the stock
    for (let i = 0; i < db.products.length; i++) {
        const amount = amounts[db.products[i].id];
        if (amount !== undefined) {
            db.products[i].stock = db.products[i].stock - amount;
        }
    }

    // Step 3: save the order
    subtotal = roundMoney(subtotal);
    const vat = roundMoney(subtotal * VAT_RATE);
    let note = "";
    if (isFilled(shipping.note)) {
        note = shipping.note.trim();
    }

    const order = {
        invoiceNo: "INV-" + db.nextInvoice,
        email: req.user.email,
        date: new Date().toISOString(),
        status: STATUSES[0],
        items: orderItems,
        vat: vat,
        delivery: DELIVERY,
        total: roundMoney(subtotal + vat + DELIVERY),
        shipping: {
            fullName: shipping.fullName.trim(),
            phone: shipping.phone.trim(),
            address: shipping.address.trim(),
            city: shipping.city.trim(),
            note: note
        },
        payment: body.payment
    };
    db.nextInvoice = db.nextInvoice + 1;
    db.orders.unshift(order); // the newest order comes first
    save();

    res.status(201).json(order);
});

// PUT /api/orders/INV-1001/status   Admin only
router.put("/:invoiceNo/status", requireLogin, requireAdmin, (req, res) => {
    const order = db.orders.find((o) => o.invoiceNo === req.params.invoiceNo);
    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }
    if (!req.body || !STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "The status must be one of these: " + STATUSES.join(", ") });
    }

    order.status = req.body.status;
    save();
    res.json(order);
});

module.exports = router;
