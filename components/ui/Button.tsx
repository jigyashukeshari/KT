"use client";

import React from "react";
import { cn } from "@/lib/utils";
import styles from "./Button.module.css";
import { motion, HTMLMotionProps } from "framer-motion";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
  href?: string;
  target?: string;
  rel?: string;
}

// Wrapping motion.button to allow animations
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", href, ...props }, ref) => {
    if (href) {
      const Link = require("next/link").default;
      return (
        <Link
          href={href}
          className={cn(
            styles.button,
            styles[variant],
            styles[size],
            className,
          )}
          {...props}
        >
          {props.children}
        </Link>
      );
    }
    return (
      <button
        ref={ref}
        className={cn(styles.button, styles[variant], styles[size], className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

// Also exporting a motion version for more complex animations if needed
export const MotionButton = motion.create(Button);
