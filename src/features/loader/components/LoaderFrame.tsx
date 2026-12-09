import type { ReactNode } from "react";

const corners = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;

export function LoaderFrame({ children }: { children: ReactNode }) {
  return (
    <div className="model-loader__viewport">
      <div className="model-loader__frame">
        {corners.map((corner) => (
          <svg
            key={corner}
            className={`model-loader__corner model-loader__corner--${corner}`}
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <path d="M.5 28V14.5L14.5.5H28" stroke="currentColor" />
          </svg>
        ))}
        {children}
      </div>
    </div>
  );
}
