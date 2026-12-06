import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// The cart is shared by several screens (Menu, Item Details, My Cart).
// A "context" lets every screen read and change the same cart
// without passing it through props.
const CartContext = createContext(null);

// The names the cart and favourites are saved under on the phone (AsyncStorage, see PART_B.md).
const CART_KEY = 'cart';
const FAVOURITES_KEY = 'favourites';

// Wraps the whole app (see app/_layout.js) and keeps the cart in state.
export function CartProvider({ children }) {
  // Each cart line: { key, id, name, price, quantity, size, addons, imageKey }
  // price is the price of ONE item, including its size and add-ons.
  const [cartItems, setCartItems] = useState([]);
  // Whether the CHAI10 coupon was applied on the My Cart screen.
  const [hasCoupon, setHasCoupon] = useState(false);
  // The last order that was placed, shown on the Order Confirmed screen.
  const [lastOrder, setLastOrder] = useState(null);
  // Every order placed, newest first (shown on the Order History screen).
  const [orders, setOrders] = useState([]);
  // Saved payment cards (Payment Methods screen). Only the last 4 digits are kept.
  const [cards, setCards] = useState([
    { id: 'card1', holder: 'Student', last4: '4242', expiry: '08/28', brand: 'Visa' },
  ]);
  // Items the student has hearted (shown on the Favourites screen).
  const [favourites, setFavourites] = useState([]);
  // The student's details, filled in by Login / Sign Up and shown on the Profile screen.
  const [profile, setProfile] = useState({
    name: 'Student',
    email: 'student@university.edu.pk',
    phone: '+92 300 1234567',
    photo: null, // the profile picture chosen on the Profile screen (null = show initials)
  });

  // true once the saved cart and favourites have been read from the phone.
  const [isLoaded, setIsLoaded] = useState(false);

  // When the app opens, read the saved cart and favourites from the phone.
  // AsyncStorage only stores text, so the lists were saved as JSON text
  // and JSON.parse turns them back into arrays.
  useEffect(() => {
    async function loadSavedData() {
      try {
        const savedCart = await AsyncStorage.getItem(CART_KEY);
        const savedFavourites = await AsyncStorage.getItem(FAVOURITES_KEY);
        if (savedCart) {
          setCartItems(JSON.parse(savedCart));
        }
        if (savedFavourites) {
          setFavourites(JSON.parse(savedFavourites));
        }
      } catch (error) {
        console.log('Could not read the saved data:', error);
      }
      setIsLoaded(true);
    }
    loadSavedData();
  }, []);

  // Every time the cart changes, save it on the phone as JSON text.
  // We wait for isLoaded, so the empty starting cart never overwrites the saved one.
  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems, isLoaded]);

  // The same for favourites.
  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
    }
  }, [favourites, isLoaded]);

  // Add an item. If the same item with the same size and add-ons is
  // already in the cart, only its quantity goes up.
  function addToCart(item) {
    const addons = item.addons || [];
    const key = item.id + '|' + (item.size || '') + '|' + addons.join(',');
    // "current" is always the latest cart, so several adds in a row all count.
    setCartItems((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + item.quantity } : line
        );
      }
      return [...current, { ...item, addons, key }];
    });
  }

  // Change a line's quantity by +1 or -1. At 0 the line is removed.
  function changeQuantity(key, change) {
    const updated = cartItems.map((line) =>
      line.key === key ? { ...line, quantity: line.quantity + change } : line
    );
    setCartItems(updated.filter((line) => line.quantity > 0));
  }

  // Remove one line completely (the bin icon).
  function removeFromCart(key) {
    setCartItems(cartItems.filter((line) => line.key !== key));
  }

  // Empty the cart.
  function clearCart() {
    setCartItems([]);
    setHasCoupon(false);
  }

  // Heart or un-heart an item.
  function toggleFavourite(item) {
    if (isFavourite(item.id)) {
      setFavourites(favourites.filter((fav) => fav.id !== item.id));
    } else {
      setFavourites([...favourites, item]);
    }
  }

  // Is this item hearted?
  function isFavourite(id) {
    return favourites.some((fav) => fav.id === id);
  }

  // Save the order for the Order Confirmed screen, then empty the cart.
  function placeOrder(order) {
    setLastOrder(order);
    setOrders([order, ...orders]);
    clearCart();
  }

  // Number of items and their total price, worked out from the lines.
  let cartCount = 0;
  let cartTotal = 0;
  cartItems.forEach((line) => {
    cartCount = cartCount + line.quantity;
    cartTotal = cartTotal + line.price * line.quantity;
  });

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        hasCoupon,
        lastOrder,
        orders,
        cards,
        setCards,
        profile,
        setProfile,
        favourites,
        toggleFavourite,
        isFavourite,
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
        setHasCoupon,
        placeOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Any screen calls useCart() to get the cart and its functions.
export function useCart() {
  return useContext(CartContext);
}
