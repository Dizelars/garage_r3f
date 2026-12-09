import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
import { ProjectPanelCorners } from "./components/ProjectPanelCorners";
import { ProjectScreenshots, type ProjectScreenshot } from "./components/ProjectScreenshots";
import "./projectInfoPanel.css";

export type ProjectInfo = {
  id: string;
  title: string;
  description: string;
  href: string;
  screenshots?: readonly ProjectScreenshot[];
};

export function ProjectInfoPanel({
  project,
  onClose,
  desktopPosterLeft,
}: {
  project: ProjectInfo | null;
  onClose: (() => void) | null;
  desktopPosterLeft?: string;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = project !== null && onClose !== null;
  const style: CSSProperties & { "--panel-poster-left"?: string } = {
    "--panel-poster-left": desktopPosterLeft,
  };

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    const previousFocus = document.activeElement;
    const panel = panelRef.current;
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && panel?.contains(active)) {
        active.blur();
        if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
          previousFocus.focus({ preventScroll: true });
        }
      }
    };
  }, [open]);

  return (
    <aside
      ref={panelRef}
      className={`project-info-panel${open ? " project-info-panel--open" : ""}`}
      style={style}
      aria-labelledby={titleId}
      aria-hidden={!open}
    >
      <ProjectPanelCorners />
      {project ? (
        <div className="project-info-panel__content">
          <header className="project-info-panel__header">
            <p className="project-info-panel__label">О проекте</p>
            <button
              ref={closeRef}
              type="button"
              className="project-info-panel__close"
              aria-label="Закрыть панель проекта"
              tabIndex={open ? undefined : -1}
              onClick={onClose ?? undefined}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <div className="project-info-panel__summary">
            <h2 id={titleId} className="project-info-panel__title">{project.title}</h2>
            {project.screenshots?.length ? (
              <ProjectScreenshots key={project.id} screenshots={project.screenshots} active={open} />
            ) : null}
            <p className="project-info-panel__description">{project.description}</p>
          </div>
          <a
            className="project-info-panel__link"
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={open ? undefined : -1}
          >
            Посетить проект
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4.5 13.5l9-9m-7 0h7v7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      ) : null}
    </aside>
  );
}
