import type { ComponentProps } from "react";

function lookClassName(selected: boolean, count: number | undefined) {
  if (selected) return "border-primary-dim-border bg-primary-dim text-primary";
  if (count === undefined) return "border-border text-fg-secondary hover:border-border-hover hover:text-fg";
  if (count === 0) return "border-transparent text-fg-secondary";
  return "border-border-hover bg-border text-fg";
}

// 여러 선택지를 줄바꿈하며 늘어놓고 켜고 끈다. count를 주면 골랐을 때 남는 결과 수를 보여 주고, 0이면 누를 수 없게 한다
export function Chip({
  selected,
  count,
  disabled = false,
  className = "",
  children,
  ...rest
}: ComponentProps<"button"> & { selected: boolean; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled || (!selected && count === 0)}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-40 ${lookClassName(selected, count)} ${className}`}
      {...rest}
    >
      {children}
      {!selected && !!count && <span className="text-xs text-fg-secondary">{count}</span>}
    </button>
  );
}
