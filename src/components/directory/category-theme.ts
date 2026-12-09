import { Clapperboard, CodeXml, ImageIcon, Music4, type LucideIcon } from "lucide-react";
import type { CategoryId } from "@/data/ai-tools";

export type CategoryTheme = {
  icon: LucideIcon;
  gradient: string;
  text: string;
  softBg: string;
  border: string;
  glow: string;
  cardHover: string;
  dot: string;
};

// Tên class Tailwind phải viết đầy đủ để trình biên dịch nhận diện được.
export const CATEGORY_THEMES: Record<CategoryId, CategoryTheme> = {
  video: {
    icon: Clapperboard,
    gradient: "from-rose-500 to-orange-400",
    text: "text-rose-300",
    softBg: "bg-rose-500/10",
    border: "border-rose-400/25",
    glow: "shadow-rose-500/30",
    cardHover: "hover:border-rose-400/40 hover:shadow-rose-500/10",
    dot: "bg-rose-400",
  },
  code: {
    icon: CodeXml,
    gradient: "from-emerald-400 to-cyan-500",
    text: "text-emerald-300",
    softBg: "bg-emerald-500/10",
    border: "border-emerald-400/25",
    glow: "shadow-emerald-500/30",
    cardHover: "hover:border-emerald-400/40 hover:shadow-emerald-500/10",
    dot: "bg-emerald-400",
  },
  image: {
    icon: ImageIcon,
    gradient: "from-violet-500 to-fuchsia-500",
    text: "text-fuchsia-300",
    softBg: "bg-fuchsia-500/10",
    border: "border-fuchsia-400/25",
    glow: "shadow-fuchsia-500/30",
    cardHover: "hover:border-fuchsia-400/40 hover:shadow-fuchsia-500/10",
    dot: "bg-fuchsia-400",
  },
  music: {
    icon: Music4,
    gradient: "from-amber-400 to-lime-400",
    text: "text-amber-300",
    softBg: "bg-amber-400/10",
    border: "border-amber-400/25",
    glow: "shadow-amber-500/30",
    cardHover: "hover:border-amber-400/40 hover:shadow-amber-500/10",
    dot: "bg-amber-400",
  },
};
