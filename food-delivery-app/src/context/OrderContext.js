import React, { createContext, useContext, useReducer } from 'react';
import { generateOrderId } from '../utils/format';

const OrderContext = createContext();

const initialState = {
  activeOrder: null,
  orderHistory: [],
  savedAddresses: [
    { id: 'a1', label: 'Home', address: '123 Market St, San Francisco, CA 94105' },
    { id: 'a2', label: 'Work', address: '456 Mission St, San Francisco, CA 94105' },
  ],
  savedCards: [
    { id: 'card1', brand: 'Visa', last4: '4242', isDefault: true },
    { id: 'card2', brand: 'Mastercard', last4: '8888', isDefault: false },
  ],
};

function orderReducer(state, action) {
  switch (action.type) {
    case 'PLACE_ORDER':
      return {
        ...state,
        activeOrder: action.payload,
      };
    case 'UPDATE_ORDER_STATUS':
      if (!state.activeOrder) return state;
      return {
        ...state,
        activeOrder: { ...state.activeOrder, status: action.payload },
      };
    case 'UPDATE_DRIVER_LOCATION':
      if (!state.activeOrder) return state;
      return {
        ...state,
        activeOrder: { ...state.activeOrder, driverLocation: action.payload },
      };
    case 'COMPLETE_ORDER':
      if (!state.activeOrder) return state;
      const completedOrder = {
        ...state.activeOrder,
        status: 'delivered',
        deliveredAt: new Date().toISOString(),
      };
      return {
        ...state,
        activeOrder: null,
        orderHistory: [completedOrder, ...state.orderHistory],
      };
    case 'RATE_ORDER':
      return {
        ...state,
        orderHistory: state.orderHistory.map((o) =>
          o.id === action.payload.orderId
            ? { ...o, rating: action.payload.rating, review: action.payload.review }
            : o
        ),
      };
    case 'ADD_SAVED_CARD':
      return {
        ...state,
        savedCards: [...state.savedCards, action.payload],
      };
    case 'SET_DEFAULT_CARD':
      return {
        ...state,
        savedCards: state.savedCards.map((c) => ({
          ...c,
          isDefault: c.id === action.payload,
        })),
      };
    default:
      return state;
  }
}

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, initialState);

  const placeOrder = (orderData) => {
    const order = {
      id: generateOrderId(),
      ...orderData,
      status: 'confirmed',
      placedAt: new Date().toISOString(),
      driverLocation: null,
      driver: {
        name: 'Alex M.',
        phone: '+1 (555) 123-4567',
        vehicle: 'Silver Honda Civic',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        rating: 4.9,
      },
    };
    dispatch({ type: 'PLACE_ORDER', payload: order });
    return order;
  };

  const updateOrderStatus = (status) => {
    dispatch({ type: 'UPDATE_ORDER_STATUS', payload: status });
  };

  const updateDriverLocation = (location) => {
    dispatch({ type: 'UPDATE_DRIVER_LOCATION', payload: location });
  };

  const completeOrder = () => {
    dispatch({ type: 'COMPLETE_ORDER' });
  };

  const rateOrder = (orderId, rating, review) => {
    dispatch({ type: 'RATE_ORDER', payload: { orderId, rating, review } });
  };

  const setDefaultCard = (cardId) => {
    dispatch({ type: 'SET_DEFAULT_CARD', payload: cardId });
  };

  const getDefaultCard = () => {
    return state.savedCards.find((c) => c.isDefault) || state.savedCards[0];
  };

  return (
    <OrderContext.Provider
      value={{
        ...state,
        placeOrder,
        updateOrderStatus,
        updateDriverLocation,
        completeOrder,
        rateOrder,
        setDefaultCard,
        getDefaultCard,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}
