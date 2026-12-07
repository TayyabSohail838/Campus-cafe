import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The four steps of an order, in the order they happen.
const STEPS = [
  { title: 'Order placed', note: 'Order received', icon: 'receipt' },
  { title: 'Preparing', note: 'Brewing it now', icon: 'cafe' },
  { title: 'On the way', note: 'Rider is coming', icon: 'bicycle' },
  { title: 'Delivered', note: 'Enjoy your order!', icon: 'school' },
];

// Sizes of the little map (in pixels).
const SIDE = 50; // gap from the map's edge to where the straight parts of the road start
const TURN = 34; // radius of each U-turn, so the road's rows are 2 x TURN apart
const ROW1 = 34; // height of the first row of road
const ROW2 = ROW1 + TURN * 2;
const ROW3 = ROW2 + TURN * 2;
const MAP_HEIGHT = ROW3 + 34;
const STOP = 34; // size of the round stop icons on the road
const EDGE = SIDE - STOP / 2; // gap from the map's edge to the side of a stop icon
const STREET = '#F0E6D6'; // colour of the thin background streets

// A small map: a winding road goes through the four steps like stops on a trail.
// The part already done is brown; the part still to come is a dashed line.
// currentStep is the number of the step the order is at now (0 to 3).
export default function OrderTracker({ currentStep }) {
  // The map is drawn to fit the card, so we need the card's width first.
  const [mapWidth, setMapWidth] = useState(0);

  // A soft ring that keeps growing and fading around the current stop.
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    loop.start();
    return () => loop.stop(); // stop it when the card is hidden
  }, []);
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });

  function handleMapLayout(event) {
    setMapWidth(event.nativeEvent.layout.width);
  }

  // Where the road's straight parts start and end, left to right.
  const left = SIDE;
  const right = mapWidth - SIDE;

  // Where each stop sits: row 1 left, row 1 right, row 2 left, row 3 right.
  const stops = [
    { x: left, y: ROW1 },
    { x: right, y: ROW1 },
    { x: left, y: ROW2 },
    { x: right, y: ROW3 },
  ];

  // The road in three pieces, one between each pair of stops.
  // H = a straight line across to x, A = a half circle (the U-turn) down to the next row.
  const pieces = [
    `H ${right}`,
    `A ${TURN} ${TURN} 0 0 1 ${right} ${ROW2} H ${left}`,
    `A ${TURN} ${TURN} 0 0 0 ${left} ${ROW3} H ${right}`,
  ];
  const start = `M ${left} ${ROW1} `;
  const wholeRoad = start + pieces.join(' ');
  // Only the pieces up to the current stop are done.
  const doneRoad = start + pieces.slice(0, currentStep).join(' ');

  // Thin streets in the background, so it looks like a map.
  const streetsAcross = [];
  for (let x = 22; x < mapWidth; x += 44) {
    streetsAcross.push(x);
  }
  const streetsDown = [];
  for (let y = 18; y < MAP_HEIGHT; y += 44) {
    streetsDown.push(y);
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="map" size={12} color={COLORS.cream} />
        </View>
        <Text style={styles.title}>Track Your Order</Text>
        <Text style={styles.stepCount}>
          Step {currentStep + 1} of {STEPS.length}
        </Text>
      </View>

      <View style={styles.map} onLayout={handleMapLayout}>
        {mapWidth > 0 && (
          <>
            <Svg width={mapWidth} height={MAP_HEIGHT} style={styles.mapDrawing}>
              {/* background streets */}
              {streetsAcross.map((x) => (
                <Line key={'x' + x} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke={STREET} strokeWidth="5" />
              ))}
              {streetsDown.map((y) => (
                <Line key={'y' + y} x1={0} y1={y} x2={mapWidth} y2={y} stroke={STREET} strokeWidth="5" />
              ))}

              {/* the road: a wide light band with a dashed line still to go */}
              <Path d={wholeRoad} stroke="#E3D3BC" strokeWidth="16" fill="none" strokeLinecap="round" />
              <Path
                d={wholeRoad}
                stroke={COLORS.muted}
                strokeWidth="2"
                strokeDasharray="6 6"
                fill="none"
              />

              {/* the part already done, in brown */}
              {currentStep > 0 && (
                <Path d={doneRoad} stroke={COLORS.brown} strokeWidth="6" fill="none" strokeLinecap="round" />
              )}
            </Svg>

            {/* the round stop icons on top of the road */}
            {STEPS.map((step, index) => {
              const isDone = index < currentStep;
              const isNow = index === currentStep;
              const place = { left: stops[index].x - STOP / 2, top: stops[index].y - STOP / 2 };
              return (
                <View key={step.title} style={[styles.stopBox, place]}>
                  {isNow && (
                    <Animated.View
                      style={[styles.ring, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]}
                    />
                  )}
                  <View style={[styles.stop, isDone && styles.stopDone, isNow && styles.stopNow]}>
                    <Ionicons
                      name={step.icon}
                      size={16}
                      color={isDone || isNow ? COLORS.cream : COLORS.muted}
                    />
                  </View>
                </View>
              );
            })}

            {/* the name of each step, next to its stop */}
            {STEPS.map((step, index) => {
              const isNow = index === currentStep;
              const isLater = index > currentStep;
              const onLeft = stops[index].x === left;
              // Steps 1 to 3 are written under their stop. The last one is written above
              // its stop, because there is no more room under it.
              const isLast = index === STEPS.length - 1;
              const place = {};
              if (onLeft) {
                place.left = EDGE;
              } else {
                place.right = EDGE;
              }
              if (isLast) {
                place.bottom = MAP_HEIGHT - stops[index].y + STOP / 2 + 4;
              } else {
                place.top = stops[index].y + STOP / 2 + 4;
              }
              // Each name stays in its own half of the map, so two names never overlap.
              const widest = { maxWidth: mapWidth / 2 - EDGE - 4 };
              return (
                <View
                  key={'label' + step.title}
                  style={[styles.label, widest, place, !onLeft && styles.labelRight]}
                >
                  <View style={styles.labelTop}>
                    <Text style={[styles.labelTitle, isLater && styles.labelLater]} numberOfLines={1}>
                      {step.title}
                    </Text>
                    {isNow && <Text style={styles.now}>NOW</Text>}
                  </View>
                  <Text style={styles.labelNote} numberOfLines={1}>
                    {step.note}
                  </Text>
                </View>
              );
            })}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    boxShadow: SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(75, 46, 43, 0.3)',
  },
  title: {
    flex: 1,
    fontFamily: FONTS.headingSemi,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
  },
  stepCount: {
    fontFamily: FONTS.bodySemi,
    fontSize: 10,
    color: COLORS.caramel,
  },
  map: {
    height: MAP_HEIGHT,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
    // pressed into the card a little (an inset shadow), like a screen showing the map
    boxShadow: 'inset 0px 2px 5px rgba(60, 40, 30, 0.14)',
  },
  mapDrawing: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  stopBox: {
    position: 'absolute',
    width: STOP,
    height: STOP,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stop: {
    width: STOP,
    height: STOP,
    borderRadius: STOP / 2,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopDone: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
    borderStyle: 'solid',
    boxShadow: SHADOWS.small,
  },
  stopNow: {
    backgroundColor: COLORS.caramel,
    borderColor: COLORS.caramel,
    borderStyle: 'solid',
    boxShadow: SHADOWS.small,
  },
  ring: {
    position: 'absolute',
    width: STOP,
    height: STOP,
    borderRadius: STOP / 2,
    backgroundColor: COLORS.caramel,
  },
  label: {
    position: 'absolute',
    // a see-through cream patch behind the words, so the streets don't run through them
    backgroundColor: 'rgba(251, 246, 234, 0.9)',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  labelRight: {
    alignItems: 'flex-end',
  },
  labelTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelTitle: {
    flexShrink: 1,
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.text,
  },
  labelLater: {
    color: COLORS.muted,
  },
  now: {
    fontFamily: FONTS.bodyBold,
    fontSize: 8,
    color: COLORS.cream,
    backgroundColor: COLORS.caramel,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  labelNote: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 1,
  },
});
