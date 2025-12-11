import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface NeonButtonProps extends HTMLMotionProps<"button"> {
  variant?: "magenta" | "cyan" | "ghost";
  size?: "sm" | "md" | "lg";
  glow?: boolean;
}

const NeonButton = forwardRef<HTMLButtonElement, NeonButtonProps>(
  ({ className, variant = "magenta", size = "md", glow = true, children, disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        disabled={disabled}
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        className={cn(
          "relative font-semibold rounded-md transition-all duration-200",
          "flex items-center justify-center gap-2",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          size === "sm" && "px-4 py-2 text-sm",
          size === "md" && "px-6 py-3 text-base",
          size === "lg" && "px-8 py-4 text-lg",
          variant === "magenta" && [
            "bg-neon-magenta text-white",
            glow && "shadow-neon hover:shadow-neon-intense",
          ],
          variant === "cyan" && [
            "bg-neon-cyan text-black",
            glow && "shadow-neon-cyan",
          ],
          variant === "ghost" && [
            "bg-white/5 text-foreground border border-white/20",
            "hover:bg-white/10 hover:border-white/30",
          ],
          className
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);
NeonButton.displayName = "NeonButton";

export { NeonButton };
