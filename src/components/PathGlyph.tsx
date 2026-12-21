// Waypoint glyphs for the trail map — Lucide icons, keyed by the `glyph` id in
// data/path.json. Swapping an icon is a one-line change to GLYPHS. Colour is set
// via `style` (currentColor), not the `color` prop, because CSS var() resolves
// in style but not in the SVG stroke attribute Lucide's `color` prop writes.
import {
  HeartHandshake,
  MessagesSquare,
  Signpost,
  Church,
  BookOpen,
  Users,
  Wallet,
  ClipboardList,
  House,
  Baby,
  Sprout,
  Mountain,
  Handshake,
  Flower2,
  Flame,
  CalendarCheck,
  Sunrise,
  Telescope,
  type LucideIcon,
} from "lucide-react";
import { iconLine } from "../lib/iconLine";

const GLYPHS: Record<string, LucideIcon> = {
  "g-us": HeartHandshake,
  "g-conflict": MessagesSquare,
  "g-going": Signpost,
  "g-faith": Church,
  "g-beliefs": BookOpen,
  "g-family": Users,
  "g-money": Wallet,
  "g-roles": ClipboardList,
  "g-home": House,
  "g-children": Baby,
  "g-raising": Sprout,
  "g-big-issues": Mountain,
  "g-trust": Handshake,
  "g-sex": Flower2,
  "g-sharing": Flame,
  "g-ready": CalendarCheck,
  "g-future": Sunrise,
  "g-lookout": Telescope,
};

export const GLYPH_IDS = Object.keys(GLYPHS);

export function PathGlyph({
  id,
  size = 28,
  color = "currentColor",
}: {
  id: string;
  size?: number;
  color?: string;
}) {
  const Icon = GLYPHS[id] ?? Signpost;
  // A fixed line in pixels at every size (design hack 5): a 64px landmark
  // used to get 5.3px lines.
  return <Icon size={size} strokeWidth={iconLine(size)} absoluteStrokeWidth style={{ color }} aria-hidden="true" />;
}
