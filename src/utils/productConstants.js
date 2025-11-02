// Constantes para productos según catálogo del SAT
const MEASURE_UNITS = {
    PIECE: 'H87',     // Pieza
    SERVICE: 'E48',  // Unidad de servicio
    KILOGRAM: 'KGM', // Kilogramo
    METRE: 'MTR',     // Metro
    LITRE: 'LTR',     // Litro
    BOX: 'CAJ',       // Caja
};

// Impuestos comunes
const TAXES = {
    IVA_16: {
        type: 'IVA',
        rate: 0.16,
    },
    IVA_0: {
        type: 'IVA',
        rate: 0.0,
    },
};
const PRODUCT_CODES = {   

};

const PAYMENT_METHOD = {
    CHECK: '02',
    TRANSFER: '03',
    CREDIT_CARD: '04',
    DEBIT_CARD: '28',
    OTHER: '99', // El valor más común si se desconoce en el momento de la factura
};

// Código de producto/servicio SAT por defecto
const DEFAULT_PRODUCT_CODE = '01010101';

module.exports = {
    MEASURE_UNITS,
    TAXES,
    PRODUCT_CODES,
    DEFAULT_PRODUCT_CODE,
    PAYMENT_METHOD
};