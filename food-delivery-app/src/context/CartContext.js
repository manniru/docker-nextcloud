import React, { createContext, useContext, useReducer } from 'react';

const CartContext = createContext();

const initialState = {
  items: [],
  restaurantId: null,
  restaurantName: null,
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item, restaurant, customizations, quantity } = action.payload;
      if (state.restaurantId && state.restaurantId !== restaurant.id) {
        return {
          items: [{ ...item, customizations, quantity, cartItemId: Date.now().toString() }],
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
        };
      }
      return {
        ...state,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        items: [
          ...state.items,
          { ...item, customizations, quantity, cartItemId: Date.now().toString() },
        ],
      };
    }
    case 'REMOVE_ITEM':
      const filtered = state.items.filter((i) => i.cartItemId !== action.payload);
      return {
        ...state,
        items: filtered,
        restaurantId: filtered.length === 0 ? null : state.restaurantId,
        restaurantName: filtered.length === 0 ? null : state.restaurantName,
      };
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map((i) =>
          i.cartItemId === action.payload.cartItemId
            ? { ...i, quantity: action.payload.quantity }
            : i
        ),
      };
    case 'CLEAR_CART':
      return initialState;
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = (item, restaurant, customizations = [], quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { item, restaurant, customizations, quantity } });
  };

  const removeItem = (cartItemId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: cartItemId });
  };

  const updateQuantity = (cartItemId, quantity) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    dispatch({ type: 'UPDATE_QUANTITY', payload: { cartItemId, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getItemTotal = (item) => {
    const customizationTotal = (item.customizations || []).reduce(
      (sum, c) => sum + (c.priceAdd || 0),
      0
    );
    return (item.price + customizationTotal) * item.quantity;
  };

  const getSubtotal = () => {
    return state.items.reduce((sum, item) => sum + getItemTotal(item), 0);
  };

  const getItemCount = () => {
    return state.items.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getItemTotal,
        getSubtotal,
        getItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
