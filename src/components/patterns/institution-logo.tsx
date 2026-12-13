import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import { resolveInstitutionLogo } from "@/lib/institution-logos";

type InstitutionLogoProps = {
  institutionId: string;
  name: string;
  monogram: string;
  alt?: string;
  size?: "sm" | "md" | "lg";
  shape?: "circle" | "rounded";
  className?: string;
};

const dimensions = { sm: 32, md: 40, lg: 56 };
const sizes = { sm: "size-avatar-sm", md: "size-avatar-md", lg: "size-avatar-lg" };

export function InstitutionLogo({ institutionId, name, monogram, alt, size = "md", shape = "circle", className = "" }: InstitutionLogoProps) {
  const record = resolveInstitutionLogo(institutionId);
  if (!record?.src) {
    return <Avatar variant="monogram" fallback={monogram} alt={alt} size={size} className={`${shape === "rounded" ? "rounded-control" : ""} ${className}`} />;
  }

  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-control border border-line bg-white ${sizes[size]} ${className}`}>
      <Image src={record.src} alt={alt ?? name} width={dimensions[size]} height={dimensions[size]} unoptimized className="size-full object-contain p-1" />
    </span>
  );
}
