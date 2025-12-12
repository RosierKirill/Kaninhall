import { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "ghost";

type ButtonProps = {
  variant?: ButtonVariant;
  isLoading?: boolean;
  fullWidth?: boolean;
  loadingText?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-400 focus-visible:ring-emerald-300 focus-visible:ring-offset-black dark:bg-emerald-500 dark:text-black",
  ghost:
    "border border-emerald-900/40 bg-transparent text-emerald-200 hover:border-emerald-500/50 hover:text-emerald-100 focus-visible:ring-emerald-400 focus-visible:ring-offset-black",
};

export function Button({
  children,
  className,
  variant = "primary",
  isLoading = false,
  fullWidth = false,
  loadingText = "Loading…",
  ...rest
}: ButtonProps) {
  const classes = [
    baseClasses,
    variantClasses[variant],
    fullWidth ? "w-full" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={classes} disabled={isLoading || rest.disabled} {...rest}>
      {isLoading ? loadingText : children}
    </button>
  );
}

export default Button;
