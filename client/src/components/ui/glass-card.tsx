import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "elevated" | "neon" | "neon-cyan";
  glow?: boolean;
  pulse?: boolean;
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = "default", glow = false, pulse = false, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn(
          "relative rounded-lg backdrop-blur-[20px] border",
          "bg-white/5 border-white/10",
          variant === "elevated" && "bg-white/8 border-white/15 shadow-glass",
          variant === "neon" && "border-neon-magenta/50 shadow-neon",
          variant === "neon-cyan" && "border-neon-cyan/50 shadow-neon-cyan",
          glow && "shadow-neon",
          pulse && "animate-pulse-neon",
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";

export { GlassCard };
