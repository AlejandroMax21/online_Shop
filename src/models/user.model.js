const { randomUUID } = require("node:crypto");
const { db } = require("../config");
const collection = db.collection("users");


async function findAll() {
  const snapshot = await collection.get();
  return snapshot.docs.map(doc => ({ userID: doc.id, ...doc.data() }));
}

async function findById(id) {
  const docSnapshot = await collection.doc(id).get();
  return docSnapshot;
}

async function findByEmail(email) {
  const snapshot = await collection.where('email', '==', email).limit(1).get();

  if (snapshot.empty) {
    return null;
  }
  return snapshot.docs[0];
}

async function addUser(data) {
  const existingUser = await findByEmail(data.email);
  if (existingUser) {
    return null;
  }

  const newUser = {
    legal_name: data.legal_name || "Nuevo Usuario", 
    email: data.email || "temp.email@example.com",
    password: data.password || "12345",
    tax_id: data.tax_id || "XAXX010101000",
    tax_system: data.tax_system || "601",
    customer_id: data.customer_id || "none",
    rol: data.rol || "user",
    address: {
      street: data.address?.street || "",
      exterior: data.address?.exterior || "",
      interior: data.address?.interior || "",
      neighborhood: data.address?.neighborhood || "",
      city: data.address?.city || "",
      state: data.address?.state || "",
      country: data.address?.country || "",
      zip: data.address?.zip || ""
    },
  };

  const docRef = await collection.add(newUser);
  
  return { userID: docRef.id, ...newUser };
}

async function updateUser(id, data) {
  const updateData = {};
  if (data.legal_name !== undefined) updateData.legal_name = data.legal_name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.password !== undefined) updateData.password = data.password;
  if (data.tax_id !== undefined) updateData.tax_id = data.tax_id;
  if (data.tax_system !== undefined) updateData.tax_system = data.tax_system;
  if (data.customer_id !== undefined) updateData.customer_id = data.customer_id;
  if (data.rol !== undefined) updateData.rol = data.rol;
  if (data.addres !== undefined) updateData.addres = data.addres;

  if (Object.keys(updateData).length === 0) return await findById(id);

  await collection.doc(id).update(updateData);

  const updatedDoc = await collection.doc(id).get();
  if (!updatedDoc.exists) return null;
  return { userID: updatedDoc.id, ...updatedDoc.data() };
}

async function deleteUser(id) {
  try {
    await collection.doc(id).delete();
    return true;

  } catch (error) {
    return false;
  }
}

module.exports = {
  findAll,
  findById,
  findByEmail,
  addUser,
  updateUser,
  deleteUser,
};
