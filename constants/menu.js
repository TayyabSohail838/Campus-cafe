import { router } from 'expo-router';

// Everything the cafe sells, used by the Explore and Favourites screens.
// Chai and the food items are the same as MENU_ITEMS in app/index.js. The menu screen keeps
// its own copy there, because Q1 asks for the array on that screen.
// Green Tea and Fries are only sold here (Explore and Favourites); they are not on the Home menu,
// so the Home menu keeps the 5 items Q1 asks for.
export const ALL_ITEMS = [
  { id: 'b1', name: 'Caramel Latte', price: 280, category: 'Coffee', imageKey: 'caramel-latte', details: 'Smooth espresso with steamed milk and caramel syrup. Perfectly balanced and rich.' },
  { id: 'b2', name: 'Vanilla Latte', price: 260, category: 'Coffee', imageKey: 'vanilla-latte', details: 'Espresso with steamed milk and sweet vanilla. Light, creamy and calm.' },
  { id: 'b3', name: 'Chocolate Mocha', price: 300, category: 'Coffee', imageKey: 'mocha', details: 'Espresso, dark chocolate and cold milk, poured over ice.' },
  { id: 'b5', name: 'Cappuccino', price: 250, category: 'Coffee', imageKey: 'cappuccino', details: 'Espresso with steamed milk and a thick layer of foam, dusted with cocoa.' },
  { id: 'b4', name: 'Hazelnut Cold Brew', price: 320, category: 'Coffee', imageKey: 'cold-brew', details: 'Coffee steeped cold for 12 hours with a hint of hazelnut, served over ice.' },
  { id: '1', name: 'Chai', price: 60, category: 'Tea', details: 'Strong doodh patti, slow brewed', imageKey: 'chai' },
  { id: 't1', name: 'Green Tea', price: 80, category: 'Tea', imageKey: 'green-tea', details: 'Light green tea with fresh mint and lemon' },
  { id: '2', name: 'Samosa', price: 50, category: 'Snacks', imageKey: 'samosa' },
  { id: 's2', name: 'Fries', price: 150, category: 'Snacks', details: 'Crispy salted fries with ketchup', imageKey: 'fries' },
  { id: '3', name: 'Sandwich', price: 250, category: 'Fast Food', details: 'Grilled, served with fries and ketchup', imageKey: 'sandwich' },
  { id: '4', name: 'Chicken Biryani', price: 300, category: 'Meals', details: 'Spicy Sindhi style with raita', imageKey: 'biryani' },
  { id: '5', name: 'Zinger Burger', price: 350, category: 'Fast Food', imageKey: 'zinger' },
];

// Open the Item Details screen for an item. Screens can only send text, so each value is a "param".
export function openItemDetails(item) {
  router.push({
    pathname: '/details',
    params: {
      id: item.id,
      name: item.name,
      price: item.price,
      details: item.details ? item.details : '',
      category: item.category,
      imageKey: item.imageKey ? item.imageKey : '',
    },
  });
}
