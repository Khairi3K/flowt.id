import {
  Award,
  Baby,
  Briefcase,
  Bus,
  CarTaxiFront,
  CarFront,
  Clapperboard,
  CircleParking,
  Coffee,
  CreditCard,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  Shapes,
  GraduationCap,
  Hammer,
  HandHeart,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  MonitorPlay,
  PawPrint,
  PenTool,
  Percent,
  Plane,
  Receipt,
  Scissors,
  Shirt,
  ShoppingBasket,
  ShoppingBag,
  Smartphone,
  Stethoscope,
  Store,
  Tag,
  Ticket,
  TrendingUp,
  Utensils,
  Undo2,
  Umbrella,
  WalletCards,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/domain/types";
import { categoryGroup } from "@/data/seed/categories";
export const categoryIcons: Record<string, LucideIcon> = {
  award: Award,
  baby: Baby,
  briefcase: Briefcase,
  bus: Bus,
  "car-taxi-front": CarTaxiFront,
  "circle-parking": CircleParking,
  coffee: Coffee,
  "credit-card": CreditCard,
  dumbbell: Dumbbell,
  fuel: Fuel,
  "gamepad-2": Gamepad2,
  gift: Gift,
  "graduation-cap": GraduationCap,
  hammer: Hammer,
  "hand-heart": HandHeart,
  landmark: Landmark,
  laptop: Laptop,
  "monitor-play": MonitorPlay,
  "paw-print": PawPrint,
  "pen-tool": PenTool,
  percent: Percent,
  plane: Plane,
  receipt: Receipt,
  scissors: Scissors,
  shirt: Shirt,
  "shopping-basket": ShoppingBasket,
  smartphone: Smartphone,
  stethoscope: Stethoscope,
  store: Store,
  tag: Tag,
  "trending-up": TrendingUp,
  "undo-2": Undo2,
  umbrella: Umbrella,
  wifi: Wifi,
  wrench: Wrench,
  zap: Zap,
  car: CarFront,
  entertainment: Clapperboard,
  ellipsis: Shapes,
  education: GraduationCap,
  heart: HeartPulse,
  house: House,
  "shopping-bag": ShoppingBag,
  wallet: WalletCards,
  shapes: Shapes,
  ticket: Ticket,
  utensils: Utensils,
};
const tones: Record<string, string> = {
  food: "bg-category-food text-category-food-ink",
  transport: "bg-category-transport text-category-transport-ink",
  shopping: "bg-category-shopping text-category-shopping-ink",
  bills: "bg-category-bills text-category-bills-ink",
  home: "bg-category-home text-category-home-ink",
  health: "bg-category-health text-category-health-ink",
  entertainment: "bg-category-entertainment text-category-entertainment-ink",
  education: "bg-category-education text-category-education-ink",
  travel: "bg-category-travel text-category-travel-ink",
  family: "bg-category-family text-category-family-ink",
  salary: "bg-category-income text-category-income-ink",
  income: "bg-category-income text-category-income-ink",
  other: "bg-category-other text-category-other-ink",
};
const groupTones = {
  food: tones.food,
  transport: tones.transport,
  homeBills: tones.bills,
  shopping: tones.shopping,
  healthEducation: tones.health,
  lifestyle: tones.entertainment,
  familySocial: tones.family,
  finance: tones.education,
  other: tones.other,
  income: tones.income,
} as const;
interface CategoryIconProps {
  category: Category;
  size?: "sm" | "md" | "lg";
  className?: string;
}
const sizes = {
  sm: "size-control-sm",
  md: "size-control-md",
  lg: "size-control-lg",
};
export function CategoryIcon({
  category,
  size = "md",
  className = "",
}: CategoryIconProps) {
  const Icon = categoryIcons[category.icon] ?? Shapes;
  const tone = groupTones[category.colorGroup ?? categoryGroup(category.id) ?? (category.kind === "income" ? "income" : "other")];
  return (
    <span
      aria-label={category.name}
      role="img"
      className={`inline-grid shrink-0 place-items-center rounded-full ${sizes[size]} ${tone} ${className}`}
    >
      <Icon className="size-icon-md" aria-hidden="true" />
    </span>
  );
}
