# Part B: Where Should the Cafe Keep Its Data?

**GCUF Chai Corner**: CSI-513 Mobile Application Development, Assignment 1

The app already saves the **cart** and **favourites** on the phone with AsyncStorage (in `context/CartContext.js`), so they are still there after the app is closed. Everything else (menu, orders, login) is still kept in memory or in the code. This part decides where each kind of data should really be stored.

---

## Q4: Comparing the four options

| | **AsyncStorage**<br>[docs](https://docs.expo.dev/versions/latest/sdk/async-storage/) | **SQLite** (expo-sqlite)<br>[docs](https://docs.expo.dev/versions/latest/sdk/sqlite/) | **Supabase**<br>[docs](https://supabase.com/docs) | **Firebase Firestore**<br>[docs](https://firebase.google.com/docs/firestore) |
|---|---|---|---|---|
| **Structure** | Simple key and value pairs | Tables with rows and columns | Postgres tables on a server | Collections of JSON-like documents |
| **Data type** | Text only (save JSON strings) | Integer, real, text, blob | Every Postgres type, JSON included | Strings, numbers, maps, arrays, timestamps |
| **Offline support** | Fully offline, saved on phone | Fully offline, saved on phone | Needs internet, no offline copy | Offline cache, syncs when online |
| **Use case** | Small settings, tokens, saved lists | Large structured data on phone | Shared data, SQL queries, logins | Live shared data between users |
| **Scalability** | Small data, one device only | Much data, one device only | Many users, grows with plan | Many users, scales automatically |

**In short:**
- **On the phone only:** AsyncStorage and SQLite. They are fast and work without internet, but nobody else can see the data.
- **On a server:** Supabase and Firestore. Everyone sees the same data, but the app needs the internet to read or write it. Firestore can keep a copy on the phone; Supabase does not keep one by itself.

---

## Q5: Choosing a database for each kind of data

### My choices

| Data | Database | Why |
|---|---|---|
| **Menu and prices** | **Supabase** | The cafe changes a price once and every student sees it. A table `menu_items (id, name, price, details)` fits it well. |
| **Favourites** | **AsyncStorage** | A short personal list of item ids (for example `["1", "t1"]`). Only this student needs it, so it can stay on the phone. |
| **Cart** | **AsyncStorage** | Small and temporary. Saving it on the phone means the cart is still there if the app is closed before paying. |
| **Confirmed orders** | **Supabase** | The kitchen has to receive the order, so it must be on a server. One order has many items, which is easy with two linked tables: `orders` and `order_items`. |
| **Login session** | **AsyncStorage** | Supabase Auth saves the session token on the phone (its React Native guide uses AsyncStorage), so the student stays logged in after closing the app. |

**Why Supabase and not Firestore for the server data:** the menu and the orders are tables that link to each other (an order item points to a menu item). SQL handles that naturally, and Supabase also gives us logins in the same service. Firestore would work too, but it stores documents, not linked tables.

### The internet is down for one hour

**Still works:**
- The app opens and the student is still logged in, because the session is saved on the phone.
- The cart is still there. Items already in it can be added, removed or changed.
- The favourites list (the saved ids) is still there.

**Stops working:**
- **The menu does not load**, because the menu and prices only live in Supabase. With no menu, the student cannot see new items, prices or details, and favourites only have ids, so they cannot show names or prices either.
- **Placing an order fails**, because the order cannot reach Supabase or the kitchen. The app should say "No internet, your order was not sent" and keep the cart, not pretend it worked.
- Order history from the server and any price changes made by the cafe do not show.
- The login token cannot be refreshed. The student stays signed in on the phone, but the server will not accept new requests until the internet is back.

### One improved choice

**Change:** menu and prices go from **Supabase only** to **Supabase plus a copy in SQLite on the phone**.

Supabase stays the main copy that the cafe edits. Every time the app is online it downloads the menu and saves it into a SQLite table. When the internet is down, the app reads the menu from SQLite instead.

**Why this is better:**
- The biggest problem in the one-hour outage was the empty menu. With the SQLite copy the menu, prices and photos still show, so students can still browse, fill their cart and see their favourites with names and prices.
- SQLite suits a menu better than AsyncStorage: it is a proper table, so the app can filter by category (Tea, Snacks, Meals) or search by name with a query, as the Explore screen does.
- The prices might be up to an hour old, which is acceptable for a cafe menu. The final price is checked again when the order is sent to Supabase.

Placing an order still needs the internet, and that is correct: an order only counts once the kitchen has received it.
