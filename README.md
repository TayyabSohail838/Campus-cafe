# Cozy Kafe

**Assignment 1: Campus Cafe Menu and Data**
CSI-513 Mobile Application Development | BS 5th Bridging | Individual work

> A student project for CSI-513. Not an official GCUF app; the cafe, its contact details and its prices are made up. The Cozy Kafe logo is a ready-made design picked for this project.

An Expo Router app for a university cafe. Students see the menu, tap items to add them to an order, and see the item count and total (Part A). Part B decides where the cafe should keep its data.

Beyond the assignment, the app has a full ordering flow: login, item details, cart, checkout, order confirmation, explore, favourites and a profile with its own pages. The design is described in [DESIGN.md](DESIGN.md).

## Run the app

```bash
npm install
npx expo start          # scan the QR code with Expo Go (Expo SDK 58)
npx expo start --web    # or open in the browser at http://localhost:8081
```

> If the project folder's path contains `&`, `npx` fails on Windows. Run `node node_modules/expo/bin/cli start` instead.

The app opens on a splash screen, then Login. Any email and password work (there are no real accounts yet).

## Part A: Menu App with FlatList

Rules for the whole app: styles use `StyleSheet.create`, and every button function starts with `handle`.

### Q1 Menu List (`app/index.js`)

| Requirement | Where |
|---|---|
| Cafe name shown | `CAFE_NAME` in the greeting, and the logo in the header |
| Items with `id`, `name`, `price` | `MENU_ITEMS` array (5 items) |
| Shown in a `FlatList` | `<FlatList data={shownItems} ... />` (2 columns) |
| "N items on the menu" from the array length | `{shownItems.length} items on the menu` (shows 5) |
| "No items found" when empty | `ListEmptyComponent={emptyMessage}` |
| Empty it once to check | Replace the array with `const MENU_ITEMS = [];` (the commented line under the array) |

Menu: Chai Rs. 60, Zinger Burger Rs. 350, Sandwich Rs. 250, Chicken Biryani Rs. 300, Samosa Rs. 50.

### Q2 Menu Card (`components/MenuCard.js`)

| Requirement | Where |
|---|---|
| Takes `name`, `price`, `details` | `function MenuCard({ name, price, details, image, onPress, onOpen })` |
| Card with border and padding | `styles.card` (`borderWidth: 1`, rounded corners, raised shadow) and `styles.body` (`padding: 10`) |
| Price as "Rs. 120" | `Rs. {price}` |
| "No details yet" when `details` is missing | `{details ? details : 'No details yet'}` (Samosa and Zinger Burger have no details) |
| Used for every FlatList row | `renderItem={({ item }) => <MenuCard ... />}` |

`image` and `onOpen` are optional extras: the photo area opens the item's details page.

### Q3 Order Total (`app/index.js`)

| Requirement | Where |
|---|---|
| Count and total in state on the screen | `const [itemCount, setItemCount] = useState(0)` and `const [total, setTotal] = useState(0)` |
| `onPress` passed from screen to MenuCard | `onPress={() => handleAddItem(item)}` |
| Tapping a card adds it to the order | `handleAddItem(item)` adds 1 to the count and the item's price to the total |
| "Items: 2" and "Total: Rs. 220" below the list | The order bar: `Items: {itemCount}` and `Total: Rs. {total}` |
| Clear Order puts both back to zero | `handleClear()` |

The cards also add the item to the shared cart (`context/CartContext.js`), and a `useEffect` copies the cart's count and total back into this state. That keeps the order bar correct after changes on other screens (Item Details, My Cart, Checkout).

## Extra screens (beyond the assignment)

```
Splash -> Login / Sign Up -> Menu -> Item Details -> My Cart -> Checkout -> Order Confirmed
Tab bar: Home (Menu) | Explore | Favourites | My Cart | Profile
Profile -> Payment Method | Order History | Saved Items (Favourites) | Help & Support | Settings
```

| Screen | What it does | File |
|---|---|---|
| Splash | Brown gradient, glowing logo, loading dots (2.5 s) | `components/SplashView.js`, shown by `app/_layout.js` |
| Login / Sign Up | Check the fields are filled; Sign Up sends the first name to the menu greeting | `app/login.js`, `app/signup.js` |
| Menu extras | Featured drinks carousel, category chips, Today's Special, tab bar | `app/index.js`, `components/BottomTabs.js` |
| Item Details | Photo header, size (the photo grows with the size), add-ons, quantity, Add To Cart, heart | `app/details.js` |
| My Cart | Change quantities, remove items, coupon `CHAI10` (10% off), order summary | `app/cart.js` |
| Checkout | Editable delivery address, order summary, price details, payment method, Place Order | `app/checkout.js` |
| Order Confirmed | A paper receipt prints down from the top after paying, then cup-and-bag drawing, order details, delivery time, Track Order map of the steps | `app/confirmed.js`, `components/ReceiptPrint.js`, `components/OrderIllustration.js`, `components/OrderTracker.js` |
| Explore | Search, category chips, Popular Drinks, every item with a heart and + | `app/explore.js`, `components/ItemCard.js` |
| Favourites | Hearted items, Add / Add All To Cart | `app/favourites.js` |
| Profile | Edit name / email / phone, addresses, account menu, Log Out | `app/profile.js` |
| Payment Method | Saved cards (only the last 4 digits are kept), mobile wallet, cash | `app/payment-methods.js` |
| Order History | Every order placed, its status, Reorder | `app/orders.js` |
| Help & Support | Call / WhatsApp / Email, FAQ, cafe hours | `app/help.js` |
| Settings | Notification switches, language, clear cart, Log Out | `app/settings.js` |

**Screen animation:** every new screen opens as a circle that grows from the spot the user tapped until it fills the phone, and Back shrinks it into the same spot (`components/ScreenReveal.js`, used by the Stack in `app/_layout.js`).

**Saved on the phone:** the cart and favourites are saved with AsyncStorage (`context/CartContext.js`), so they are still there after the app is closed.

**What is only for show (no database yet):** accounts, saved cards, addresses and orders are kept in memory and are lost when the app restarts. Part B explains where each kind of data should be stored. Social login buttons, notification switches, the language switch and order tracking are for display.

## Project structure

```
app/                      one file per screen (Expo Router turns each file into a route)
  _layout.js              loads fonts, shows the splash, opens Login, shares the cart
  index.js                menu screen (Q1, Q3)
  login.js, signup.js     account screens
  details.js              item details
  cart.js                 my cart
  checkout.js             checkout
  confirmed.js            order confirmed
  explore.js              search and browse everything
  favourites.js           saved items
  profile.js              profile, addresses, account menu
  payment-methods.js      saved cards and other ways to pay
  orders.js               order history
  help.js                 help and support
  settings.js             settings
components/
  MenuCard.js             menu item card (Q2)
  ItemCard.js             item card with heart and + (Explore)
  BottomTabs.js           tab bar
  PageHeader.js           back button and title (Profile pages)
  SplashView.js           opening screen
  Logo.js                 cafe logo (3 sizes)
  AuthLayout.js           shared look of Login and Sign Up
  AuthInput.js            text box with icon
  PrimaryButton.js        large brown button
  SocialButtons.js        Google, Facebook and Apple icons
  OrderIllustration.js    cup and bag drawing (react-native-svg)
  OrderTracker.js         Track Order map of the order's steps (react-native-svg)
  ReceiptPrint.js         receipt that slides out of a printer slot after paying
  ScreenReveal.js         circle animation: new screens open from the tapped spot, Back shrinks them away
context/
  CartContext.js          state shared by all screens: cart, coupon, orders, favourites, profile, cards
constants/
  theme.js                colours, fonts and 3D shadows
  menu.js                 all items (food and drinks) for Explore and Favourites
  images.js               photo list for the details, cart and order screens
  pricing.js              delivery fee, tax and coupon rules
assets/images/            drink photos
```

## Photos

Every menu item and drink uses a real photo. Only the Today's Special picture (Iced Coffee) is still cropped from the design reference. More photos can come from [Unsplash](https://unsplash.com), [Pexels](https://www.pexels.com) or [Pixabay](https://pixabay.com), or be taken at the cafe. How to add them is in [DESIGN.md](DESIGN.md#adding-food-photos).

## Part B: Where Should the Cafe Keep Its Data?

Answered in [PART_B.md](PART_B.md), with a printable copy in `PART_B.docx`.

- **Q4:** a table comparing AsyncStorage, SQLite, Supabase and Firebase Firestore (structure, data type, offline support, use case, scalability), with official documentation links.
- **Q5:** menu and confirmed orders in Supabase; favourites, cart and login session in AsyncStorage. It covers what works and what stops when the internet is down for an hour. Improved choice: keep a copy of the menu in SQLite so it still shows offline.

## Submission checklist

- [x] Q1 menu list with FlatList, item count and empty state
- [x] Q2 MenuCard component
- [x] Q3 order count, total and Clear Order
- [x] Extra screens and 3D design
- [x] Food photos for the menu cards
- [x] Part B: Q4 table and Q5 answers (`PART_B.md` + Word file)
- [ ] Commits: one after each question (Q1, Q2, Q3, Part B)
- [ ] Push to a public GitHub repository
- [ ] Screenshots: Q1, Q1 empty list, Q2, Q3 after taps, after Clear Order, GitHub files and commits
- [ ] Hard copy: repository link, screenshots, Part B
