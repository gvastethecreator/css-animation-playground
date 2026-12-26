import { KIND, type Kind } from '../utils/tones';
import { Move, RotateCw, Scaling, ScanEye, Box, Video, Contrast, Droplet, Radius, Crosshair } from 'lucide-react';
const icons = {
  move: Move,
  turn: RotateCw,
  scale: Scaling,
  skew: ScanEye,
  pivot: Crosshair,
  camera: Video,
  opacity: Contrast,
  filters: Droplet,
  shape: Radius,
  object: Box,
};
interface Props {
  kind: Kind;
  size?: number;
}
export function KindIcon({ kind, size = 16 }: Props) {
  const Icon = icons[kind],
    color = KIND[kind][1];
  return kind === 'skew' ? (
    <svg
      className="ki"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      aria-hidden
    >
      <path d="M8 5h13l-5 14H3z" />
    </svg>
  ) : (
    <Icon className="ki" color={color} size={size} aria-hidden />
  );
}
