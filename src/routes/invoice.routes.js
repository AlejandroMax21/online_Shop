const express = require('express');
const facturaController = require('../controllers/invoice.controller');
const router = express.Router();



// Rutas para clientes
router.post('/customers', facturaController.createCustomer);

// Rutas para facturas
router.post('/invoices', facturaController.createInvoice);
router.get('/invoices', facturaController.listInvoices);
router.get('/invoices/:id', facturaController.getInvoice);
router.post('/invoices/:id/email', facturaController.sendInvoiceByEmail);
router.delete('/invoices/:id', facturaController.cancelInvoice);
// Rutas para catálogo SAT
router.get('/sat-catalog', facturaController.searchSatCatalog);

module.exports = router;