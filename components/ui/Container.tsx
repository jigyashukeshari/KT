import React from "react";
import { cn } from "@/lib/utils";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, ...props }, ref) => {
    // Uses the global .container class defined in globals.css
    return <div ref={ref} className={cn("container", className)} {...props} />;
  },
);
Container.displayName = "Container";
