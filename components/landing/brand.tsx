"use client";

import { motion } from "motion/react";
import { Building2 } from "lucide-react";
import { animationVariants } from "@/components/landing/animated-nav-link";

export default function Brand() {
  return (
    <motion.a
      href="/"
      className="flex items-center gap-2"
      initial={animationVariants.slideInLeft.initial}
      animate={animationVariants.slideInLeft.animate}
      transition={animationVariants.slideInLeft.transition}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg  text-primary-foreground">
        <Building2 className="h-6 w-6 text-primary" />
      </div>
      <span className="text-base font-semibold tracking-tight text-foreground">SBBN</span>
    </motion.a>
  );
}