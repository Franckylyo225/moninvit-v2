import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-framboise-100 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-framboise-500 text-white shadow-sm hover:bg-framboise-600 active:bg-framboise-600",
        secondary:
          "border border-encre-100 bg-white text-encre-900 shadow-sm hover:bg-encre-100/60 active:bg-encre-100",
        tinted:
          "bg-framboise-100 text-framboise-700 hover:bg-framboise-100/70 active:bg-framboise-100/50",
        ghost:
          "text-encre-700 hover:bg-encre-100/60 active:bg-encre-100",
        danger:
          "bg-erreur text-white shadow-sm hover:bg-erreur-texte active:bg-erreur-texte",
        link:
          "text-framboise-600 underline-offset-4 hover:underline",
        // V1 compat aliases
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        md: "h-[52px] rounded-bouton px-6 text-[14px] [&_svg]:size-[18px]",
        lg: "h-14 rounded-bouton px-8 text-[15px] [&_svg]:size-5",
        pilule: "h-11 rounded-pilule px-6 text-[14px] [&_svg]:size-[18px]",
        // V1 compat
        default: "h-9 rounded-md px-4 py-2 text-sm font-medium",
        sm: "h-8 rounded-md px-3 text-xs font-medium",
        icon: "h-9 w-9 rounded-md",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
