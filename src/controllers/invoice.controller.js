const facturapiService = require('../services/invoiceService');

const facturaController = {

    // Crear un cliente
    async createCustomer(req, res) {
        try {
            const customer = await facturapiService.createCustomer(req.body);
            res.status(201).json(customer);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Crear una tax_id
    async createInvoice(req, res) {
        try {
            const invoice = await facturapiService.createInvoice(req.body);
            res.status(201).json(invoice);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Obtener una factura
    async getInvoice(req, res) {
        try {
            const invoice = await facturapiService.getInvoice(req.params.id);
            res.status(200).json(invoice);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Enviar factura por correo
    async sendInvoiceByEmail(req, res) {
        try {
            const result = await facturapiService.sendInvoiceByEmail(
                req.params.id,
                req.body.email
            );
            res.status(200).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Cancelar una factura
    async cancelInvoice(req, res) {
        try {
            const canceledInvoice = await facturapiService.cancelInvoice(req.params.id);
            res.status(200).json(canceledInvoice);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Listar facturas
    async listInvoices(req, res) {
        try {
            const invoices = await facturapiService.listInvoices(req.query);
            res.status(200).json(invoices);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Buscar en el catálogo de productos/servicios SAT
    async searchSatCatalog(req, res) {
        try {
            const { query = '', limit = 10 } = req.query;
            const results = await facturapiService.searchSatCatalog(query, parseInt(limit));
            res.status(200).json(results);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = facturaController;