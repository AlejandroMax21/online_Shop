const User = require("../models/user.model");
const { db } = require("../config");
const FacturapiService = require("../services/invoiceService");
const { taxSystems } = require("../utils/constants");

// Colección de usuarios
const collection = db.collection("users");

async function findAll(req, res) {
  try {
    const snapshot = await collection.get();
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los usuarios", error: error.message });
  }
}

async function findById(req, res) {
  try {
    const doc = await collection.doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    // Extraer solo los datos relevantes del documento
    const userData = doc.data();
    const formattedUser = {
      id: doc.id,
      legal_name: userData.legal_name,
      email: userData.email,
      password: userData.password,
      tax_id: userData.tax_id,
      tax_system: userData.tax_system,
      customer_id: userData.customer_id,
      rol: userData.rol,
      address: userData.address
    };

    res.status(200).json(formattedUser);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el usuario", error: error.message });
  }
}
async function addUser(req, res) {
  try {
    // Validación básica de campos requeridos
    if (!req.body.email || !req.body.password || !req.body.legal_name || !req.body.tax_id || !req.body.address) {
      return res.status(400).json({ message: "Faltan datos fiscales o personales obligatorios" });
    }

    let customer;
    try {
      customer = await FacturapiService.createCustomer({
        legal_name: req.body.legal_name,
        email: req.body.email,
        tax_id: req.body.tax_id,
        tax_system: req.body.tax_system || taxSystems.GENERAL_PM,
        address: req.body.address
      });
      console.log('Customer creado en FacturAPI:', customer);
    } catch (factError) {
      console.error('Error al crear customer en FacturAPI:', factError);
      return res.status(500).json({
        message: "Error al crear el cliente en FacturAPI",
        error: factError.message
      });
    }

    const userData = {
      ...req.body,
      customer_id: customer.id,
    };

    const newUser = await User.addUser(userData);
    if (!newUser) {
      try {
        await FacturapiService.deleteCustomer(customer.id);
      } catch (deleteError) {
        console.error('Error al eliminar customer después de fallo:', deleteError);
      }
      return res.status(409).json({ message: "El usuario ya existe (email duplicado)" });    }

    res.status(201).json({
      id: newUser.userID,
      ...newUser,
      customer_id: customer.id
    });

  } catch (error) {
    console.error('Error en addUser:', error);
    res.status(500).json({ message: "Error al agregar el usuario", error: error.message });
  }
}

async function updateUser(req, res) {
  try {
    const userDoc = await collection.doc(req.params.id).get();
    if (!userDoc.exists) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const userData = userDoc.data();
    const updateData = { ...req.body };

    // Verificar si hay cambios en los datos fiscales
    const fiscalDataChanged = req.body.legal_name || req.body.tax_id || req.body.tax_system || req.body.email || req.body.address;

    if (fiscalDataChanged) {
      // Si ya tiene customer_id, actualizar en FacturAPI
      if (userData.customer_id && userData.customer_id !== 'none') {
        try {
          console.log('Actualizando customer en FacturAPI:', userData.customer_id);
          await FacturapiService.updateCustomer(userData.customer_id, {
            legal_name: updateData.legal_name || userData.legal_name,
            tax_id: updateData.tax_id || userData.tax_id,
            tax_system: updateData.tax_system || '601',
            email: updateData.email || userData.email,
            address: updateData.address || userData.address
          });
        } catch (facturaError) {
          console.error('Error actualizando datos fiscales en FacturAPI:', facturaError);
          return res.status(500).json({
            message: "Error al actualizar datos en FacturAPI",
            error: facturaError.message
          });
        }
      } else {
        try {
          console.log('Creando nuevo customer en FacturAPI');
          const customer = await FacturapiService.createCustomer({
            legal_name: updateData.legal_name || userData.legal_name,
            tax_id: updateData.tax_id || userData.tax_id,
            tax_system: updateData.tax_system || '601',
            email: updateData.email || userData.email,
            address: updateData.address || userData.address
          });
          updateData.customer_id = customer.id;
          console.log('Nuevo customer creado:', customer.id);
        } catch (facturaError) {
          console.error('Error creando cliente en FacturAPI:', facturaError);
          return res.status(500).json({
            message: "Error al crear cliente en FacturAPI",
            error: facturaError.message
          });
        }
      }
    }

    // Actualizar usuario en la base de datos
    await collection.doc(req.params.id).update(updateData);

    // Obtener y devolver datos actualizados
    const updatedUser = await collection.doc(req.params.id).get();
    return res.status(200).json({
      id: updatedUser.id,
      ...updatedUser.data()
    });

  } catch (error) {
    console.error('Error en updateUser:', error);
    res.status(500).json({ message: "Error al actualizar el usuario", error: error.message });
  }
}

async function deleteUser(req, res) {
  try {
    const alreadyUser = await User.findById(req.params.id);
    if (!alreadyUser.exists) return res.status(404).json({ message: "Usuario no encontrado" });
    const deleted = await User.deleteUser(req.params.id);
    return deleted ? res.status(204).send() : res.status(404).json({ message: "Usuario no encontrada" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el usuario", error: error.message });
  }
  // const deleted = User.deleteUser(req.params.id);
  // return deleted ? res.status(204).send() : res.status(404).json({ message: "Usuario no encontrada" });
}

module.exports = {
  findAll,
  findById,
  addUser,
  updateUser,
  deleteUser,
};
