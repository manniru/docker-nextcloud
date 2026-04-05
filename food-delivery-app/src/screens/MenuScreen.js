import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  Animated,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { ALLERGENS } from '../data/restaurants';
import { formatCurrency } from '../utils/format';
import ItemCustomizationModal from '../components/ItemCustomizationModal';

export default function MenuScreen({ route, navigation }) {
  const { restaurant } = route.params;
  const { getItemCount, getSubtotal, restaurantId } = useCart();
  const [selectedCategory, setSelectedCategory] = useState(restaurant.categories[0]?.id);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showCustomization, setShowCustomization] = useState(false);
  const categoryListRef = useRef(null);

  const currentCategory = restaurant.categories.find((c) => c.id === selectedCategory);
  const cartCount = getItemCount();

  const handleItemPress = (item) => {
    if (!restaurant.isOpen) {
      Alert.alert('Restaurant Closed', 'This restaurant is currently not accepting orders.');
      return;
    }
    if (item.customizations && item.customizations.length > 0) {
      setSelectedItem(item);
      setShowCustomization(true);
    } else {
      setSelectedItem(item);
      setShowCustomization(true);
    }
  };

  const renderCategoryTab = (category) => (
    <TouchableOpacity
      key={category.id}
      style={[styles.categoryTab, selectedCategory === category.id && styles.categoryTabActive]}
      onPress={() => setSelectedCategory(category.id)}
    >
      <Text
        style={[
          styles.categoryTabText,
          selectedCategory === category.id && styles.categoryTabTextActive,
        ]}
      >
        {category.name}
      </Text>
      <Text style={styles.categoryCount}>{category.items.length}</Text>
    </TouchableOpacity>
  );

  const renderMenuItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.menuItem, !restaurant.isOpen && styles.menuItemDisabled]}
      onPress={() => handleItemPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemContent}>
        <View style={styles.menuItemInfo}>
          <Text style={styles.menuItemName}>{item.name}</Text>
          <Text style={styles.menuItemDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.menuItemMeta}>
            <Text style={styles.menuItemPrice}>{formatCurrency(item.price)}</Text>
            <Text style={styles.prepTimeText}>⏱ {item.prepTime} min</Text>
          </View>
          {item.allergens && item.allergens.length > 0 && (
            <View style={styles.allergenRow}>
              {item.allergens.map((a) => (
                <View key={a} style={styles.allergenBadge}>
                  <Text style={styles.allergenText}>{ALLERGENS[a] || a}</Text>
                </View>
              ))}
            </View>
          )}
          {item.customizations && item.customizations.length > 0 && (
            <Text style={styles.customizableText}>Customizable</Text>
          )}
        </View>
        {item.image && (
          <Image source={{ uri: item.image }} style={styles.menuItemImage} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Image source={{ uri: restaurant.image }} style={styles.headerImage} />
        <View style={styles.headerOverlay} />
        <View style={styles.headerContent}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <View style={styles.headerMeta}>
            <Text style={styles.headerMetaText}>★ {restaurant.rating}</Text>
            <Text style={styles.headerDot}>·</Text>
            <Text style={styles.headerMetaText}>{restaurant.cuisine}</Text>
            <Text style={styles.headerDot}>·</Text>
            <Text style={styles.headerMetaText}>
              {restaurant.deliveryTime.min}-{restaurant.deliveryTime.max} min
            </Text>
          </View>
          {!restaurant.isOpen && (
            <View style={styles.closedBanner}>
              <Text style={styles.closedBannerText}>Currently Closed</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} ref={categoryListRef}>
          {restaurant.categories.map(renderCategoryTab)}
        </ScrollView>
      </View>

      <FlatList
        data={currentCategory?.items || []}
        renderItem={renderMenuItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.menuList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyMenu}>
            <Text style={styles.emptyMenuText}>No items in this category</Text>
          </View>
        }
      />

      {cartCount > 0 && (
        <TouchableOpacity
          style={styles.cartBar}
          onPress={() => navigation.navigate('Checkout')}
          activeOpacity={0.9}
        >
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartCount}</Text>
          </View>
          <Text style={styles.cartBarText}>View Cart</Text>
          <Text style={styles.cartBarPrice}>{formatCurrency(getSubtotal())}</Text>
        </TouchableOpacity>
      )}

      {showCustomization && selectedItem && (
        <ItemCustomizationModal
          item={selectedItem}
          restaurant={restaurant}
          visible={showCustomization}
          onClose={() => {
            setShowCustomization(false);
            setSelectedItem(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    height: 220,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#DDD',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  headerContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
  },
  restaurantName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
  },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  headerMetaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  headerDot: {
    color: 'rgba(255,255,255,0.6)',
    marginHorizontal: 8,
  },
  closedBanner: {
    backgroundColor: '#E53935',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  closedBannerText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  categoriesContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingLeft: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryTabActive: {
    backgroundColor: '#FF6B35',
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  categoryTabTextActive: {
    color: '#FFF',
  },
  categoryCount: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
  },
  menuList: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100,
  },
  menuItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItemDisabled: {
    opacity: 0.5,
  },
  menuItemContent: {
    flexDirection: 'row',
  },
  menuItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  menuItemDescription: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    lineHeight: 18,
  },
  menuItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B35',
  },
  prepTimeText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 12,
  },
  allergenRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  allergenBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  allergenText: {
    fontSize: 10,
    color: '#E65100',
    fontWeight: '600',
  },
  customizableText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 4,
  },
  menuItemImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    backgroundColor: '#EEE',
  },
  cartBar: {
    position: 'absolute',
    bottom: 30,
    left: 16,
    right: 16,
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cartBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cartBadgeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  cartBarText: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cartBarPrice: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyMenu: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyMenuText: {
    fontSize: 16,
    color: '#999',
  },
});
