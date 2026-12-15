import Image from "next/image";

const robotAssets = {
  bust: "flowt-robot-bust.svg",
  "bust-thinking": "flowt-robot-bust-thinking.svg",
  avatar: "flowt-robot-avatar.svg",
  "avatar-thinking": "flowt-robot-avatar-thinking.svg",
} as const;

export function Robot({
  variant,
  size,
  decorative = true,
  label,
}: {
  variant: keyof typeof robotAssets;
  size: number;
  decorative?: boolean;
  label?: string;
}) {
  const bust = variant.startsWith("bust");
  return (
    <Image
      data-robot={variant}
      src={`/brand/robot/${robotAssets[variant]}`}
      width={size}
      height={size}
      unoptimized
      loading={bust ? "eager" : "lazy"}
      alt={decorative ? "" : label ?? "Flowt AI"}
      aria-hidden={decorative ? true : undefined}
      className={bust ? "flowt-robot flowt-robot--bust" : "flowt-robot flowt-robot--avatar"}
      style={{ width: size, height: size }}
    />
  );
}
