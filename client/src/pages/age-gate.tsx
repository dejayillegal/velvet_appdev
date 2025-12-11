import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/state/useGameStore";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, Heart, Shield } from "lucide-react";

export default function AgeGate() {
  const [isChecked, setIsChecked] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const setAgeVerified = useGameStore((s) => s.setAgeVerified);

  const handleEnter = () => {
    if (isChecked) {
      setAgeVerified(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AnimatedBackground />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <GlassCard 
          variant="neon"
          pulse={isHovering && isChecked}
          className="w-full max-w-md p-8"
        >
          {/* 18+ Symbol */}
          <motion.div 
            className="flex justify-center mb-6"
            animate={{ scale: isHovering ? 1.05 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative">
              <motion.div
                className="w-28 h-28 rounded-full border-4 border-neon-magenta flex items-center justify-center"
                animate={{
                  boxShadow: [
                    "0 0 20px hsl(328 100% 50% / 0.3)",
                    "0 0 40px hsl(328 100% 50% / 0.5)",
                    "0 0 20px hsl(328 100% 50% / 0.3)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-5xl font-bold text-neon-magenta">18+</span>
              </motion.div>
            </div>
          </motion.div>
          
          {/* Title */}
          <h1 className="text-3xl font-bold text-center mb-2 text-foreground">
            Velvet Room
          </h1>
          <p className="text-center text-muted-foreground mb-6">
            18+ Gameverse
          </p>
          
          {/* Warning */}
          <div className="flex items-start gap-3 p-4 rounded-md bg-destructive/10 border border-destructive/30 mb-6">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/80">
              This application contains adult content intended only for users 18 years of age or older. By entering, you confirm that you are of legal age in your jurisdiction.
            </p>
          </div>
          
          {/* Features */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Heart className="w-4 h-4 text-neon-magenta" />
              <span>Intimate Games</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-neon-cyan" />
              <span>Safe & Consensual</span>
            </div>
          </div>
          
          {/* Age Confirmation Checkbox */}
          <div className="flex items-center gap-3 mb-6">
            <Checkbox
              id="age-confirm"
              checked={isChecked}
              onCheckedChange={(checked) => setIsChecked(checked === true)}
              data-testid="checkbox-age-confirm"
              className="border-neon-magenta data-[state=checked]:bg-neon-magenta"
            />
            <label 
              htmlFor="age-confirm" 
              className="text-sm text-foreground cursor-pointer select-none"
            >
              I confirm that I am 18 years of age or older
            </label>
          </div>
          
          {/* Enter Button */}
          <NeonButton
            variant="magenta"
            size="lg"
            className="w-full"
            disabled={!isChecked}
            onClick={handleEnter}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            data-testid="button-enter"
          >
            <motion.span
              animate={isChecked ? { opacity: 1 } : { opacity: 0.7 }}
            >
              Enter Velvet Room
            </motion.span>
          </NeonButton>
          
          {/* Footer */}
          <p className="text-xs text-center text-muted-foreground mt-4">
            All content is original and consensual. Your privacy is protected.
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
