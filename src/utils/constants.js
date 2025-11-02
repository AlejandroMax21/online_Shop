// Regímenes fiscales según catálogo del SAT
const taxSystems = {
    GENERAL_PM: '601', // Régimen General de Ley Personas Morales
    SUELDOS: '605',    // Sueldos y Salarios
    ARRENDAMIENTO: '606', // Arrendamiento
    RIF: '621',        // Régimen de Incorporación Fiscal
    SIMPLIFICADO: '626', // Régimen Simplificado de Confianza
    PF_ACTIVIDAD: '612', // Personas Físicas con Actividades Empresariales
    SIN_OBLIGACIONES: '616', // Sin obligaciones fiscales
};

// Validación de régimen fiscal
function isSystemValid(tax_system) {
    return Object.values(taxSystems).includes(tax_system);
}

module.exports = {
    taxSystems,
    isSystemValid
};