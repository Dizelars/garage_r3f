import { useRef, useState, type UIEvent } from "react";
import "./projectScreenshots.css";

export type ProjectScreenshot = {
  src: string;
  alt: string;
};

function ScreenshotArrow({
  direction,
  active,
  onClick,
}: {
  direction: "previous" | "next";
  active: boolean;
  onClick: () => void;
}) {
  const previous = direction === "previous";
  return (
    <button
      type="button"
      className="project-screenshots__arrow"
      aria-label={previous ? "Предыдущий скриншот" : "Следующий скриншот"}
      tabIndex={active ? undefined : -1}
      onClick={onClick}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d={previous ? "m10 3-5 5 5 5" : "m6 3 5 5-5 5"} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function ProjectScreenshots({
  screenshots,
  active,
}: {
  screenshots: readonly ProjectScreenshot[];
  active: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = screenshots.length;

  const showScreenshot = (index: number): void => {
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTo({ left: index * viewport.clientWidth });
    }
  };

  const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>): void => {
    const { scrollLeft, clientWidth } = currentTarget;
    if (clientWidth > 0) {
      const index = Math.max(0, Math.min(count - 1, Math.round(scrollLeft / clientWidth)));
      setActiveIndex(index);
    }
  };

  return (
    <section className="project-screenshots" aria-label="Скриншоты сайта проекта">
      <div
        ref={viewportRef}
        className="project-screenshots__viewport"
        onScroll={handleScroll}
        tabIndex={-1}
      >
        {screenshots.map(({ src, alt }, index) => (
          <img
            key={src}
            className="project-screenshots__image"
            src={src}
            alt={alt}
            aria-hidden={index !== activeIndex}
            loading={index === 0 ? undefined : "lazy"}
            decoding="async"
            draggable={false}
          />
        ))}
      </div>
      {count > 1 ? (
        <div className="project-screenshots__controls">
          <ScreenshotArrow
            direction="previous"
            active={active}
            onClick={() => showScreenshot((activeIndex + count - 1) % count)}
          />
          <div className="project-screenshots__indicators">
            {screenshots.map(({ src }, index) => (
              <button
                key={src}
                type="button"
                className="project-screenshots__indicator"
                aria-label={`Скриншот ${index + 1} из ${count}`}
                aria-current={index === activeIndex ? "true" : undefined}
                tabIndex={active ? undefined : -1}
                onClick={() => showScreenshot(index)}
              />
            ))}
          </div>
          <ScreenshotArrow
            direction="next"
            active={active}
            onClick={() => showScreenshot((activeIndex + 1) % count)}
          />
        </div>
      ) : null}
    </section>
  );
}
