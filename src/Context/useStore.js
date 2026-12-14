import { useContext, useMemo } from "react";
import { StoreContext } from "./StoreContext";

// Convenience hook so components can write `const { foods } = useStore()`
export const useStore = () => {
    const ctx = useContext(StoreContext);
    if (!ctx) throw new Error("useStore must be used inside StoreContextProvider");
    return ctx;
};

// Helper used by a few pages: find a dish by id (ids may arrive as strings from the URL)
export const useFood = (id) => {
    const { foods } = useStore();
    return useMemo(() => foods.find((f) => String(f.id) === String(id)), [foods, id]);
};
