export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

export function formatDistance(km) {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

export function formatDeliveryTime(min, max) {
  return `${min}-${max} min`;
}

export function formatRating(rating) {
  return rating.toFixed(1);
}

export function formatOrderDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function generateOrderId() {
  return `FD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}
