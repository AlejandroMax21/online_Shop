const express = require("express");
require('dotenv').config();

const { db } = require("./config");

const userRoutes = require("./routes/users.routes");
const productRoutes = require("./routes/product.routes");
const authRoutes = require("./routes/auth.routes");
const invoiceRoutes = require("./routes/invoice.routes");
const cartRoutes = require("./routes/cart.routes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get('/api/factura/test', async (req, res) => {
  try {
    const result = await facturapi.listInvoices({ limit: 1 });
    res.json({ status: 'ok', result });
  } catch (error) {
    res.status(500).json({ status: 'error', error: error.message });
  }
});


app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/product", productRoutes);
app.use("/api/invoice", invoiceRoutes);
app.use("/api/cart", cartRoutes);

const PORT = process.env.PORT || 3000;

// Verificar la conexión con Firebase
db.collection('test').get()
  .then(() => {
    console.log('Conexión con Firebase exitosa');
  })
  .catch(error => {
    console.error('Error conectando con Firebase:', error);
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
