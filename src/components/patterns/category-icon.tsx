import {
  BriefcaseBusiness,
  CarFront,
  Clapperboard,
  Shapes,
  GraduationCap,
  HeartPulse,
  House,
  ShoppingBag,
  Ticket,
  Utensils,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/domain/types";
export const categoryIcons: Record<string, LucideIcon> = {
  briefcase: BriefcaseBusiness,
  car: CarFront,
  entertainment: Clapperboard,
  ellipsis: Shapes,
  education: GraduationCap,
  heart: HeartPulse,
  house: House,
  "shopping-bag": ShoppingBag,
  ticket: Ticket,
  utensils: Utensils,
  receipt: WalletCards,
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
  const tone =
    category.kind === "income"
      ? tones.income
      : (tones[category.id] ?? tones.other);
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
