import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { useOrders } from '../context/OrderContext';
import { useCart } from '../context/CartContext';
import { RESTAURANTS } from '../data/restaurants';
import { formatCurrency, formatOrderDate } from '../utils/format';

function RatingModal({ visible, onClose, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [selectedReview, setSelectedReview] = useState('');

  const quickReviews = [
    'Great food!',
    'Fast delivery',
    'Good value',
    'Tasty and fresh',
    'Will order again',
  ];

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating.');
      return;
    }
    onSubmit(rating, selectedReview);
    setRating(0);
    setSelectedReview('');
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.ratingModal}>
        <View style={styles.ratingHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.ratingClose}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.ratingTitle}>Rate Your Order</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)} style={styles.starButton}>
              <Text style={[styles.star, star <= rating && styles.starFilled]}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.ratingLabel}>
          {rating === 0
            ? 'Tap to rate'
            : rating <= 2
              ? 'We can do better'
              : rating <= 3
                ? 'It was okay'
                : rating <= 4
                  ? 'Great experience!'
                  : 'Outstanding!'}
        </Text>

        <View style={styles.quickReviewContainer}>
          {quickReviews.map((review) => (
            <TouchableOpacity
              key={review}
              style={[
                styles.quickReview,
                selectedReview === review && styles.quickReviewSelected,
              ]}
              onPress={() => setSelectedReview(selectedReview === review ? '' : review)}
            >
              <Text
                style={[
                  styles.quickReviewText,
                  selectedReview === review && styles.quickReviewTextSelected,
                ]}
              >
                {review}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.submitRatingButton} onPress={handleSubmit}>
          <Text style={styles.submitRatingText}>Submit Rating</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export default function OrderHistoryScreen({ navigation }) {
  const { orderHistory, rateOrder, activeOrder } = useOrders();
  const { addItem } = useCart();
  const [ratingOrderId, setRatingOrderId] = useState(null);

  const handleReorder = (order) => {
    const restaurant = RESTAURANTS.find((r) => r.id === order.restaurantId);
    if (!restaurant) {
      Alert.alert('Restaurant Unavailable', 'This restaurant is no longer available.');
      return;
    }

    Alert.alert(
      'Reorder',
      `Add ${order.items.length} items from ${order.restaurantName} to cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reorder',
          onPress: () => {
            order.items.forEach((item) => {
              addItem(
                { id: item.id, name: item.name, price: item.price },
                restaurant,
                item.customizations || [],
                item.quantity
              );
            });
            navigation.navigate('Checkout');
          },
        },
      ]
    );
  };

  const handleRatingSubmit = (rating, review) => {
    rateOrder(ratingOrderId, rating, review);
    setRatingOrderId(null);
  };

  const renderOrderCard = ({ item: order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderRestaurant}>{order.restaurantName}</Text>
          <Text style={styles.orderDate}>{formatOrderDate(order.placedAt)}</Text>
        </View>
        <View style={styles.orderStatusBadge}>
          <Text style={styles.orderStatusText}>
            {order.status === 'delivered' ? 'Delivered' : order.status}
          </Text>
        </View>
      </View>

      <View style={styles.orderItems}>
        {order.items.map((item, idx) => (
          <View key={idx} style={styles.orderItemRow}>
            <Text style={styles.orderItemQty}>{item.quantity}x</Text>
            <Text style={styles.orderItemName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.orderItemPrice}>{formatCurrency(item.total)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <View>
          <Text style={styles.orderTotal}>Total: {formatCurrency(order.total)}</Text>
          <Text style={styles.orderId}>#{order.id}</Text>
        </View>
        <View style={styles.orderActions}>
          {!order.rating && (
            <TouchableOpacity
              style={styles.rateButton}
              onPress={() => setRatingOrderId(order.id)}
            >
              <Text style={styles.rateButtonText}>Rate</Text>
            </TouchableOpacity>
          )}
          {order.rating && (
            <View style={styles.ratingDisplay}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Text
                  key={star}
                  style={[styles.miniStar, star <= order.rating && styles.miniStarFilled]}
                >
                  ★
                </Text>
              ))}
            </View>
          )}
          <TouchableOpacity
            style={styles.reorderButton}
            onPress={() => handleReorder(order)}
          >
            <Text style={styles.reorderButtonText}>Reorder</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Receipt Section */}
      <TouchableOpacity
        style={styles.receiptButton}
        onPress={() =>
          Alert.alert(
            'Receipt',
            `Order #${order.id}\n${order.restaurantName}\n${formatOrderDate(order.placedAt)}\n\n${order.items.map((i) => `${i.quantity}x ${i.name} — ${formatCurrency(i.total)}`).join('\n')}\n\nSubtotal: ${formatCurrency(order.subtotal)}\nDelivery: ${formatCurrency(order.deliveryFee)}\nService Fee: ${formatCurrency(order.serviceFee)}\nTax: ${formatCurrency(order.tax)}\nTip: ${formatCurrency(order.tip)}\n\nTotal: ${formatCurrency(order.total)}`,
            [{ text: 'Close' }]
          )
        }
      >
        <Text style={styles.receiptButtonText}>View Receipt</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order History</Text>
      </View>

      {activeOrder && (
        <TouchableOpacity
          style={styles.activeOrderBanner}
          onPress={() => navigation.navigate('OrderTracking', { orderId: activeOrder.id })}
        >
          <View style={styles.activeOrderDot} />
          <Text style={styles.activeOrderText}>
            Active order from {activeOrder.restaurantName}
          </Text>
          <Text style={styles.activeOrderArrow}>→</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={orderHistory}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptySubtitle}>
              Your completed orders will appear here
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation.navigate('Discover')}
            >
              <Text style={styles.browseButtonText}>Browse Restaurants</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <RatingModal
        visible={ratingOrderId !== null}
        onClose={() => setRatingOrderId(null)}
        onSubmit={handleRatingSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFF',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  activeOrderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  activeOrderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
    marginRight: 10,
  },
  activeOrderText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
  },
  activeOrderArrow: {
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderRestaurant: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  orderDate: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  orderStatusBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2E7D32',
  },
  orderItems: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  orderItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  orderItemQty: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF6B35',
    width: 30,
  },
  orderItemName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  orderItemPrice: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  orderId: {
    fontSize: 12,
    color: '#CCC',
    marginTop: 2,
  },
  orderActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rateButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFF3E0',
    marginRight: 8,
  },
  rateButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E65100',
  },
  ratingDisplay: {
    flexDirection: 'row',
    marginRight: 8,
  },
  miniStar: {
    fontSize: 14,
    color: '#DDD',
  },
  miniStarFilled: {
    color: '#FF9800',
  },
  reorderButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FF6B35',
  },
  reorderButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFF',
  },
  receiptButton: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
    alignItems: 'center',
  },
  receiptButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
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
  // Rating Modal
  ratingModal: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: 16,
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  ratingClose: {
    fontSize: 20,
    color: '#999',
    width: 36,
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  starButton: {
    padding: 8,
  },
  star: {
    fontSize: 40,
    color: '#DDD',
  },
  starFilled: {
    color: '#FF9800',
  },
  ratingLabel: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  quickReviewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  quickReview: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
  },
  quickReviewSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF8F4',
  },
  quickReviewText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  quickReviewTextSelected: {
    color: '#FF6B35',
  },
  submitRatingButton: {
    backgroundColor: '#FF6B35',
    marginHorizontal: 20,
    marginTop: 32,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitRatingText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
