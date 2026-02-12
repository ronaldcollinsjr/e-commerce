import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!token) {
      setCart({ items: [], total: 0 });
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get(`${API}/cart`);
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity, size, color) => {
    if (!token) {
      throw new Error('Please login to add items to cart');
    }
    await axios.post(`${API}/cart/add`, {
      product_id: productId,
      quantity,
      size,
      color
    });
    await fetchCart();
  };

  const updateCartItem = async (productId, quantity, size, color) => {
    await axios.put(`${API}/cart/update/${productId}?size=${size || ''}&color=${color || ''}`, {
      quantity
    });
    await fetchCart();
  };

  const removeFromCart = async (productId, size, color) => {
    await axios.delete(`${API}/cart/remove/${productId}?size=${size || ''}&color=${color || ''}`);
    await fetchCart();
  };

  const clearCart = async () => {
    await axios.delete(`${API}/cart/clear`);
    await fetchCart();
  };

  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      addToCart,
      updateCartItem,
      removeFromCart,
      clearCart,
      fetchCart,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
