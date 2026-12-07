# Cozy Kafe: Design

The look of the app, and where each part lives in the code.

## Idea

A warm, cosy cafe feel: cream paper background, coffee-brown buttons, serif headings, and cards that look raised off the page (the "3D" look). The style is inspired by a cafe app concept shared in class. The menu and code are our own; the Cozy Kafe logo is a ready-made design picked by the student.

## Screens and flow

```
Splash (2.5 s) -> Login <-> Sign Up
                    |
                    v
                  Menu -> Item Details -> My Cart -> Checkout -> Order Confirmed
                                                                   |
                                    Back To Home  <----------------+

Tab bar on the main screens:  Home | Explore | Favourites | My Cart | Profile
Profile -> Payment Method | Order History | Saved Items (= Favourites) | Help & Support | Settings
```

### Start

| Screen | File | What it shows |
|---|---|---|
| Splash | `components/SplashView.js` (shown by `app/_layout.js`) | Dark brown gradient, warm glow, large logo that fades in, moving loading dots |
| Login | `app/login.js` | Logo, raised cream card, pressed-in email and password boxes, Continue, social icons, link to Sign Up |
| Sign Up | `app/signup.js` | Full name, email, password, terms checkbox, Create Account, link to Log In |

### Ordering

| Screen | File | What it shows |
|---|---|---|
| Menu | `app/index.js` | Greeting, featured drinks carousel, category chips, 2-column menu (FlatList), Today's Special, order bar, tab bar |
| Item Details | `app/details.js` | A wide photo covering the top (or a round raised photo "plate"), name and description, cream sheet with Size boxes (S/M/L for drinks, R/L for food; the photo grows with the size), Add-ons with tick boxes, Quantity, Total Price and Add To Cart |
| My Cart | `app/cart.js` | "My Cart" with item count, one card with every item (photo, size, add-ons, - qty +, bin, price), Apply Coupon card, Order Summary, Proceed To Checkout pill |
| Checkout | `app/checkout.js` | "Checkout" title, Secure Payment badge, Delivery Address card (Edit / Save), Order Summary with coupon strip and price details, Payment Method radio rows, floating Place Order pill |
| Order Confirmed | `app/confirmed.js` | Cup-and-bag drawing that springs in, Order Details card, Delivery / Estimated Arrival card, Track Order (shows the order's steps as stops on a little map), Back To Home |

### Tabs

| Screen | File | What it shows |
|---|---|---|
| Explore | `app/explore.js` | "Explore" title, pressed-in search box, category chips, round Popular Drinks photos, 2-column grid of item cards with heart and + |
| Favourites | `app/favourites.js` | Cards with photo, category, details, price, Add and a heart to remove; Add All To Cart pill; empty state |
| Profile | `app/profile.js` | Logo and bell, round initials picture, name / email / phone with Edit Profile, dark "favourite brew" banner, My Addresses (Default tag, dashed Add New Address), account menu card, Log Out |

### Profile pages

| Screen | File | What it shows |
|---|---|---|
| Payment Method | `app/payment-methods.js` | Brown gradient bank cards with a gold chip, dashed Add New Card, Other Methods card with radios |
| Order History | `app/orders.js` | Order cards: number, time, Preparing / Delivered pill, overlapping round photos, total, Reorder |
| Help & Support | `app/help.js` | Three contact tiles, FAQ card that opens and closes, Cafe Hours card, brown location strip |
| Settings | `app/settings.js` | Grouped cards with round brown icons, switches and arrows, Log Out |

## Colours

Defined once in `constants/theme.js` as `COLORS`.

| Name | Hex | Used for |
|---|---|---|
| `brown` | `#4B2E2B` | Main brand colour: buttons, order bar, selected chip, icon circles |
| `brownDark` | `#36201E` | Darker brown for depth |
| `cream` | `#F5EBDD` | Text and icons on brown |
| `page` | `#F1EADB` | Screen background. A little deeper than the cards, so they stand out |
| `background` | `#FBF6EA` | Lighter cream (older screens; kept for reference) |
| `card` | `#FFFDF8` | Cards, chips, tab bar |
| `caramel` | `#E2A86A` | Accent: banner labels, active dot, cart badge, categories |
| `text` | `#2E1F1D` | Headings and main text |
| `muted` | `#8C7B72` | Small text, placeholders, inactive icons |
| `border` | `#EADFCF` | Soft borders and dividers |

Extra colours used in one place:

| Hex | Where |
|---|---|
| `#451C18` / `#64312A` | Featured banner gradient (matched to the edge of the latte photo) |
| `#D6A882` / `#EED3B6` | Today's Special gradient (matched to the iced coffee photo) |
| `#4A2521` → `#2C1512` → `#1B0C0A` | Splash, Login and Sign Up background |
| `#FFF9EC` | Login and Sign Up card |
| `#F2C48D` | "Order Now" button and Default tags |
| `#F6EDD3` | Apply Coupon card |
| `#2BB0AE` | Teal cup sleeve in the Order Confirmed drawing |
| `#B3261E` | Errors, Log Out, bin icons |
| `#3E7B3A` | Success messages, "Delivered", coupon applied |

## Typography

Loaded in `app/_layout.js` with `expo-font` and Google Fonts. Named in `constants/theme.js` as `FONTS`.

| Role | Font | Where |
|---|---|---|
| Headings | Playfair Display Bold / SemiBold | Greeting, screen titles, card titles, item names |
| Body | Montserrat Regular / Medium / SemiBold / Bold | Labels, details, prices, buttons |

Sizes used: 30–33 (greeting and big titles), 26–28 (screen titles), 17–22 (section titles), 13–16 (body and buttons), 8–12 (small labels).

## Logo

`components/Logo.js`: **COZY KAFE** in round retro letters, with a coffee bean as the O and a swoosh under KAFE. It is one picture, `assets/images/cozy-kafe-logo.png`, that has only the letters (the background is see-through), so `tintColor` paints it brown on the cream screens and cream on the brown ones.

| Size | Where | Look |
|---|---|---|
| `small` | Menu and Profile headers | 50 px tall, brown |
| `medium` | Login and Sign Up | 110 px tall, cream |
| `large` | Splash | 190 px tall, cream |

## Depth (the "3D" look)

All shadows use `boxShadow`, which works on Android, iOS and the web. The shared ones are `SHADOWS` in `constants/theme.js`:

| Name | Value | Used on |
|---|---|---|
| `SHADOWS.card` | `0px 4px 3px` dark + `0px 12px 20px` soft + `inset 0px 1px 1px` white | Every card and box |
| `SHADOWS.small` | Same idea, smaller | Chips, round buttons, badges, chosen payment row |
| `SHADOWS.button` | `0px 4px 3px` + `0px 12px 18px`, darker | Brown buttons and pills |
| `SHADOWS.photo` | `0px 4px 3px` + `0px 8px 14px` | Photos and thumbnails |

How the 3D effect is built:

1. **A crisp dark shadow right under the bottom edge.** It makes the box look like a thick slab sitting on the table.
2. **A wide soft shadow** around it, so it floats.
3. **A thin white inset line on the top edge**, like light catching it.
4. **A page colour a little deeper than the cards**, so the cards stand out.
5. **No outline** on most cards: the shadow alone gives the edge. (The menu card keeps a thin border because Q2 asks for one.)

Other depth details:

| Element | Effect |
|---|---|
| Text boxes (login, search, coupon, forms) | Inset shadow, so they look pressed into the card |
| Featured banner, Today's Special, bank cards | Their own deeper coloured shadows |
| Login / Sign Up card | Heavy black shadow on the dark background |
| Selected size box | Lifts 3 px with a stronger shadow |
| Pressed cards and buttons | Shrink to 95–97% (`transform: scale`); the Continue button also moves down 2 px |

**Photo banners:** the photo fills the right half and a `LinearGradient` fades its left edge into the banner colour, so there is no seam.

**Motion:** Item Details photos spring bigger or smaller with the size (`Animated.spring`), the Order Confirmed drawing springs in, and the splash logo fades and rises in.

**Narrow phones and big text:** cards with text never have a fixed height. The menu banners and Today's Special use `minHeight`, so they grow when the text needs more room (a narrow phone, or a large font setting), and their photos use percentage heights so they still fill the card. On a banner narrower than 340 px the text column is wider and the title smaller, so the button stays on one line. Long names may use 2 lines (cart, checkout, profile), and page titles stay centred when they wrap. The banner dots sit under the banner, never on top of its button.

## Shapes and spacing

| Thing | Value |
|---|---|
| Screen side padding | 18–20 (24 on Login / Sign Up) |
| Card corners | 14–20 (banners 18–26, Login card 32) |
| Inputs and buttons | radius 7–14, height 42–56 |
| Pills (chips, big buttons) | radius 20–30 |
| Grid cards | 2 columns at 48% width, 18 below each |

## Components and shared code

| File | Purpose |
|---|---|
| `components/MenuCard.js` | Menu item (Q2): photo area, name, details (or "No details yet"), "Rs. price", + circle. `onPress` adds it, `onOpen` (photo) opens its details |
| `components/ScreenReveal.js` | Screen animation: a circle grows from the tapped spot to reveal the new screen (0.6 s); `goBackAnimated()` shrinks it back (0.45 s); `skipNextReveal()` before `router.replace` |
| `components/ItemCard.js` | Item card for Explore: photo, heart, category, name, price, + |
| `components/BottomTabs.js` | Home, Explore, Favourites, My Cart (with item badge), Profile. The active tab is bold with a filled icon |
| `components/PageHeader.js` | Round back button and centred title for the Profile pages |
| `components/OrderIllustration.js` | Takeaway cup with a teal sleeve in front of a paper bag, drawn with `react-native-svg` |
| `components/OrderTracker.js` | Track Order map: a winding road through the 4 steps (brown where done, dashed still to go), with a pulsing ring on the current step, drawn with `react-native-svg` |
| `components/SplashView.js` | The opening screen |
| `components/Logo.js` | The logo in three sizes |
| `components/AuthLayout.js` | Shared background, logo and card for Login and Sign Up |
| `components/AuthInput.js` | Labelled text box with icon, focus ring and show/hide password |
| `components/PrimaryButton.js` | Large brown button |
| `components/SocialButtons.js` | "Or continue with" line and Google, Facebook and Apple icons (for show) |
| `context/CartContext.js` | State every screen shares: cart, coupon, last order, order history, favourites, profile, saved cards |
| `constants/theme.js` | `COLORS`, `FONTS`, `SHADOWS` |
| `constants/menu.js` | All 12 items (5 coffees, the 5 Home menu items, Green Tea and Fries) and `openItemDetails()` |
| `constants/images.js` | Photo list: `cover` (wide header), `source`, `thumb` (small), `color` (edge colour for the fade) |
| `constants/pricing.js` | `getBill()`: subtotal, 10% coupon, Rs. 40 delivery, 5% tax, total |

## Images

All in `assets/images/`. They were cropped from the reference design screenshots, cleaned up and enlarged, so they are a little soft.

| File | Used on |
|---|---|
| `caramel.jpg` | Featured banner, slide 1 |
| `caramel-cover-r.jpg` | Caramel Latte: full-width header on Item Details (cream fade on the left for the text) |
| `caramel-thumb.jpg` | Caramel Latte in the cart, checkout, orders, Explore, Profile banner |
| `vanilla.jpg`, `vanilla-cover-r2.jpg`, `vanilla-thumb2.jpg` | Vanilla Latte: banner slide 2, Item Details cover, small photo |
| `chocolate-mocha.jpg`, `chocolate-mocha-cover-r2.jpg`, `chocolate-mocha-thumb.jpg` | Chocolate Mocha: banner slide 3, Item Details cover, small photo |
| `cappuccino.jpg`, `cappuccino-cover-r.jpg`, `cappuccino-small2.jpg` | Cappuccino: banner slide 4, Item Details cover, small photo |
| `hazelnut-cold-brew.jpg`, `hazelnut-cold-brew-cover-r.jpg`, `hazelnut-cold-brew-thumb.jpg` | Hazelnut Cold Brew: banner slide 5, Item Details cover, small photo |
| `iced-coffee-wide.jpg` | Today's Special and the Iced Coffee offer (the only photo still cropped from the design reference) |
| `samosa.jpg`, `samosa-cover-r.jpg`, `samosa-thumb.jpg` | Samosa: menu card, Item Details cover (cream fade on the left for the text), cart thumbnail |
| `biryani.jpg`, `biryani-cover-r2.jpg`, `biryani-thumb.jpg` | Chicken Biryani: same three uses as Samosa |
| `chai.jpg`, `chai-cover-r.jpg`, `chai-thumb.jpg` | Chai: same three uses as Samosa (the tall photo sits on the right of the cover) |
| `green-tea.jpg`, `green-tea-cover-r.jpg`, `green-tea-thumb.jpg` | Green Tea (Explore only): Explore card, Item Details cover, small photo |
| `sandwich2.jpg`, `sandwich2-cover-r2.jpg`, `sandwich2-thumb.jpg` | Sandwich: same three uses as Samosa |
| `fries.jpg`, `fries-cover-r2.jpg`, `fries-thumb.jpg` | Fries (Explore only): Explore card, details header, cart and order thumbnails |
| `zinger.jpg`, `zinger-cover-r.jpg`, `zinger-thumb.jpg` | Zinger Burger: same three uses as Samosa |

All 5 food items have photos. An item without a photo would show a fork-and-knife icon instead.

### Where to get food photos

- **Free photo sites:** [Unsplash](https://unsplash.com), [Pexels](https://www.pexels.com), [Pixabay](https://pixabay.com). Free to use, no credit required. Search: `doodh patti chai` / `milk tea`, `samosa`, `club sandwich`, `chicken biryani`, `crispy chicken burger`.
- **Your own photos** taken at the campus cafe (best: original and real).
- **Not Google Images:** most of those photos are copyrighted, and the repository is public.

Good photos are square or close to square, at least 600 × 600 px, saved as `.jpg`, with the food filling most of the frame.

### Adding food photos

1. Put the photo in `assets/images/`, for example `chai.jpg`.
2. Add it to `constants/images.js`:
   ```js
   chai: { source: require('../assets/images/chai.jpg'), color: '#C9A27E' },
   ```
   (`color` is the colour at the photo's left edge.)
3. In `app/index.js`, give the item in `MENU_ITEMS` its photo and key:
   ```js
   { id: '1', name: 'Chai', price: 60, category: 'Tea', details: '...', image: require('../assets/images/chai.jpg'), imageKey: 'chai' },
   ```
4. In `constants/menu.js`, add `imageKey: 'chai'` to the same item in `ALL_ITEMS`.

The photo then shows on the menu card, Item Details, Explore, Favourites, the cart, checkout, Order Confirmed and Order History.

## Libraries used for the design

| Package | Why |
|---|---|
| `expo-font`, `@expo-google-fonts/playfair-display`, `@expo-google-fonts/montserrat` | Custom fonts |
| `expo-linear-gradient` | Banner, card and background gradients |
| `@expo/vector-icons` (Ionicons) | All icons |
| `react-native-svg` | The Order Confirmed drawing |
| `expo-splash-screen` | Keeps the phone's own splash up until the fonts load |
