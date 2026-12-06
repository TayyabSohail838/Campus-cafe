import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

// Line drawing of a takeaway cup in front of a paper bag (Order Confirmed screen).
// Drawn with react-native-svg, so it stays sharp at any size.
const LINE = '#2E1F1D'; // dark outline
const PAPER = '#FFFDF8'; // white cup and bag
const SLEEVE = '#2BB0AE'; // teal cup sleeve

export default function OrderIllustration({ size = 220 }) {
  return (
    <Svg width={size} height={size * 0.9} viewBox="0 0 240 216">
      {/* soft shadow on the ground */}
      <Ellipse cx="122" cy="206" rx="96" ry="7" fill="rgba(75, 46, 43, 0.12)" />

      {/* paper bag (behind the cup) */}
      <Path
        d="M100 52 L202 52 L208 192 Q208 197 203 197 L105 197 Q100 197 100 192 Z"
        fill={PAPER}
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* rolled top of the bag, with a curl on the left */}
      <Path
        d="M98 22 H206 Q216 22 216 37 Q216 52 206 52 H98"
        fill={PAPER}
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <Circle cx="98" cy="37" r="15" fill={PAPER} stroke={LINE} strokeWidth="3.5" />
      <Path d="M98 30 Q91 30 91 37 Q91 44 98 44" fill="none" stroke={LINE} strokeWidth="3" />
      <Path d="M98 52 L98 80" stroke={LINE} strokeWidth="3.5" strokeLinecap="round" />

      {/* cup body */}
      <Path
        d="M34 88 L110 88 L99 200 Q98 204 93 204 L51 204 Q46 204 45 200 Z"
        fill={PAPER}
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* teal sleeve around the cup */}
      <Path
        d="M36.5 114 L107.4 114 L103 160 L41 160 Z"
        fill={SLEEVE}
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* lid */}
      <Rect x="28" y="72" width="88" height="17" rx="6" fill={PAPER} stroke={LINE} strokeWidth="3.5" />
      <Rect x="38" y="60" width="68" height="14" rx="6" fill={PAPER} stroke={LINE} strokeWidth="3.5" />

      {/* round logo with a coffee bean */}
      <Circle cx="72" cy="137" r="15" fill={PAPER} stroke={LINE} strokeWidth="3" />
      <Ellipse cx="72" cy="137" rx="6" ry="8.5" fill={LINE} />
      <Path d="M72 129 Q68 137 72 145" fill="none" stroke={PAPER} strokeWidth="1.8" />
    </Svg>
  );
}
