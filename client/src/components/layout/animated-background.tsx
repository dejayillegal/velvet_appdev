import { motion, useReducedMotion } from "framer-motion";

export function AnimatedBackground() {
  const prefersReducedMotion = useReducedMotion();
  
  const animationTransition = prefersReducedMotion 
    ? { duration: 0 } 
    : { duration: 20, repeat: 2, ease: "easeInOut" as const };
    
  const secondaryTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 25, repeat: 2, ease: "easeInOut" as const };
    
  const tertiaryTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 15, repeat: 2, ease: "easeInOut" as const };

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a0b2e] via-[#0f0620] to-[#1a0b2e]" />
      
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(328 100% 50% / 0.4) 0%, transparent 70%)",
          left: "10%",
          top: "20%",
        }}
        animate={prefersReducedMotion ? {} : {
          x: [0, 100, 0],
          y: [0, -50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={animationTransition}
      />
      
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, hsl(174 100% 42% / 0.4) 0%, transparent 70%)",
          right: "10%",
          bottom: "20%",
        }}
        animate={prefersReducedMotion ? {} : {
          x: [0, -80, 0],
          y: [0, 60, 0],
          scale: [1, 1.3, 1],
        }}
        transition={secondaryTransition}
      />
      
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-25"
        style={{
          background: "radial-gradient(circle, hsl(270 80% 60% / 0.3) 0%, transparent 70%)",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
        animate={prefersReducedMotion ? {} : {
          scale: [1, 1.5, 1],
          opacity: [0.25, 0.15, 0.25],
        }}
        transition={tertiaryTransition}
      />
      
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
      
      <div 
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)",
        }}
      />
    </div>
  );
}
