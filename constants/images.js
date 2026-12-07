// Photos used on the Item Details and My Cart screens.
// Screens pass only the short key (for example 'caramel-latte'), because a
// photo itself cannot be sent from one screen to another.
//   cover  - a wide photo that fills the whole top of Item Details (optional)
//   source - a photo shown on the right half of Item Details
//   thumb  - the small photo in My Cart (optional, otherwise source is used)
//   color  - the colour at the photo's left edge, so the background can blend into it
export const IMAGES = {
  'caramel-latte': {
    cover: require('../assets/images/caramel-cover-r.jpg'),
    source: require('../assets/images/caramel.jpg'),
    thumb: require('../assets/images/caramel-thumb.jpg'),
    color: '#EFE3D3',
  },
  cappuccino: {
    cover: require('../assets/images/cappuccino-cover-r.jpg'),
    source: require('../assets/images/cappuccino.jpg'),
    thumb: require('../assets/images/cappuccino-small2.jpg'),
    color: '#EFE3D3',
  },
  'vanilla-latte': {
    cover: require('../assets/images/vanilla-cover-r2.jpg'),
    source: require('../assets/images/vanilla.jpg'),
    thumb: require('../assets/images/vanilla-thumb2.jpg'),
    color: '#EFE3D3',
  },
  mocha: {
    cover: require('../assets/images/chocolate-mocha-cover-r2.jpg'),
    source: require('../assets/images/chocolate-mocha.jpg'),
    thumb: require('../assets/images/chocolate-mocha-thumb.jpg'),
    color: '#EFE3D3',
  },
  'cold-brew': {
    cover: require('../assets/images/hazelnut-cold-brew-cover-r.jpg'),
    source: require('../assets/images/hazelnut-cold-brew.jpg'),
    thumb: require('../assets/images/hazelnut-cold-brew-thumb.jpg'),
    color: '#EFE3D3',
  },
  'iced-coffee': { source: require('../assets/images/iced-coffee-wide.jpg'), color: '#BA8C6C' },
  samosa: {
    cover: require('../assets/images/samosa-cover-r.jpg'),
    source: require('../assets/images/samosa.jpg'),
    thumb: require('../assets/images/samosa-thumb.jpg'),
    color: '#EFE3D3',
  },
  biryani: {
    cover: require('../assets/images/biryani-cover-r2.jpg'),
    source: require('../assets/images/biryani.jpg'),
    thumb: require('../assets/images/biryani-thumb.jpg'),
    color: '#EFE3D3',
  },
  chai: {
    cover: require('../assets/images/chai-cover-r.jpg'),
    source: require('../assets/images/chai.jpg'),
    thumb: require('../assets/images/chai-thumb.jpg'),
    color: '#EFE3D3',
  },
  sandwich: {
    cover: require('../assets/images/sandwich2-cover-r2.jpg'),
    source: require('../assets/images/sandwich2.jpg'),
    thumb: require('../assets/images/sandwich2-thumb.jpg'),
    color: '#EFE3D3',
  },
  fries: {
    cover: require('../assets/images/fries-cover-r2.jpg'),
    source: require('../assets/images/fries.jpg'),
    thumb: require('../assets/images/fries-thumb.jpg'),
    color: '#EFE3D3',
  },
  zinger: {
    cover: require('../assets/images/zinger-cover-r.jpg'),
    source: require('../assets/images/zinger.jpg'),
    thumb: require('../assets/images/zinger-thumb.jpg'),
    color: '#EFE3D3',
  },
  'green-tea': {
    cover: require('../assets/images/green-tea-cover-r.jpg'),
    source: require('../assets/images/green-tea.jpg'),
    thumb: require('../assets/images/green-tea-thumb.jpg'),
    color: '#EFE3D3',
  },
};
