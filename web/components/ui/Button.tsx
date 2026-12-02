import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "brand" | "secondary" | "danger" | "court";
export type ButtonSize = "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-200 ease-out-soft active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:shadow-accent",
  brand: "bg-brand-strong text-bg hover:opacity-90",
  secondary: "border border-line bg-panel text-text hover:border-steel",
  danger: "bg-bad text-bg hover:opacity-90",
  court: "bg-court text-bg hover:opacity-90",
};

const sizes: Record<ButtonSize, string> = {
  lg: "h-12 px-6 text-[15px]",
  sm: "h-10 px-4 text-[14px]",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "lg", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type LinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize; children: ReactNode };

export function ButtonLink({ variant, size, className = "", ...rest }: LinkProps) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

type BtnProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className = "", type = "button", ...rest }: BtnProps) {
  return <button type={type} {...rest} className={buttonClass(variant, size, className)} />;
}
