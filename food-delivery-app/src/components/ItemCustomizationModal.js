import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { ALLERGENS } from '../data/restaurants';
import { formatCurrency } from '../utils/format';

export default function ItemCustomizationModal({ item, restaurant, visible, onClose }) {
  const { addItem, restaurantId } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState(() => {
    const initial = {};
    (item.customizations || []).forEach((c) => {
      initial[c.id] = c.required && c.options.length > 0 ? [c.options[0]] : [];
    });
    return initial;
  });

  const toggleOption = (customization, option) => {
    setSelections((prev) => {
      const current = prev[customization.id] || [];
      const exists = current.find((o) => o.id === option.id);

      if (customization.maxSelect === 1) {
        return { ...prev, [customization.id]: [option] };
      }

      if (exists) {
        return { ...prev, [customization.id]: current.filter((o) => o.id !== option.id) };
      }

      if (current.length >= customization.maxSelect) {
        return prev;
      }

      return { ...prev, [customization.id]: [...current, option] };
    });
  };

  const isSelected = (customizationId, optionId) => {
    return (selections[customizationId] || []).some((o) => o.id === optionId);
  };

  const getCustomizationPriceAdd = () => {
    return Object.values(selections)
      .flat()
      .reduce((sum, opt) => sum + (opt.priceAdd || 0), 0);
  };

  const getTotalPrice = () => {
    return (item.price + getCustomizationPriceAdd()) * quantity;
  };

  const handleAddToCart = () => {
    const missingRequired = (item.customizations || []).filter(
      (c) => c.required && (!selections[c.id] || selections[c.id].length === 0)
    );

    if (missingRequired.length > 0) {
      Alert.alert(
        'Required Selection',
        `Please select: ${missingRequired.map((c) => c.name).join(', ')}`
      );
      return;
    }

    if (restaurantId && restaurantId !== restaurant.id) {
      Alert.alert(
        'Start New Cart?',
        'Adding items from a different restaurant will clear your current cart.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Start New',
            style: 'destructive',
            onPress: () => {
              const flatSelections = Object.values(selections).flat();
              addItem(item, restaurant, flatSelections, quantity);
              onClose();
            },
          },
        ]
      );
      return;
    }

    const flatSelections = Object.values(selections).flat();
    addItem(item, restaurant, flatSelections, quantity);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {item.image && (
            <Image source={{ uri: item.image }} style={styles.itemImage} />
          )}

          <View style={styles.itemHeader}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>
            <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
            <Text style={styles.prepTime}>Prep time: ~{item.prepTime} min</Text>
          </View>

          {item.allergens && item.allergens.length > 0 && (
            <View style={styles.allergenSection}>
              <Text style={styles.allergenTitle}>Allergen Information</Text>
              <View style={styles.allergenList}>
                {item.allergens.map((a) => (
                  <View key={a} style={styles.allergenBadge}>
                    <Text style={styles.allergenText}>⚠ {ALLERGENS[a] || a}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {(item.customizations || []).map((customization) => (
            <View key={customization.id} style={styles.customizationSection}>
              <View style={styles.customizationHeader}>
                <Text style={styles.customizationName}>{customization.name}</Text>
                {customization.required && (
                  <View style={styles.requiredBadge}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                )}
              </View>
              <Text style={styles.customizationHint}>
                {customization.maxSelect === 1
                  ? 'Select one'
                  : `Select up to ${customization.maxSelect}`}
              </Text>

              {customization.options.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionRow,
                    isSelected(customization.id, option.id) && styles.optionRowSelected,
                  ]}
                  onPress={() => toggleOption(customization, option)}
                >
                  <View
                    style={[
                      customization.maxSelect === 1 ? styles.radio : styles.checkbox,
                      isSelected(customization.id, option.id) &&
                        (customization.maxSelect === 1
                          ? styles.radioSelected
                          : styles.checkboxSelected),
                    ]}
                  >
                    {isSelected(customization.id, option.id) && (
                      <Text style={styles.checkmark}>
                        {customization.maxSelect === 1 ? '●' : '✓'}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.optionName}>{option.name}</Text>
                  {option.priceAdd > 0 && (
                    <Text style={styles.optionPrice}>+{formatCurrency(option.priceAdd)}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}

          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantity</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.addButton} onPress={handleAddToCart} activeOpacity={0.9}>
            <Text style={styles.addButtonText}>
              Add to Cart — {formatCurrency(getTotalPrice())}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  itemImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#EEE',
  },
  itemHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  itemDescription: {
    fontSize: 15,
    color: '#888',
    marginTop: 8,
    lineHeight: 22,
  },
  itemPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B35',
    marginTop: 12,
  },
  prepTime: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  allergenSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  allergenTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E65100',
    marginBottom: 8,
  },
  allergenList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  allergenBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  allergenText: {
    fontSize: 12,
    color: '#E65100',
    fontWeight: '600',
  },
  customizationSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  customizationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customizationName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  requiredBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  requiredText: {
    fontSize: 11,
    color: '#E53935',
    fontWeight: '700',
  },
  customizationHint: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  optionRowSelected: {
    backgroundColor: '#FFF8F4',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#DDD',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#FF6B35',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#DDD',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B35',
  },
  checkmark: {
    color: '#FF6B35',
    fontSize: 12,
    fontWeight: '700',
  },
  optionName: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  optionPrice: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    opacity: 0.4,
  },
  quantityButtonText: {
    fontSize: 20,
    color: '#333',
    fontWeight: '600',
  },
  quantityValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginHorizontal: 20,
    minWidth: 24,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    paddingBottom: 34,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  addButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
