const {db} = require("../config");
const collection = db.collection("carts");

async function getCart(userId) {
    const cartSnapshot = await getCartRef(userId).get();
    
    if (!cartSnapshot.exists) {
        return { userId, items: [], exists: false };
    }
    
    return { userId: cartSnapshot.id, ...cartSnapshot.data(), exists: true };
}
    
async function addItem(userId, productId, quantity) {
    const cartRef = getCartRef(userId);
    const cartSnapshot = await cartRef.get();
    const item = { productId, quantity };

    if (!cartSnapshot.exists) {
        const newCart = {
            user_id: userId,
            items: [item],
            updatedAt: new Date().toISOString()
        };
        await cartRef.set(newCart);
        return newCart;
    }
    const cartData = cartSnapshot.data();
    const existingIndex = cartData.items.findIndex(i => i.productId === productId);

    if (existingIndex !== -1) {
        cartData.items[existingIndex].quantity = quantity; 
    } else {
        cartData.items.push(item);
    }
    
    await cartRef.update({ 
        items: cartData.items,
        updatedAt: new Date().toISOString()
    });
    
    return { userId, ...cartData };

}



async function removeItem(userId, productId) { // Recibir productId    
    const cartRef = getCartRef(userId);
    const cartSnapshot = await cartRef.get();

    if (!cartSnapshot.exists) {
        return false;
    }
    
    const cartData = cartSnapshot.data();
    const initialLength = cartData.items.length;
    
const newItems = cartData.items.filter(i => i.productId !== productId);

    if (newItems.length === initialLength) {
        return false;
    }

    await cartRef.update({
        items: newItems,
        updatedAt: new Date().toISOString()
    });
    
    return true;
}

async function clearCart(userID) {
    await collection.doc(userID).delete();
    return true;
}


module.exports = {
    getCart,
    addItem,
    removeItem,
    clearCart,
};