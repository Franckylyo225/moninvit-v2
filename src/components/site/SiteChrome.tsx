import { cn } from "@/lib/utils";

export function Logo({
  className = "",
  variant = "white",
}: {
  className?: string;
  variant?: "white" | "framboise";
}) {
  const src =
    variant === "framboise"
      ? "/media/a53d13c7-logo-moninvit.png"
      : "/media/logo-moninvit-blanc.png";
  return <img src={src} alt="MonInvit.com" className={cn("h-7 w-auto", className)} />;
}

export function LogoIcon({ className = "" }: { className?: string }) {
  return (
    <img src="/media/d10bd409-logo-heart.png" alt="MonInvit" className={`size-6 ${className}`} />
  );
}
