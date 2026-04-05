import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Linking,
  Platform,
  Image,
} from 'react-native';
import { useOrders } from '../context/OrderContext';
import { formatCurrency } from '../utils/format';

const ORDER_STATUSES = [
  { key: 'confirmed', label: 'Order Confirmed', icon: '✓', description: 'Restaurant received your order' },
  { key: 'preparing', label: 'Preparing', icon: '👨‍🍳', description: 'Your food is being prepared' },
  { key: 'picked_up', label: 'Picked Up', icon: '📦', description: 'Driver has your order' },
  { key: 'on_the_way', label: 'On the Way', icon: '🚗', description: 'Driver is heading to you' },
  { key: 'delivered', label: 'Delivered', icon: '🎉', description: 'Enjoy your meal!' },
];

const SIMULATED_DRIVER_ROUTE = [
  { latitude: 37.7849, longitude: -122.4094 },
  { latitude: 37.7845, longitude: -122.4090 },
  { latitude: 37.7840, longitude: -122.4085 },
  { latitude: 37.7835, longitude: -122.4080 },
  { latitude: 37.7830, longitude: -122.4075 },
  { latitude: 37.7825, longitude: -122.4070 },
  { latitude: 37.7820, longitude: -122.4065 },
  { latitude: 37.7815, longitude: -122.4060 },
  { latitude: 37.7810, longitude: -122.4055 },
  { latitude: 37.7805, longitude: -122.4050 },
];

export default function OrderTrackingScreen({ route, navigation }) {
  const { activeOrder, updateOrderStatus, updateDriverLocation, completeOrder } = useOrders();
  const [estimatedMinutes, setEstimatedMinutes] = useState(25);
  const [driverRouteIndex, setDriverRouteIndex] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const currentStatusIndex = ORDER_STATUSES.findIndex(
    (s) => s.key === activeOrder?.status
  );

  // Smooth pulse animation for active status
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  // Animate progress bar
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: currentStatusIndex / (ORDER_STATUSES.length - 1),
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [currentStatusIndex, progressAnim]);

  // Simulate order status progression
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'delivered') return;

    const statusProgression = ['confirmed', 'preparing', 'picked_up', 'on_the_way', 'delivered'];
    const currentIdx = statusProgression.indexOf(activeOrder.status);

    if (currentIdx < statusProgression.length - 1) {
      const delays = [5000, 8000, 4000, 10000]; // Time between each status
      const timer = setTimeout(() => {
        const nextStatus = statusProgression[currentIdx + 1];
        if (nextStatus === 'delivered') {
          completeOrder();
        } else {
          updateOrderStatus(nextStatus);
        }
      }, delays[currentIdx]);

      return () => clearTimeout(timer);
    }
  }, [activeOrder?.status, activeOrder, updateOrderStatus, completeOrder]);

  // Simulate smooth driver movement
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'delivered') return;
    if (activeOrder.status !== 'on_the_way' && activeOrder.status !== 'picked_up') return;

    const moveInterval = setInterval(() => {
      setDriverRouteIndex((prev) => {
        const next = Math.min(prev + 1, SIMULATED_DRIVER_ROUTE.length - 1);
        const currentPos = SIMULATED_DRIVER_ROUTE[prev];
        const nextPos = SIMULATED_DRIVER_ROUTE[next];

        // Interpolate for smooth movement
        const interpolated = {
          latitude: currentPos.latitude + (nextPos.latitude - currentPos.latitude) * 0.5,
          longitude: currentPos.longitude + (nextPos.longitude - currentPos.longitude) * 0.5,
        };

        updateDriverLocation(interpolated);
        return next;
      });
    }, 2000);

    return () => clearInterval(moveInterval);
  }, [activeOrder?.status, activeOrder, updateDriverLocation]);

  // Countdown timer for ETA
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'delivered') return;

    const countdown = setInterval(() => {
      setEstimatedMinutes((prev) => Math.max(0, prev - 1));
    }, 60000);

    return () => clearInterval(countdown);
  }, [activeOrder]);

  const handleCallDriver = useCallback(() => {
    if (activeOrder?.driver?.phone) {
      Linking.openURL(`tel:${activeOrder.driver.phone}`);
    }
  }, [activeOrder?.driver?.phone]);

  if (!activeOrder) {
    return (
      <View style={styles.noOrderContainer}>
        <Text style={styles.noOrderIcon}>📋</Text>
        <Text style={styles.noOrderTitle}>No Active Order</Text>
        <Text style={styles.noOrderSubtitle}>Place an order to see tracking here</Text>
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
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <View style={styles.backButton} />
      </View>

      {/* Map Placeholder with Driver Position */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapIcon}>🗺️</Text>
          <Text style={styles.mapText}>Live Map View</Text>
          {activeOrder.driverLocation && (
            <View style={styles.driverIndicator}>
              <Animated.View style={[styles.driverPulse, { transform: [{ scale: pulseAnim }] }]}>
                <Text style={styles.driverEmoji}>🚗</Text>
              </Animated.View>
              <Text style={styles.driverLocationText}>
                Driver: {activeOrder.driverLocation.latitude.toFixed(4)},{' '}
                {activeOrder.driverLocation.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.etaBanner}>
          <Text style={styles.etaLabel}>Estimated Arrival</Text>
          <Text style={styles.etaTime}>
            {activeOrder.status === 'delivered' ? 'Delivered!' : `${estimatedMinutes} min`}
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      {/* Status Steps */}
      <View style={styles.statusContainer}>
        {ORDER_STATUSES.map((status, index) => {
          const isActive = index === currentStatusIndex;
          const isCompleted = index < currentStatusIndex;
          const isPending = index > currentStatusIndex;

          return (
            <View key={status.key} style={styles.statusStep}>
              <View
                style={[
                  styles.statusIcon,
                  isCompleted && styles.statusIconCompleted,
                  isActive && styles.statusIconActive,
                ]}
              >
                {isActive ? (
                  <Animated.Text
                    style={[styles.statusIconText, { transform: [{ scale: pulseAnim }] }]}
                  >
                    {status.icon}
                  </Animated.Text>
                ) : (
                  <Text
                    style={[styles.statusIconText, isPending && styles.statusIconTextPending]}
                  >
                    {isCompleted ? '✓' : status.icon}
                  </Text>
                )}
              </View>
              <View style={styles.statusInfo}>
                <Text
                  style={[
                    styles.statusLabel,
                    isPending && styles.statusLabelPending,
                    isActive && styles.statusLabelActive,
                  ]}
                >
                  {status.label}
                </Text>
                {(isActive || isCompleted) && (
                  <Text style={styles.statusDescription}>{status.description}</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* Driver Info */}
      {activeOrder.driver &&
        (activeOrder.status === 'picked_up' || activeOrder.status === 'on_the_way') && (
          <View style={styles.driverCard}>
            <Image source={{ uri: activeOrder.driver.photo }} style={styles.driverPhoto} />
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{activeOrder.driver.name}</Text>
              <Text style={styles.driverVehicle}>{activeOrder.driver.vehicle}</Text>
              <Text style={styles.driverRating}>★ {activeOrder.driver.rating}</Text>
            </View>
            <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
              <Text style={styles.callButtonText}>📞 Call</Text>
            </TouchableOpacity>
          </View>
        )}

      {/* Order Details */}
      <View style={styles.orderDetails}>
        <Text style={styles.orderDetailsTitle}>
          Order #{activeOrder.id}
        </Text>
        <Text style={styles.orderRestaurant}>{activeOrder.restaurantName}</Text>
        <Text style={styles.orderTotal}>
          {activeOrder.items.length} items · {formatCurrency(activeOrder.total)}
        </Text>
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
  mapContainer: {
    height: 200,
    backgroundColor: '#E8F5E9',
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#DCE8DC',
  },
  mapIcon: {
    fontSize: 40,
  },
  mapText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  driverIndicator: {
    marginTop: 8,
    alignItems: 'center',
  },
  driverPulse: {
    padding: 4,
  },
  driverEmoji: {
    fontSize: 28,
  },
  driverLocationText: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  etaBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  etaLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  etaTime: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#E8E8E8',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 2,
  },
  statusContainer: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  statusStep: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  statusIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  statusIconCompleted: {
    backgroundColor: '#E8F5E9',
  },
  statusIconActive: {
    backgroundColor: '#FFF3E0',
  },
  statusIconText: {
    fontSize: 16,
  },
  statusIconTextPending: {
    opacity: 0.4,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  statusLabelPending: {
    color: '#BBB',
  },
  statusLabelActive: {
    color: '#FF6B35',
    fontWeight: '700',
  },
  statusDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginTop: 8,
    padding: 16,
    marginHorizontal: 0,
  },
  driverPhoto: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEE',
  },
  driverInfo: {
    flex: 1,
    marginLeft: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  driverVehicle: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  driverRating: {
    fontSize: 13,
    color: '#FF9800',
    marginTop: 2,
    fontWeight: '600',
  },
  callButton: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2E7D32',
  },
  orderDetails: {
    backgroundColor: '#FFF',
    marginTop: 8,
    padding: 16,
  },
  orderDetailsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
  },
  orderRestaurant: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginTop: 4,
  },
  orderTotal: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  noOrderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  noOrderIcon: {
    fontSize: 64,
  },
  noOrderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
  },
  noOrderSubtitle: {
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
});
