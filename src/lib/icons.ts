import {
  BookOpen,
  Brain,
  Building,
  ChartBar,
  ClipboardList,
  Compass,
  Cpu,
  DraftingCompass,
  Gauge,
  Globe,
  GraduationCap,
  Layers,
  Mountain,
  Presentation,
  RefreshCcw,
  Search,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

/**
 * Maps the icon names stored in static data to Lucide components.
 *
 * Data files stay plain strings (serialisable and easy to edit); components
 * resolve them here. An unknown name falls back to a neutral sparkle rather
 * than breaking the page.
 */
const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Brain,
  Building,
  ChartBar,
  ClipboardList,
  Compass,
  Cpu,
  DraftingCompass,
  Gauge,
  Globe,
  GraduationCap,
  Layers,
  Mountain,
  Presentation,
  RefreshCcw,
  Search,
  Sparkles,
  Users,
  Workflow,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Sparkles;
}
