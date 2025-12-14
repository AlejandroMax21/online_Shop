const InvoiceService = require("../services/invoiceService");
const User = require("../models/user.model");
const Cart = require("../models/cart");
const Product = require("../models/product.model");

async function checkout(req, res) {
    try {
        const userId = req.userId; // Del token

        // 1. Obtener el carrito del usuario
        const cart = await Cart.getCart(userId);
        if (!cart.exists || cart.items.length === 0) {
            return res.status(400).json({ message: "El carrito está vacío" });
        }

        // 2. Obtener datos del usuario 
        const userSnapshot = await User.findById(userId);
        const userData = userSnapshot.data();

        if (!userData.customer_id || userData.customer_id === 'none') {
            return res.status(400).json({ message: "El usuario no tiene datos fiscales registrados para facturar." });
        }

        // 3. Preparar items para Facturapi 
        const invoiceItems = [];
        
        for (const item of cart.items) {
            const productDoc = await Product.findById(item.productId); 
            if (!productDoc.exists) {
                return res.status(400).json({ message: `El producto ${item.productId} ya no existe.` });
            }
            const productData = productDoc.data();

            // Validación de stock
            if (productData.stock < item.quantity) {
                return res.status(409).json({ message: `Stock insuficiente para: ${productData.name}` });
            }

            // item para Facturapi
            invoiceItems.push({
                quantity: item.quantity,
                description: productData.name, 
                price: productData.price,
                tax_included: productData.tax_included,
                taxes: productData.taxes
            });
        }

        // 4. factura en Facturapi
        const newInvoice = await InvoiceService.createInvoice({
            customer_id: userData.customer_id,
            items: invoiceItems,
            payment_form: '28', // Tarjeta de débito por defecto
            folio_number: Date.now()
        });

        // 5. Si fue exitoso, vaciar el carrito
        await Cart.clearCart(userId);


        res.status(201).json({ 
            message: "Compra realizada y factura generada exitosamente", 
            invoice: newInvoice,
            download_links: {
                xml: newInvoice.xml_download_url,
                pdf: newInvoice.pdf_download_url
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al procesar la compra", error: error.message });
    }
}

async function getCart(req, res) {
    try {
        const userId = req.userId; 
        const cart = await Cart.getCart(userId);
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener el carrito", error: error.message });
    }
}

async function addItem(req, res) {
    try {
        const userId = req.userId;
        const { productId, quantity } = req.body;

        if (!productId || !quantity) {
            return res.status(400).json({ message: "Se requieren productId y quantity" });
        }

         const productExists = await Product.findById(productId);
         if (!productExists.exists) return res.status(404).json({message: "Producto no existe"});

        const cart = await Cart.addItem(userId, productId, quantity);
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Error al agregar producto al carrito", error: error.message });
    }
}

async function removeItem(req, res) {
    try {
        const userId = req.userId;
        const { id } = req.params; // El ID del producto a eliminar

        const success = await Cart.removeItem(userId, id);
        
        if (!success) {
            return res.status(404).json({ message: "Producto no encontrado en el carrito" });
        }

        res.status(200).json({ message: "Producto eliminado del carrito" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar producto", error: error.message });
    }
}

async function clearCart(req, res) {
    try {
        const userId = req.userId;
        await Cart.clearCart(userId);
        res.status(200).json({ message: "Carrito vaciado exitosamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al vaciar el carrito", error: error.message });
    }
}

module.exports = {
    checkout,
    getCart,
    addItem,
    removeItem,
    clearCart
};