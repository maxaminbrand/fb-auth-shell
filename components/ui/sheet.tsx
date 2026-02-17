"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({
  className,
  children,
  side = "right",
  title,
  ...props
}: React.ComponentPropsWithoutRef<typeof Dialog.Content> & {
  side?: "left" | "right" | "top" | "bottom";
  title: string; // required to satisfy Radix Title requirement
}) {
  const sideClasses =
    side === "left"
      ? "inset-y-0 left-0 w-[88vw] max-w-sm border-r"
      : side === "right"
      ? "inset-y-0 right-0 w-[88vw] max-w-sm border-l"
      : side === "top"
      ? "inset-x-0 top-0 h-auto border-b"
      : "inset-x-0 bottom-0 h-auto border-t";

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Dialog.Content
        className={cn(
          "fixed z-50 bg-card text-card-foreground shadow-xl outline-none",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          side === "left"
            ? "data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left"
            : side === "right"
            ? "data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right"
            : side === "top"
            ? "data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top"
            : "data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
          "rounded-none border-border/70 p-6",
          sideClasses,
          className
        )}
        {...props}
      >
        <Dialog.Title className="sr-only">{title}</Dialog.Title>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}