import React, { createContext, useCallback, useEffect, useReducer, useState } from "react";
import { api, getToken, setToken } from "../api/client";
import { cartCount, cartReducer, cartSubtotal } from "./cartReducer";
import { useToast } from "./useToast";

export const StoreContext = createContext(null);

const CART_KEY = "fk_cart_v2";
const loadCart = () => {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch {
        return {};
    }
};

const StoreContextProvider = (props) => {
    const showToast = useToast();

    // ---- Menu (from the database) ----
    const [foods, setFoods] = useState([]);
    const [foodsStatus, setFoodsStatus] = useState("loading"); // loading | ready | error

    const loadFoods = useCallback(async () => {
        setFoodsStatus("loading");
        try {
            const data = await api("/foods");
            setFoods(data.foods);
            setFoodsStatus("ready");
        } catch {
            setFoodsStatus("error");
        }
    }, []);

    useEffect(() => { loadFoods(); }, [loadFoods]);

    // ---- Cart (kept in the browser until the order is placed) ----
    const [cartItems, dispatch] = useReducer(cartReducer, undefined, loadCart);

    useEffect(() => {
        try { localStorage.setItem(CART_KEY, JSON.stringify(cartItems)); } catch { /* ignore */ }
    }, [cartItems]);

    // When the menu loads, remove anything from the cart that is no longer sold
    useEffect(() => {
        if (foodsStatus === "ready") dispatch({ type: "prune", validIds: foods.map((f) => f.id) });
    }, [foods, foodsStatus]);

    const addToCart = useCallback((id) => {
        dispatch({ type: "add", id });
    }, []);
    const removeFromCart = useCallback((id) => dispatch({ type: "remove", id }), []);
    const deleteFromCart = useCallback((id) => dispatch({ type: "delete", id }), []);
    const clearCart = useCallback(() => dispatch({ type: "clear" }), []);

    // ---- Account ----
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [showLogin, setShowLogin] = useState(false);

    // On first load, if we have a saved token, ask the server who it belongs to
    useEffect(() => {
        if (!getToken()) {
            setAuthReady(true);
            return;
        }
        api("/auth/me")
            .then((data) => setUser(data.user))
            .catch(() => setToken(null)) // expired or invalid token
            .finally(() => setAuthReady(true));
    }, []);

    const signIn = async ({ mode, name, email, password }) => {
        const path = mode === "Sign Up" ? "/auth/register" : "/auth/login";
        const body = mode === "Sign Up" ? { name, email, password } : { email, password };
        const data = await api(path, { method: "POST", body });
        setToken(data.token);
        setUser(data.user);
        showToast(`Welcome${mode === "Sign Up" ? "" : " back"}, ${data.user.name.split(" ")[0]}!`);
        return data.user;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        setFavorites([]);
        showToast("You've been signed out.");
    };

    // ---- Favourites (saved to the user's account) ----
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        if (!user) return;
        api("/favorites").then((data) => setFavorites(data.foodIds)).catch(() => {});
    }, [user]);

    const toggleFavorite = async (food) => {
        if (!user) {
            showToast("Sign in to save favourites.", "error");
            setShowLogin(true);
            return;
        }
        const isFav = favorites.includes(food.id);
        // Update the screen straight away, then undo it if the server call fails ("optimistic update")
        setFavorites((prev) => (isFav ? prev.filter((id) => id !== food.id) : [...prev, food.id]));
        try {
            await api(`/favorites/${food.id}`, { method: isFav ? "DELETE" : "PUT" });
            showToast(isFav ? `Removed ${food.name} from favourites.` : `Saved ${food.name} to favourites.`);
        } catch (err) {
            setFavorites((prev) => (isFav ? [...prev, food.id] : prev.filter((id) => id !== food.id)));
            showToast(err.message, "error");
        }
    };

    // ---- Orders ----
    const placeOrder = async ({ address, paymentMethod, promoCode }) => {
        const items = Object.entries(cartItems).map(([id, quantity]) => ({ foodId: Number(id), quantity }));
        const data = await api("/orders", { method: "POST", body: { items, address, paymentMethod, promoCode } });
        clearCart();
        return data.order;
    };

    const fetchMyOrders = useCallback(async () => (await api("/orders/mine")).orders, []);

    // ---- Search ----
    const [searchTerm, setSearchTerm] = useState("");

    const contextValue = {
        foods,
        foodsStatus,
        loadFoods,
        cartItems,
        addToCart,
        removeFromCart,
        deleteFromCart,
        clearCart,
        getTotalCartAmount: () => cartSubtotal(cartItems, foods),
        getTotalCartItems: () => cartCount(cartItems),
        searchTerm,
        setSearchTerm,
        user,
        authReady,
        signIn,
        logout,
        showLogin,
        setShowLogin,
        favorites,
        toggleFavorite,
        placeOrder,
        fetchMyOrders,
        showToast,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;
