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

  if (variant === "horizontal") return <span className={`relative inline-block ${className ?? ""}`} style={{ aspectRatio: "691.8 / 236" }}><Image src={src} alt={alt} fill className="object-contain" unoptimized /></span>;
  return <Image src={src} alt={alt} width={256} height={256} className={className} unoptimized />;
}
