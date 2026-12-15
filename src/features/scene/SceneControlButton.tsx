import type { ReactNode } from "react";

type SceneControlButtonProps = {
  label: string;
  active?: boolean;
  loading?: boolean;
  hidden?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function SceneControlButton({
  label,
  active = false,
  loading = false,
  hidden = false,
  onClick,
  children,
}: SceneControlButtonProps) {
  if (hidden) {
    return null;
  }

  const className = [
    "scene-controls__btn",
    active ? "is-active" : "",
    loading ? "is-loading" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
    >
      <span className="scene-controls__icon">{children}</span>
    </button>
  );
}
