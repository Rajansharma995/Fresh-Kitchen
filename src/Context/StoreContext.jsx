import React, { createContext, useEffect, useState } from "react";
import { food_list } from "../assets/Food/food.assets";

export const StoreContext = createContext(null);

export const DELIVERY_FEE = 2;

// Small helpers so a blocked or corrupted localStorage never crashes the app
const load = (key, fallback) => {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
};
const save = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* storage unavailable: keep working in memory */
    }
};

const StoreContextProvider = (props) => {
    // cartItems looks like { "<food _id>": quantity }
    const [cartItems, setCartItems] = useState(() => load("fk_cart", {}));
    const [user, setUser] = useState(() => load("fk_user", null));
    const [orders, setOrders] = useState(() => load("fk_orders", []));
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => save("fk_cart", cartItems), [cartItems]);
    useEffect(() => save("fk_user", user), [user]);
    useEffect(() => save("fk_orders", orders), [orders]);

    const addToCart = (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
    };

    const removeFromCart = (itemId) => {
        setCartItems((prev) => {
            const updated = { ...prev };
            if (updated[itemId] > 1) updated[itemId] -= 1;
            else delete updated[itemId];
            return updated;
        });
    };

    const deleteFromCart = (itemId) => {
        setCartItems((prev) => {
            const updated = { ...prev };
            delete updated[itemId];
            return updated;
        });
    };

    const clearCart = () => setCartItems({});

    const getTotalCartAmount = () =>
        Object.entries(cartItems).reduce((total, [id, qty]) => {
            const item = food_list.find((food) => food._id === id);
            return item ? total + item.price * qty : total;
        }, 0);

    const getTotalCartItems = () =>
        Object.values(cartItems).reduce((count, qty) => count + qty, 0);

    const placeOrder = (address, discount = 0) => {
        const items = Object.entries(cartItems)
            .map(([id, qty]) => {
                const item = food_list.find((food) => food._id === id);
                return item ? { _id: id, name: item.name, price: item.price, quantity: qty } : null;
            })
            .filter(Boolean);
        const subtotal = getTotalCartAmount();
        const order = {
            id: `FK${Date.now().toString().slice(-8)}`,
            date: new Date().toISOString(),
            items,
            address,
            subtotal,
            discount,
            deliveryFee: DELIVERY_FEE,
            amount: subtotal - discount + DELIVERY_FEE,
            status: "Food Processing",
        };
        setOrders((prev) => [order, ...prev]);
        clearCart();
        return order;
    };

    const contextValue = {
        food_list,
        cartItems,
        addToCart,
        removeFromCart,
        deleteFromCart,
        clearCart,
        getTotalCartAmount,
        getTotalCartItems,
        searchTerm,
        setSearchTerm,
        user,
        setUser,
        orders,
        placeOrder,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;
