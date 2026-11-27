import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "neon" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-all duration-300 select-none disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-prime-400 to-prime-600 text-white shadow-[0_10px_40px_-12px_rgb(99_102_241/0.9),inset_0_1px_0_rgb(255_255_255/0.25)] hover:shadow-[0_14px_50px_-10px_rgb(99_102_241/1),inset_0_1px_0_rgb(255_255_255/0.3)] hover:brightness-110 active:scale-[0.98]",
  neon: "border border-aqua-400/60 bg-aqua-400/[0.06] text-aqua-300 shadow-[0_0_30px_-10px_rgb(45_226_200/0.7)] hover:border-aqua-300 hover:bg-aqua-400/[0.12] hover:text-white active:scale-[0.98]",
  outline: "border border-white/15 bg-white/[0.03] text-white hover:border-white/30 hover:bg-white/[0.07] active:scale-[0.98]",
  ghost: "text-slate-300 hover:bg-white/[0.06] hover:text-white",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<
  ComponentProps<typeof Link>,
  "href" | "className" | "children"
>) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: { variant?: Variant; size?: Size } & ComponentProps<"button">) {
  return <button className={buttonClass(variant, size, className)} {...rest} />;
}
