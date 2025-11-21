import * as React from "react";
import { cn } from "@/lib/utils";

// Note: I am not using radix-ui/react-slot or class-variance-authority yet as they were not in the plan,
// but for a premium button I should probably stick to a simpler implementation first or add them if needed.
// Actually, for a "premium" feel, I will implement a custom button component without extra deps for now to keep it simple but beautiful.

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "outline";
    size?: "sm" | "md" | "lg";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        const variants = {
            primary:
                "bg-white text-black hover:bg-zinc-200 border border-transparent shadow-sm",
            secondary:
                "bg-zinc-800 text-white hover:bg-zinc-700 border border-zinc-700",
            ghost: "bg-transparent text-zinc-400 hover:text-white hover:bg-zinc-800",
            outline:
                "bg-transparent text-white border border-zinc-700 hover:bg-zinc-800",
        };

        const sizes = {
            sm: "h-8 px-3 text-xs",
            md: "h-10 px-4 text-sm",
            lg: "h-12 px-6 text-base",
        };

        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50",
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button };
