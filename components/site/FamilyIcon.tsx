import {
  BarChart3,
  Bot,
  CalendarCheck,
  Image as ImageIcon,
  type LucideIcon,
  MapPin,
  Megaphone,
  MessageSquareText,
  Monitor,
  MousePointerClick,
  Palette,
  ScanSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";

// Icon of a popular service; the API stores a Lucide icon name (featured_services.icon).
const icons: Record<string, LucideIcon> = {
  monitor: Monitor,
  "shopping-bag": ShoppingBag,
  "mouse-pointer-click": MousePointerClick,
  search: Search,
  megaphone: Megaphone,
  "message-square-text": MessageSquareText,
  palette: Palette,
  image: ImageIcon,
  workflow: Workflow,
  bot: Bot,
  "calendar-check": CalendarCheck,
  users: Users,
  "chart-column": BarChart3,
  "scan-search": ScanSearch,
  "map-pin": MapPin,
  "shield-check": ShieldCheck,
};

export function FamilyIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Sparkles;
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
