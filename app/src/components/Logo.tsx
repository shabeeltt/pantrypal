import Svg, { Path, Rect } from "react-native-svg";

// the PantryPal jar, same drawing as site/logo.svg
export default function Logo(props: { size: number }) {
  return (
    <Svg width={props.size} height={props.size} viewBox="0 0 128 128">
      <Rect width="128" height="128" rx="30" fill="#2F6B4A" />
      <Rect x="38" y="22" width="52" height="14" rx="5" fill="#F2C14E" />
      <Path
        d="M42 40h44a8 8 0 0 1 8 8v52a12 12 0 0 1-12 12H46a12 12 0 0 1-12-12V48a8 8 0 0 1 8-8z"
        fill="#F4F7F1"
      />
      <Path
        d="M64 100c-14-4-20-14-18-30 14 0 24 8 26 22-2 4-5 7-8 8z"
        fill="#4FA16F"
      />
      <Path
        d="M64 100c0-14 3-24 12-32"
        fill="none"
        stroke="#2F6B4A"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </Svg>
  );
}
