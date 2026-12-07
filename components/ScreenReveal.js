import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

// Opens every new screen with a "circle reveal": a circle starts at the spot the
// user tapped and grows until it covers the whole phone. The new page stays still
// and full size underneath; the circle only uncovers more and more of it, so its
// colours seem to pour out of the tapped spot and spread across the screen.
//
// Going back plays it in reverse: the circle shrinks into the back button (or tab)
// that was pressed, uncovering the previous page again. (Android's own back button
// has no spot on the screen, so then it shrinks back to where the page opened.)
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

// Shrinks the top screen back into the spot it opened from, then runs next()
// (for example going back, or going to a tab that is already open underneath).
export function closeTopScreenThen(next) {
  const closeTopScreen = openScreens[openScreens.length - 1];
  if (closeTopScreen) {
    closeTopScreen(next);
  } else {
    next();
  }
}

// Shrinks the top screen back into its spot, then goes back to the screen before.
export function goBackAnimated() {
  closeTopScreenThen(() => router.back());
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

  // On iPhone a page can be placed a little below the top of the phone (under the
  // status bar), which left a white strip above it. "shift" is how far the page is
  // from the phone's top-left corner; the page is then moved back up by that much
  // and made bigger, so it always covers the whole phone screen.
  const screenRef = useRef(null);
  const [shift, setShift] = useState({ x: 0, y: 0 });

  function handleLayout(event) {
    const layout = event.nativeEvent.layout;
    if (layout.width !== width || layout.height !== height) {
      setMeasured({ width: layout.width, height: layout.height });
    }
    // Only iPhone needs this fix. Some Android phones report the page's position
    // wrongly (off by the status bar), and moving the page by that wrong amount
    // pushed the whole screen down and cut off its sides.
    if (Platform.OS !== 'ios' || !screenRef.current) return;
    // Where is this page on the phone screen? (0, 0) means it already starts at the top.
    screenRef.current.measureInWindow((x, y) => {
      if (Math.abs(x) < 1 && Math.abs(y) < 1) return; // already in the right place
      setShift((old) => ({ x: old.x + x, y: old.y + y }));
    });
  }

  // Only use a tap from the last second. Screens that open by themselves
  // (like Login after the splash) appear straight away, and close towards the middle.
  const isRecentTap = lastTap && Date.now() - lastTap.time < 1000;
  // The centre of the circle: where the finger opened this screen. When going back
  // it moves to where the back button (or tab) was pressed, so the page shrinks into it.
  const [tap, setTap] = useState(isRecentTap ? lastTap : { x: width / 2, y: height / 2 });
  const progress = useRef(new Animated.Value(isRecentTap ? 0 : 1)).current;
  const isClosing = useRef(false);

  // The round "cut-out" is only switched on while the circle is moving. Cutting
  // a whole page into a circle is hard work for the phone, so keeping it on all
  // the time made scrolling and swiping lag. When the page is fully open it is
  // shown normally.
  const [isMasked, setIsMasked] = useState(isRecentTap);

  // Opening: grow the circle from 0 to 1.
  useEffect(() => {
    if (!isRecentTap) return;
    lastTap = null; // use each tap only once
    Animated.timing(progress, { toValue: 1, duration: 600, easing: EASING, useNativeDriver: USE_NATIVE }).start(() =>
      setIsMasked(false) // fully open: switch the circle cut-out off
    );
  }, []);

  // Going back, step 1: move the circle's centre to the back button that was just
  // pressed and switch the cut-out on. The page is fully open, so the circle still
  // covers the whole screen and nothing visibly changes yet.
  const [closeDone, setCloseDone] = useState(null); // what to do once the page has shrunk
  useEffect(() => {
    function close(done) {
      if (isClosing.current) return; // already closing, ignore extra taps
      isClosing.current = true;
      const isRecent = lastTap && Date.now() - lastTap.time < 1000;
      if (isRecent) setTap(lastTap); // shrink into the button that was pressed
      lastTap = null;
      setIsMasked(true); // switch the circle cut-out back on for the shrinking
      setCloseDone(() => done); // step 2 starts after this new centre is on screen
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

  // Going back, step 2: shrink the circle into its (new) centre, then run done(),
  // which goes back to the screen before.
  useEffect(() => {
    if (!closeDone) return;
    Animated.timing(progress, { toValue: 0, duration: 450, easing: EASING, useNativeDriver: USE_NATIVE }).start(closeDone);
  }, [closeDone]);

  // The circle must reach the corner furthest from the tap to cover the whole screen.
  const farX = Math.max(tap.x, width - tap.x);
  const farY = Math.max(tap.y, height - tap.y);
  const radius = Math.sqrt(farX * farX + farY * farY);

  // The circle grows from a small dot (about 20 px across) to full size...
  // Starting from a dot instead of almost nothing keeps the scaling gentle,
  // so the page inside does not shake on a real phone.
  const startScale = Math.min(1, Math.max(0.01, 10 / radius));
  const circleScale = progress.interpolate({ inputRange: [0, 1], outputRange: [startScale, 1] });
  // ...and the page inside it shrinks by the same amount, so the page itself never moves.
  const pageScale = Animated.divide(1, circleScale);

  return (
    <View
      ref={screenRef}
      onLayout={handleLayout}
      style={[
        styles.screen,
        (shift.x !== 0 || shift.y !== 0) && {
          position: 'absolute',
          left: -shift.x,
          top: -shift.y,
          width: windowSize.width,
          height: windowSize.height,
        },
      ]}
    >
      {/* The circle: centred on the tap, with everything outside it hidden */}
      <Animated.View
        style={[
          styles.circle,
          {
            left: tap.x - radius,
            top: tap.y - radius,
            width: radius * 2,
            height: radius * 2,
            borderRadius: isMasked ? radius : 0,
            overflow: isMasked ? 'hidden' : 'visible',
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
    position: 'absolute', // while isMasked, overflow 'hidden' hides the page outside the circle
  },
});
