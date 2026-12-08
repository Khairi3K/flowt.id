import Image from "next/image";
import type { ImgHTMLAttributes } from "react";
interface AvatarProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "alt" | "src" | "width" | "height"
> {
  alt?: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
  variant?: "user" | "monogram";
  src?: string;
}
const sizes = {
  sm: "size-avatar-sm text-caption",
  md: "size-avatar-md text-body-sm",
  lg: "size-avatar-lg text-title",
};
const dimensions = { sm: 32, md: 40, lg: 56 };
export function Avatar({
  alt,
  fallback,
  size = "md",
  variant = "user",
  src,
  className = "",
  ...props
}: AvatarProps) {
  const style =
    variant === "monogram"
      ? "bg-status-bg text-status"
      : "bg-surface-tint text-primary";
  if (src)
    return (
      <Image
        src={src}
        alt={alt ?? fallback}
        width={dimensions[size]}
        height={dimensions[size]}
        unoptimized
        className={`shrink-0 rounded-full object-cover ${sizes[size]} ${className}`}
        {...props}
      />
    );
  return (
    <span
      role={alt === "" ? undefined : "img"}
      aria-label={alt === "" ? undefined : alt ?? fallback}
      aria-hidden={alt === "" ? true : undefined}
      className={`font-title inline-grid shrink-0 place-items-center overflow-hidden rounded-full ${style} ${sizes[size]} ${className}`}
    >
      {fallback.slice(0, 2).toUpperCase()}
    </span>
  );
}
