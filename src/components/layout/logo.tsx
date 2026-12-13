import Image from "next/image";

type LogoProps = {
  className?: string;
  variant?: "mark" | "horizontal";
  tone?: "dark" | "light";
  alt?: string;
};

export function Logo({ className, variant = "mark", tone = "dark", alt = "Flowt" }: LogoProps) {
  const src = variant === "mark"
    ? `/brand/flowt-mark${tone === "light" ? "-white" : ""}.svg`
    : `/brand/flowt-logo-horizontal${tone === "light" ? "-reversed" : ""}.svg`;

  return <Image src={src} alt={alt} width={variant === "mark" ? 256 : 692} height={variant === "mark" ? 256 : 236} className={className} unoptimized />;
}
