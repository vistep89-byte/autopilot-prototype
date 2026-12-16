import { COLORS, type Avatar } from "@/domain/identity";

/* Paths in a 48 × 48 box, in the order of CHARACTERS. The hexagon is the broker's own mark. */
const BODIES: string[] = [
  "M5.4 18.75L10.1 10.25C11.9 7 15.28 5 19 5L29 5C32.72 5 36.1 7 37.9 10.25L42.6 18.75C44.4 22 44.4 26 42.6 29.25L37.9 37.75C36.1 41 32.72 43 29 43L19 43C15.28 43 11.9 41 10.1 37.75L5.4 29.25C3.6 26 3.6 22 5.4 18.75Z", // Hexagon
  "M29.25 5.4L37.75 10.1C41 11.9 43 15.28 43 19L43 29C43 32.72 41 36.1 37.75 37.9L29.25 42.6C26 44.4 22 44.4 18.75 42.6L10.25 37.9C7 36.1 5 32.72 5 29L5 19C5 15.28 7 11.9 10.25 10.1L18.75 5.4C22 3.6 26 3.6 29.25 5.4Z", // Upright
  "M3.5 24a20.5 20.5 0 1 0 41 0a20.5 20.5 0 1 0 -41 0Z", // Circle
  "M18 4.5H30C38.4 4.5 43.5 9.6 43.5 18V30C43.5 38.4 38.4 43.5 30 43.5H18C9.6 43.5 4.5 38.4 4.5 30V18C4.5 9.6 9.6 4.5 18 4.5Z", // Squircle
  "M45.5 24L45.3 25.4L44.8 26.7L44.1 28L43.1 29.1L42.1 30.2L41.2 31.1L40.3 32.1L39.7 33.1L39.2 34.1L38.8 35.3L38.4 36.6L38 38L37.5 39.4L36.8 40.7L35.9 41.8L34.8 42.6L33.5 43.2L32 43.4L30.6 43.4L29.1 43.1L27.7 42.8L26.4 42.4L25.2 42.2L24 42.1L22.8 42.2L21.6 42.4L20.3 42.8L18.9 43.1L17.4 43.4L16 43.4L14.5 43.2L13.3 42.6L12.1 41.8L11.2 40.7L10.5 39.4L10 38L9.6 36.6L9.2 35.3L8.8 34.1L8.3 33.1L7.7 32.1L6.8 31.1L5.9 30.2L4.9 29.1L3.9 28L3.2 26.7L2.7 25.4L2.5 24L2.7 22.6L3.2 21.3L3.9 20L4.9 18.9L5.9 17.8L6.8 16.9L7.7 15.9L8.3 15L8.8 13.9L9.2 12.7L9.6 11.4L10 10L10.5 8.6L11.2 7.3L12.1 6.2L13.2 5.4L14.5 4.8L16 4.6L17.4 4.6L18.9 4.9L20.3 5.2L21.6 5.6L22.8 5.8L24 5.9L25.2 5.8L26.4 5.6L27.7 5.2L29.1 4.9L30.6 4.6L32 4.6L33.5 4.8L34.8 5.4L35.9 6.2L36.8 7.3L37.5 8.6L38 10L38.4 11.4L38.8 12.7L39.2 13.9L39.7 14.9L40.3 15.9L41.2 16.9L42.1 17.8L43.1 18.9L44.1 20L44.8 21.3L45.3 22.6Z", // Bloom
  "M4.5 25A19.5 19.5 0 0 1 43.5 25V38.5A5 5 0 0 1 38.5 43.5H9.5A5 5 0 0 1 4.5 38.5Z", // Arch
];

/** The one face every Autopilot shares: same eyes, same place, whatever the shape. */
const EYES = "M19.1 20V26.4M28.9 20V26.4";

/**
 * 6 shapes × 8 colours, chosen by the client in "Its name and look", with the name.
 * The face never changes, so any mix still reads as one family. No background tile.
 * Fixed at creation and never tied to performance: a losing Autopilot doesn't turn red.
 * `ring` draws a white outline that follows the shape, for avatars that overlap in a stack.
 */
export function AutopilotAvatar({ avatar, size = 40, ring }: { avatar: Avatar; size?: number; ring?: boolean }) {
  const c = COLORS[avatar.color % COLORS.length].hex;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0 overflow-visible">
      <path d={BODIES[avatar.character % BODIES.length]} fill={c} {...(ring ? { stroke: "white", strokeWidth: 6, paintOrder: "stroke" } : {})} />
      <path d={EYES} stroke="white" strokeWidth={4.3} strokeLinecap="round" fill="none" />
    </svg>
  );
}
