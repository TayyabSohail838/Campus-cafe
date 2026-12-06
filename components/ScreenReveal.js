import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

// Opens every new screen with a "circle reveal": a circle starts at the spot the
// user tapped and grows until it covers the whole phone. The new page stays still
// and full size underneath; the circle only uncovers more and more of it, so its
// colours seem to pour out of the tapped spot and spread across the screen.
//
// Going back plays it in reverse: the circle shrinks back into the same spot,
// uncovering the previous page again.
//
// 1. app/_layout.js calls rememberTap() whenever a finger touches the screen.
// 2. When the next screen opens, ScreenReveal wraps it and runs the circle.
// 3. Back buttons call goBackAnimated() instead of router.back().

let lastTap = null; // { x, y, time } of the latest touch

// Saves where the finger touched. Returning false means "I don't want this touch",
// so the button underneath still gets it and works normally.
export function rememberTap(event) {
  lastTap = {
    x: event.nativeEvent.pageX,
    y: event.nativeEvent.pageY,
    time: Date.now(),
  };
  return false;
}

// For router.replace(): the old screen closes at once, so a growing circle would
// show the screen *under* it for a moment. Call this first to open the next screen
// straight away, without the circle.
export function skipNextReveal() {
  lastTap = null;
}

// The "close" function of every open screen, oldest first. The last one is the
// screen on top, the one the user is looking at.
const openScreens = [];

// Shrinks the top screen back into its spot, then goes back to the screen before.
export function goBackAnimated() {
  const closeTopScreen = openScreens[openScreens.length - 1];
  if (closeTopScreen) {
    closeTopScreen(() => router.back());
  } else {
    router.back();
  }
}

const EASING = Easing.bezier(0.4, 0, 0.2, 1); // starts gently, speeds up, then settles softly
const USE_NATIVE = Platform.OS !== 'web';

export default function ScreenReveal({ children }) {
  // The size of the screen area. It starts as the window size, then onLayout measures
  // the real area, and measures again whenever it changes (for example a browser resize),
  // so the page always fills the screen exactly.
  const windowSize = useWindowDimensions();
  const [measured, setMeasured] = useState(null);
  const width = measured ? measured.width : windowSize.width;
  const height = measured ? measured.height : windowSize.height;

  function handleLayout(event) {
    setMeasured({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height });
  }

  // Only use a tap from the last second. Screens that open by themselves
  // (like Login after the splash) appear straight away, and close towards the middle.
  const isRecentTap = lastTap && Date.now() - lastTap.time < 1000;
  const tap = useRef(isRecentTap ? lastTap : { x: width / 2, y: height / 2 }).current;
  const progress = useRef(new Animated.Value(isRecentTap ? 0 : 1)).current;
  const isClosing = useRef(false);

  // Opening: grow the circle from 0 to 1.
  useEffect(() => {
    if (!isRecentTap) return;
    lastTap = null; // use each tap only once
    Animated.timing(progress, { toValue: 1, duration: 600, easing: EASING, useNativeDriver: USE_NATIVE }).start();
  }, []);

  // Going back: shrink the circle back to 0, then run done() (which goes back).
  useEffect(() => {
    function close(done) {
      if (isClosing.current) return; // already closing, ignore extra taps
      isClosing.current = true;
      Animated.timing(progress, { toValue: 0, duration: 450, easing: EASING, useNativeDriver: USE_NATIVE }).start(done);
    }
    openScreens.push(close); // this screen is now the top one

    // Android's back button: if this is the top screen and there is a screen behind it,
    // close it with the animation. Returning true means "handled".
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const isTop = openScreens[openScreens.length - 1] === close;
      if (!isTop || !router.canGoBack()) return false;
      goBackAnimated();
      return true;
    });

    return () => {
      openScreens.splice(openScreens.indexOf(close), 1); // the screen has closed: forget it
      subscription.remove();
    };
  }, []);

  // The circle must reach the corner furthest from the tap to cover the whole screen.
  const farX = Math.max(tap.x, width - tap.x);
  const farY = Math.max(tap.y, height - tap.y);
  const radius = Math.sqrt(farX * farX + farY * farY);

  // The circle grows from tiny to full size...
  const circleScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.01, 1] });
  // ...and the page inside it shrinks by the same amount, so the page itself never moves.
  const pageScale = Animated.divide(1, circleScale);

  return (
    <View style={styles.screen} onLayout={handleLayout}>
      {/* The circle: centred on the tap, with everything outside it hidden */}
      <Animated.View
        style={[
          styles.circle,
          {
            left: tap.x - radius,
            top: tap.y - radius,
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            transform: [{ scale: circleScale }],
          },
        ]}
      >
        {/* The full-size page, placed so it lines up with the phone screen */}
        <Animated.View
          style={{
            position: 'absolute',
            left: radius - tap.x,
            top: radius - tap.y,
            width: width,
            height: height,
            transformOrigin: tap.x + 'px ' + tap.y + 'px',
            transform: [{ scale: pageScale }],
          }}
        >
          {children}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden', // the circle is bigger than the phone: never let it make the page scrollable
  },
  circle: {
    position: 'absolute',
    overflow: 'hidden', // hides the part of the page outside the circle
  },
});
