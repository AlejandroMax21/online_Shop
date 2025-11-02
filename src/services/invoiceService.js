const Facturapi = require('facturapi');
const { taxSystems, isSystemValid } = require('../utils/constants');
const API_KEY = process.env.FACTURAPI_API_KEY;
const facturapi = new Facturapi.default(API_KEY);

class FacturapiService {
    // Crear un cliente
    async createCustomer(customerData) {
        try {
            // Validar régimen fiscal
            const tax_system = customerData.tax_system || taxSystems.GENERAL_PM;
            if (!isSystemValid(tax_system)) {
                throw new Error(`Régimen fiscal inválido: ${tax_system}. Use uno de: ${Object.values(taxSystems).join(', ')}`);
            }

            const customer = await facturapi.customers.create({
                legal_name: customerData.legal_name,
                email: customerData.email,
                tax_id: customerData.tax_id,
                tax_system: tax_system,
                address: {
                    street: customerData.address.street,
                    exterior: customerData.address.exterior,
                    interior: customerData.address.interior,
                    neighborhood: customerData.address.neighborhood,
                    city: customerData.address.city,
                    state: customerData.address.state,
                    country: customerData.address.country,
                    zip: customerData.address.zip
                }
            });
            return customer;
        } catch (error) {
            throw new Error(`Error al crear cliente: ${error.message}`);
        }
    }

    // Crear una factura
    async createInvoice(invoiceData) {
        try {
            const invoice = await facturapi.invoices.create({
                customer: invoiceData.customer_id,
                items: invoiceData.items.map(item => ({
                    quantity: item.quantity,
                    product: {
                        description: item.description,
                        price: item.price,
                        tax_included: true,
                    }
                })),
                payment_form: invoiceData.payment_form || '99', // Método de pago
                folio_number: invoiceData.folio_number,
                currency: 'MXN'
            });
            return invoice;
        } catch (error) {
            throw new Error(`Error al crear factura: ${error.message}`);
        }
    }

    // Obtener una factura
    async getInvoice(invoiceId) {
        try {
            const invoice = await facturapi.invoices.retrieve(invoiceId);
            return invoice;
        } catch (error) {
            throw new Error(`Error al obtener factura: ${error.message}`);
        }
    }

    // Enviar factura por correo
    async sendInvoiceByEmail(invoiceId, email) {
        try {
            await facturapi.invoices.sendByEmail(invoiceId, email);
            return { success: true, message: 'Factura enviada correctamente' };
        } catch (error) {
            throw new Error(`Error al enviar factura: ${error.message}`);
        }
    }

    // Cancelar una factura
    async cancelInvoice(invoiceId) {
        try {
            const canceledInvoice = await facturapi.invoices.cancel(invoiceId);
            return canceledInvoice;
        } catch (error) {
            throw new Error(`Error al cancelar factura: ${error.message}`);
        }
    }

    // Listar facturas
    async listInvoices(params = {}) {
        try {
            const invoices = await facturapi.invoices.list({
                limit: params.limit || 10,
                page: params.page || 1,
                ...params
            });
            return invoices;
        } catch (error) {
            throw new Error(`Error al listar facturas: ${error.message}`);
        }
    }

    // Buscar en el catálogo de productos/servicios SAT
    async searchSatCatalog(query = '', limit = 10) {
        try {
            const results = await facturapi.catalogs.searchProducts(query, { limit });
            return results;
        } catch (error) {
            throw new Error(`Error al buscar en catálogo SAT: ${error.message}`);
        }
    }

    // Actualizar un cliente
    async updateCustomer(customerId, customerData) {
        try {
            const customer = await facturapi.customers.update(customerId, {
                legal_name: customerData.legal_name,
                email: customerData.email,
                tax_id: customerData.tax_id,
                tax_system: customerData.tax_system || '601',
                address: customerData.address
            });
            return customer;
        } catch (error) {
            throw new Error(`Error al actualizar cliente: ${error.message}`);
        }
    }
}

module.exports = new FacturapiService();
