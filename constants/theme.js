// One place for the app's colours and fonts, so every screen uses the same look.

export const COLORS = {
  brown: '#4B2E2B', // main coffee brown (buttons, banner, text)
  brownDark: '#36201E', // darker brown for the raised "3D" edge
  cream: '#F5EBDD', // light cream (text on brown)
  background: '#FBF6EA', // screen background
  page: '#F1EADB', // a little deeper cream behind raised cards, so they stand out
  card: '#FFFDF8', // card background
  caramel: '#E2A86A', // warm accent colour
  text: '#2E1F1D', // main text
  muted: '#8C7B72', // grey-brown for small text
  border: '#EADFCF', // soft border colour
};

// These names must match the fonts loaded in app/_layout.js
export const FONTS = {
  heading: 'PlayfairDisplay_700Bold',
  headingSemi: 'PlayfairDisplay_600SemiBold',
  body: 'Montserrat_400Regular',
  bodyMedium: 'Montserrat_500Medium',
  bodySemi: 'Montserrat_600SemiBold',
  bodyBold: 'Montserrat_700Bold',
};

// Shadows that make boxes look raised off the page (the "3D" look).
// Each has a crisp shadow right under the bottom edge, a wider soft one,
// and a thin white line on the top edge (inset) like light catching it.
export const SHADOWS = {
  card:
    '0px 4px 3px rgba(60, 40, 30, 0.22), 0px 12px 20px rgba(60, 40, 30, 0.12), inset 0px 1px 1px rgba(255, 255, 255, 0.95)',
  small:
    '0px 3px 2px rgba(60, 40, 30, 0.2), 0px 6px 10px rgba(60, 40, 30, 0.1), inset 0px 1px 1px rgba(255, 255, 255, 0.95)',
  button: '0px 4px 3px rgba(40, 20, 15, 0.35), 0px 12px 18px rgba(40, 20, 15, 0.25)',
  photo: '0px 4px 3px rgba(40, 20, 15, 0.3), 0px 8px 14px rgba(40, 20, 15, 0.2)',
};
