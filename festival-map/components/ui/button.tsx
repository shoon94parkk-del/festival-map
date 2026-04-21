import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[color:var(--color-brand)] px-4 py-2.5 text-white hover:bg-[color:var(--color-brand-strong)]",
        secondary:
          "bg-white/90 px-4 py-2.5 text-[color:var(--color-ink)] shadow-sm ring-1 ring-black/8 hover:bg-white",
        outline:
          "border border-[color:var(--color-line)] bg-white/80 px-4 py-2.5 text-[color:var(--color-ink)] hover:bg-white",
        ghost: "px-3 py-2 text-[color:var(--color-ink-soft)] hover:bg-white/70 hover:text-[color:var(--color-ink)]",
      },
      size: {
        default: "h-11",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);

Button.displayName = "Button";

export { Button, buttonVariants };
