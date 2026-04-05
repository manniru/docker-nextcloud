import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { RESTAURANTS } from '../data/restaurants';
import { formatCurrency } from '../utils/format';

const DELIVERY_TIME_SLOTS = [
  { id: 'asap', label: 'ASAP', sublabel: '20-35 min' },
  { id: 'scheduled_1', label: '12:00 PM', sublabel: 'Today' },
  { id: 'scheduled_2', label: '12:30 PM', sublabel: 'Today' },
  { id: 'scheduled_3', label: '1:00 PM', sublabel: 'Today' },
];

const SERVICE_FEE = 1.99;
const TAX_RATE = 0.0875;

export default function CheckoutScreen({ navigation }) {
  const {
    items,
    restaurantId,
    restaurantName,
    getItemTotal,
    getSubtotal,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCart();

  const { savedAddresses, savedCards, placeOrder, setDefaultCard, getDefaultCard } = useOrders();

  const [selectedAddress, setSelectedAddress] = useState(savedAddresses[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(DELIVERY_TIME_SLOTS[0]);
  const [selectedCard, setSelectedCard] = useState(getDefaultCard());
  const [isProcessing, setIsProcessing] = useState(false);
  const [tip, setTip] = useState(2);

  const restaurant = RESTAURANTS.find((r) => r.id === restaurantId);
  const subtotal = getSubtotal();
  const deliveryFee = restaurant?.deliveryFee || 0;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + deliveryFee + SERVICE_FEE + tax + tip;

  const tipOptions = [0, 1, 2, 3, 5];

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items before checking out.');
      return;
    }

    if (!selectedAddress) {
      Alert.alert('No Address', 'Please select a delivery address.');
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const order = placeOrder({
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        customizations: item.customizations,
        total: getItemTotal(item),
      })),
      restaurantId,
      restaurantName,
      deliveryAddress: selectedAddress,
      deliveryTimeSlot: selectedTimeSlot,
      paymentMethod: selectedCard,
      subtotal,
      deliveryFee,
      serviceFee: SERVICE_FEE,
      tax,
      tip,
      total,
    });

    clearCart();
    setIsProcessing(false);

    navigation.reset({
      index: 0,
      routes: [
        { name: 'MainTabs' },
        { name: 'OrderTracking', params: { orderId: order.id } },
      ],
    });
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Add items from a restaurant to get started</Text>
        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('MainTabs')}
        >
          <Text style={styles.browseButtonText}>Browse Restaurants</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          {savedAddresses.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              style={[
                styles.addressCard,
                selectedAddress?.id === addr.id && styles.addressCardSelected,
              ]}
              onPress={() => setSelectedAddress(addr)}
            >
              <View
                style={[
                  styles.radioCircle,
                  selectedAddress?.id === addr.id && styles.radioCircleSelected,
                ]}
              >
                {selectedAddress?.id === addr.id && <View style={styles.radioInner} />}
              </View>
              <View style={styles.addressInfo}>
                <Text style={styles.addressLabel}>{addr.label}</Text>
                <Text style={styles.addressText}>{addr.address}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Delivery Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Time</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {DELIVERY_TIME_SLOTS.map((slot) => (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.timeSlot,
                  selectedTimeSlot?.id === slot.id && styles.timeSlotSelected,
                ]}
                onPress={() => setSelectedTimeSlot(slot)}
              >
                <Text
                  style={[
                    styles.timeSlotLabel,
                    selectedTimeSlot?.id === slot.id && styles.timeSlotLabelSelected,
                  ]}
                >
                  {slot.label}
                </Text>
                <Text
                  style={[
                    styles.timeSlotSub,
                    selectedTimeSlot?.id === slot.id && styles.timeSlotSubSelected,
                  ]}
                >
                  {slot.sublabel}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Cart Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Order from {restaurantName}</Text>
          {items.map((item) => (
            <View key={item.cartItemId} style={styles.cartItem}>
              <View style={styles.cartItemInfo}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                {item.customizations && item.customizations.length > 0 && (
                  <Text style={styles.cartItemCustom}>
                    {item.customizations.map((c) => c.name).join(', ')}
                  </Text>
                )}
                <Text style={styles.cartItemPrice}>{formatCurrency(getItemTotal(item))}</Text>
              </View>
              <View style={styles.cartItemActions}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Tip */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Driver Tip</Text>
          <View style={styles.tipRow}>
            {tipOptions.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[styles.tipButton, tip === amount && styles.tipButtonSelected]}
                onPress={() => setTip(amount)}
              >
                <Text
                  style={[styles.tipButtonText, tip === amount && styles.tipButtonTextSelected]}
                >
                  {amount === 0 ? 'None' : formatCurrency(amount)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {savedCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.paymentCard,
                selectedCard?.id === card.id && styles.paymentCardSelected,
              ]}
              onPress={() => {
                setSelectedCard(card);
                setDefaultCard(card.id);
              }}
            >
              <View
                style={[
                  styles.radioCircle,
                  selectedCard?.id === card.id && styles.radioCircleSelected,
                ]}
              >
                {selectedCard?.id === card.id && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.cardBrand}>{card.brand}</Text>
              <Text style={styles.cardNumber}>•••• {card.last4}</Text>
              {card.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>Default</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery fee</Text>
            <Text style={styles.summaryValue}>{formatCurrency(deliveryFee)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Service fee</Text>
            <Text style={styles.summaryValue}>{formatCurrency(SERVICE_FEE)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>{formatCurrency(tax)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Driver tip</Text>
            <Text style={styles.summaryValue}>{formatCurrency(tip)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.placeOrderButton, isProcessing && styles.placeOrderButtonDisabled]}
          onPress={handlePlaceOrder}
          disabled={isProcessing}
          activeOpacity={0.9}
        >
          <Text style={styles.placeOrderText}>
            {isProcessing ? 'Processing...' : `Place Order — ${formatCurrency(total)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 14,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    marginBottom: 8,
  },
  addressCardSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF8F4',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#DDD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioCircleSelected: {
    borderColor: '#FF6B35',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B35',
  },
  addressInfo: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  addressText: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  timeSlot: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    marginRight: 10,
    alignItems: 'center',
    minWidth: 90,
  },
  timeSlotSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B35',
  },
  timeSlotLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  timeSlotLabelSelected: {
    color: '#FFF',
  },
  timeSlotSub: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  timeSlotSubSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  cartItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  cartItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  cartItemCustom: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  cartItemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF6B35',
    marginTop: 4,
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginHorizontal: 12,
  },
  tipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tipButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    alignItems: 'center',
  },
  tipButtonSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B35',
  },
  tipButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tipButtonTextSelected: {
    color: '#FFF',
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    marginBottom: 8,
  },
  paymentCardSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF8F4',
  },
  cardBrand: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginRight: 8,
  },
  cardNumber: {
    fontSize: 15,
    color: '#888',
    flex: 1,
  },
  defaultBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#888',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 8,
    paddingTop: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FF6B35',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 34,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  placeOrderButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
  },
  placeOrderButtonDisabled: {
    opacity: 0.7,
  },
  placeOrderText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  emptyIcon: {
    fontSize: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
  },
  browseButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 28,
    marginTop: 24,
  },
  browseButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
