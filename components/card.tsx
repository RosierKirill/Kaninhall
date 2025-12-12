import { ReactNode } from "react";

type CardProps = {
  title: string;
  description: string;
  badge?: string;
  href?: string;
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
};

export function Card({
  title,
  description,
  badge,
  href,
  footer,
  onClick,
  className,
}: CardProps) {
  const clickable = typeof onClick === "function";
  const classes = [
    "group relative overflow-hidden rounded-2xl border border-emerald-800/60 bg-gradient-to-b from-black to-zinc-950 p-5 shadow-[0_0_0_1px_rgba(16,185,129,0.1)] transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
    clickable ? "cursor-pointer" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={classes}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold leading-tight text-emerald-200 group-hover:text-emerald-100">
          {title}
        </h2>
        {badge ? (
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            {badge}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-sm text-emerald-100/80">{description}</p>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition hover:translate-x-0.5 hover:text-emerald-200"
        >
          Read more
          <span aria-hidden="true">→</span>
        </a>
      ) : null}

      {footer ? <div className="mt-4 text-emerald-100">{footer}</div> : null}
    </article>
  );
}

export default Card;
