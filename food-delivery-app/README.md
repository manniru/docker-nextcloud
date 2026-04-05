# FoodDash - Food Delivery App

A complete React Native (Expo) food delivery application with restaurant discovery, menu browsing, order placement, real-time tracking, and order history.

## Architecture

```
food-delivery-app/
├── src/
│   ├── App.js                          # Root component with navigation
│   ├── screens/
│   │   ├── RestaurantDiscoveryScreen.js # Location-based restaurant listing
│   │   ├── MenuScreen.js               # Restaurant menu with categories
│   │   ├── CheckoutScreen.js           # Cart, address, payment, checkout
│   │   ├── OrderTrackingScreen.js      # Real-time order & driver tracking
│   │   └── OrderHistoryScreen.js       # Past orders, ratings, reorder
│   ├── components/
│   │   └── ItemCustomizationModal.js   # Item customization with options
│   ├── context/
│   │   ├── CartContext.js              # Cart state management
│   │   ├── OrderContext.js             # Order lifecycle & history
│   │   └── LocationContext.js          # User location management
│   ├── data/
│   │   └── restaurants.js              # Restaurant/menu data & allergens
│   └── utils/
│       ├── location.js                 # Geolocation & distance calculations
│       └── format.js                   # Currency, distance, date formatting
├── package.json
├── app.json
└── babel.config.js
```

## Features

### Restaurant Discovery
- Location-based sorting (requests permission contextually)
- Cuisine filter chips (All, American, Italian, Japanese, etc.)
- Full-text search across restaurants, cuisines, and dishes
- Open/closed status indicators
- Pull-to-refresh

### Menu Browser
- Category tab navigation
- Item cards with images, descriptions, prices
- Preparation time display per item
- Allergen information badges (Gluten, Dairy, Nuts, etc.)
- Customization indicators

### Item Customization
- Required/optional selection groups
- Single-select (radio) and multi-select (checkbox) options
- Dynamic price calculation with add-on costs
- Quantity selector
- Cross-restaurant cart conflict handling

### Cart & Checkout
- Editable cart with quantity controls
- Multiple saved delivery addresses
- Delivery time slot selection (ASAP + scheduled)
- Multiple saved payment cards with default selection
- Driver tip selection
- Full order summary with subtotal, fees, tax, tip

### Real-Time Order Tracking
- Animated progress bar across 5 statuses
- Simulated driver location updates (smooth interpolation)
- ETA countdown timer
- Driver info card with call button
- Pulse animation on active status

### Order History
- Chronological order listing
- Star rating with quick review tags
- Reorder functionality (adds previous items to cart)
- Full receipt view with line items and fee breakdown

## Configuration

| Setting | Default | Location |
|---------|---------|----------|
| Delivery Radius | 10km | `src/utils/location.js` |
| Tax Rate | 8.75% | `src/screens/CheckoutScreen.js` |
| Service Fee | $1.99 | `src/screens/CheckoutScreen.js` |
| Map Provider | OpenStreetMap | `app.json` |
| Payment | Stripe | `package.json` |

## Setup

```bash
cd food-delivery-app
npm install
npx expo start
```

## Design Decisions

- **Location**: Requested contextually when discovery screen loads, not on app first open
- **Tracking**: Driver position interpolated between waypoints for smooth movement
- **Cart**: Single-restaurant cart with clear conflict resolution dialog
- **Payment**: Default card auto-selected, one-tap checkout with no extra taps required
- **Allergens**: Displayed on both menu items and customization modal
