import { cn } from "@/lib/utils";
import defaultShield from "@/assets/default-shield.svg";

interface EntityAvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<string, string> = {
  xs: "size-6",
  sm: "size-8",
  md: "size-12",
  lg: "size-16",
};

/**
 * Displays an entity's image or a default shield fallback.
 * Works for teams, tournaments, or any named entity.
 */
export function EntityAvatar({
  name,
  imageUrl,
  size = "md",
  className,
}: EntityAvatarProps) {
  const sizeClass = sizeClasses[size];

  return (
    <img
      src={imageUrl || defaultShield}
      alt={name}
      className={cn(
        "object-contain",
        imageUrl && "rounded-full border border-border object-cover",
        sizeClass,
        className,
      )}
    />
  );
}
