const admin = require("firebase-admin");
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../keys/Credenciales_carrito.json'));

// Inicializar Firebase solo si no está ya inicializado
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

// Inicializar Firestore
const db = admin.firestore();

module.exports = { admin, db };