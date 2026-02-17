"use client"

import type React from "react"
import { motion, type HTMLMotionProps } from "motion/react"
import { cn } from "@/lib/utils"

export const animationVariants = {
  slideInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  slideInTop: {
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  slideInBottom: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
} as const

export type AnimationVariant = keyof typeof animationVariants

export interface AnimatedNavLinkProps
  extends Omit<HTMLMotionProps<"a">, "initial" | "animate" | "transition" | "variants" | "onClick"> {
  href: string
  altHref?: string
  label: string
  index?: number
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string, label: string) => void
  className?: string
  activeClassName?: string
  isActive?: boolean
  animationDelay?: number
  animationDuration?: number
  variant?: AnimationVariant
}

export function AnimatedNavLink({
  href,
  label,
  index = 0,
  onClick,
  className,
  activeClassName,
  isActive = false,
  animationDelay = 0.1,
  animationDuration = 0.5,
  variant = "slideInTop",
  ...props
}: AnimatedNavLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e, href, label)
    }
  }

  const selectedVariant = animationVariants[variant]
  const customTransition = {
    ...selectedVariant.transition,
    duration: animationDuration,
    delay: animationDelay + index * 0.1,
  }

  return (
    <motion.a
      href={href}
      onClick={handleClick}
      className={cn(
        "group relative overflow-hidden text-sm font-medium text-muted-foreground transition-colors hover:text-primary",
        isActive && activeClassName,
        className,
      )}
      initial={selectedVariant.initial}
      animate={selectedVariant.animate}
      transition={customTransition}
      {...props}
    >
      {label}
      <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-primary transition-all duration-300 ease-out group-hover:w-full" />
    </motion.a>
  )
}