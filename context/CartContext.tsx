import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Alert } from 'react-native';

export interface CartItem {
    courseId: string;
    courseType: string;
    price: number;
    instanceId: string;
    date: string;
    teacher: string;
    dayOfWeek: string;
    time: string; 
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (instanceId: string) => void; 
    clearCart: () => void;
    itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cart, setCart] = useState<CartItem[]>([]);

    const addToCart = (itemToAdd: CartItem) => {
        const existingItem = cart.find(item => item.instanceId === itemToAdd.instanceId);
        if (existingItem) {
            Alert.alert("Already in Cart", "You have already added this class to your cart.");
            return;
        }
        setCart(prevCart => [...prevCart, itemToAdd]);
        Alert.alert("Success", `${itemToAdd.courseType} on ${itemToAdd.date} has been added to your cart.`);
    };

    const removeFromCart = (instanceIdToRemove: string) => {
        setCart(prevCart => 
            prevCart.filter(item => item.instanceId !== instanceIdToRemove)
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    const itemCount = cart.length;

    return (

        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, itemCount }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};