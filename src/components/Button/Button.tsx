"use client";
import { ComponentPropsWithoutRef } from "react";
import Text from "@/components/Text/Text";

const buttonTypeStyles = {
  primary: "bg-primary text-on-primary hover:bg-primary/90 active:bg-primary/80",
  secondary:
    "bg-surface border border-outline-variant text-primary hover:bg-surface-variant active:bg-surface-variant/80",
  danger: "bg-error text-on-error hover:bg-error/90 active:bg-error/80",
  text: "bg-surface text-on-surface-variant hover:bg-surface-variant hover:text-on-surface active:bg-surface-variant/80",
};

type ButtonVariant = "primary" | "secondary" | "danger" | "text";

type ButtonOwnProps = {
  variant: ButtonVariant;
};

type ButtonProps = ButtonOwnProps & Omit<ComponentPropsWithoutRef<"button">, keyof ButtonOwnProps>;

export default function Button({ variant, children, className, ...props }: ButtonProps) {
  return (
    <button
      className={`rounded-small p-3 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${buttonTypeStyles[variant]} ${className ?? ""}`}
      {...props}
    >
      <Text type="label">{children}</Text>
    </button>
  );
}
