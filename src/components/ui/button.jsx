const variantClasses = {
  primary:
    "text-white bg-[image:var(--brand-gradient)] shadow-sm hover:opacity-95",
  secondary:
    "bg-secondary text-foreground border border-border hover:bg-accent/70",
  ghost:
    "bg-transparent text-muted-foreground hover:text-foreground hover:bg-secondary",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius)] px-4 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}