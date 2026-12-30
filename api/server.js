const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("./swagger.json");

const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const orderRoutes = require("./routes/order.routes");
const userRoutes = require("./routes/user.routes");

const PORT = 3000;
const app = express();

app.use(cors());                          // lets the website (port 4200) use this API
app.use(express.json({ limit: "10mb" })); // reads the JSON we send (photos make it big)

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);

// The Swagger page shows every address of the API, and you can test them there
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.get("/", (req, res) => {
    res.redirect("/swagger");
});

// Nothing above matched the address
app.use((req, res) => {
    res.status(404).json({ message: "This address does not exist in the API" });
});

// Something went wrong, for example the JSON was not written correctly
app.use((err, req, res, next) => {
    if (err.status === 400 || err.status === 413) {
        return res.status(err.status).json({ message: "The data could not be read" });
    }
    console.log(err);
    res.status(500).json({ message: "Something went wrong in the API" });
});

const server = app.listen(PORT, () => {
    console.log("Nova Store API: http://localhost:" + PORT + "/api/products");
    console.log("Swagger page:   http://localhost:" + PORT + "/swagger");
});

server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
        console.log("Port " + PORT + " is already in use. Close the other program (or the other terminal) first.");
    } else {
        console.log(err.message);
    }
    process.exit(1);
});
