const express = require("express");
const controller = require("../controllers/cart.controller");
const { authenticate } = require("../middlewares/auth.middleware");

const router = express.Router();

// Todas las rutas de carrito requieren autenticación
router.use(authenticate);

router.get("/", controller.getCart);           // Obtener mi carrito
router.post("/", controller.addItem);          // Agregar/Actualizar item
router.delete("/:id", controller.removeItem);  // Eliminar un item especifico
router.delete("/", controller.clearCart);      // Vaciar carrito completo
router.post("/checkout", controller.checkout); // Realizar compra

module.exports = router;