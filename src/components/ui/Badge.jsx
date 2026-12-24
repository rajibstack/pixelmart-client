"use client";

const VARIANT_CLASSES = {
  default: "border-primary/30 bg-primary text-primary-foreground",
  secondary: "border-border bg-secondary text-foreground",
  destructive: "border-destructive/30 bg-destructive/15 text-destructive",
  success: "border-emerald-500/30 bg-emerald-500/15 text-emerald-700",
  warning: "border-amber-500/30 bg-amber-500/15 text-amber-700",
  outline: "border-border bg-transparent text-foreground",
};

export function Badge({
  children,
  label,
  variant = "secondary",
  className = "",
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary;
  const content = children ?? label;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${variantClass} ${className}`}
    >
      {content}
    </span>
  );
}