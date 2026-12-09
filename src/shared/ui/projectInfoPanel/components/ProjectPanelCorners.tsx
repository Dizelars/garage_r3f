const corners = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;

export function ProjectPanelCorners() {
  return (
    <div className="project-info-panel__corners" aria-hidden="true">
      {corners.map((corner) => (
        <svg
          key={corner}
          className={`project-info-panel__corner project-info-panel__corner--${corner}`}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M.5 24V10.5L10.5.5H24" stroke="currentColor" />
        </svg>
      ))}
    </div>
  );
}
