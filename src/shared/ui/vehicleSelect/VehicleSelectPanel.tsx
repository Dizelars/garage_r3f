import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import type { ModelId } from "entities/model/pages";
import { fleetVehicles, getFleetIndex, type FleetVehicle } from "entities/model/fleet";
import { VehicleSelectCorners } from "./components/VehicleSelectCorners";
import "./vehicleSelectPanel.css";

export const vehicleSelectCanvas = { width: 1280, height: 720 } as const;

/** Кол-во колонок: укладываем примерно в 2 ряда (макс. 6 в ряд). */
function getOutfitColumns(count: number): number {
  if (count <= 1) {
    return 1;
  }
  if (count <= 6) {
    return count;
  }
  return Math.min(6, Math.ceil(count / 2));
}

function SpecIcon({ label }: { label: string }): ReactElement {
  const key = label.toLowerCase();
  if (key.includes("мощн")) {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M9 2.5 4.5 10h3.2L6.8 15.5 13.5 8H10L9 2.5Z" stroke="currentColor" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.includes("привод") || key.includes("тип")) {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="5" cy="13" r="2.2" stroke="currentColor" />
        <circle cx="13" cy="13" r="2.2" stroke="currentColor" />
        <path d="M5 10.8V7.5h8v3.3M7.2 7.5V5.2h3.6v2.3" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes("экипаж") || key.includes("запас")) {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="6" r="2.4" stroke="currentColor" />
        <path d="M4.2 14.5c.7-2.4 2.4-3.6 4.8-3.6s4.1 1.2 4.8 3.6" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="11" height="9" rx="1" stroke="currentColor" />
      <path d="M6 5V3.8h6V5M7.5 8.5h3M7.5 11h3" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
}

export function VehicleSelectPanel({
  open,
  initialId,
  onClose,
  onCall,
}: {
  open: boolean;
  initialId: ModelId;
  onClose: () => void;
  onCall: (id: ModelId) => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(() => getFleetIndex(initialId));
  const vehicle: FleetVehicle = fleetVehicles[index] ?? fleetVehicles[0];
  const total = fleetVehicles.length;
  const outfitColumns = getOutfitColumns(vehicle.outfit.length);
  const outfitStyle = {
    "--vs-outfit-cols": String(outfitColumns),
  } as CSSProperties;

  useEffect(() => {
    if (open) {
      setIndex(getFleetIndex(initialId));
    }
  }, [open, initialId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.load();
    if (open) {
      void video.play().catch(() => undefined);
      return;
    }
    video.pause();
  }, [open, vehicle.previewVideoSrc]);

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

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => (current - 1 + total) % total);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => (current + 1) % total);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, total]);

  const tabIndex = open ? undefined : -1;

  return (
    <section
      ref={panelRef}
      className={`vehicle-select${open ? " vehicle-select--open" : ""}`}
      aria-labelledby={titleId}
      aria-hidden={!open}
    >
      <header className="vehicle-select__header">
        <div className="vehicle-select__brand">
          <img
            className="vehicle-select__logo"
            src="media/images/logo/header_logo.svg"
            width={28}
            height={28}
            alt=""
          />
          <h1 id={titleId} className="vehicle-select__heading">Выбор транспорта</h1>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="vehicle-select__close"
          aria-label="Закрыть выбор транспорта"
          tabIndex={tabIndex}
          onClick={onClose}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <ul className="vehicle-select__fleet" role="list">
        {fleetVehicles.map((item, itemIndex) => {
          const activeItem = itemIndex === index;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`vehicle-select__fleet-btn${activeItem ? " vehicle-select__fleet-btn--active" : ""}`}
                aria-label={item.name}
                aria-pressed={activeItem}
                tabIndex={tabIndex}
                onClick={() => setIndex(itemIndex)}
              >
                <span className="vehicle-select__fleet-thumb">
                  <img src={item.thumbSrc} alt="" loading="lazy" decoding="async" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="vehicle-select__stage">
        <VehicleSelectCorners />
        <div key={vehicle.id} className="vehicle-select__layout vehicle-select__swap">
          <div className="vehicle-select__col vehicle-select__col--info">
            <div className="vehicle-select__copy">
              <p className="vehicle-select__service">{vehicle.service}</p>
              <h2 className="vehicle-select__title">{vehicle.name}</h2>

              <div className="vehicle-select__block">
                <p className="vehicle-select__tag">Задача</p>
                <p className="vehicle-select__task">{vehicle.task}</p>
              </div>

              <div className="vehicle-select__block">
                <p className="vehicle-select__tag">Экипировка</p>
                <ul className="vehicle-select__outfit" style={outfitStyle}>
                  {vehicle.outfit.map((item) => (
                    <li className="vehicle-select__outfit-item" key={`${vehicle.id}-${item.src}-${item.label}`}>
                      <div className="vehicle-select__outfit-icon">
                        <img src={item.src} alt="" loading="lazy" decoding="async" />
                      </div>
                      <span className="vehicle-select__outfit-label">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <ul className="vehicle-select__specs">
                {vehicle.specs.map((spec) => (
                  <li className="vehicle-select__spec" key={`${vehicle.id}-${spec.label}`}>
                    <span className="vehicle-select__spec-icon">
                      <SpecIcon label={spec.label} />
                    </span>
                    <span className="vehicle-select__spec-copy">
                      <p className="vehicle-select__spec-label">{spec.label}</p>
                      <p className="vehicle-select__spec-value">{spec.value}</p>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="vehicle-select__actions">
              <button
                type="button"
                className="vehicle-select__cta"
                tabIndex={tabIndex}
                onClick={() => onCall(vehicle.id)}
              >
                Вызвать патруль
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 13.5 13.5 4.5m-7 0h7v7"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="vehicle-select__col vehicle-select__col--visual">
            <div className="vehicle-select__preview">
              <video
                ref={videoRef}
                className="vehicle-select__preview-video"
                src={vehicle.previewVideoSrc}
                poster={vehicle.previewSrc}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
              />

              <div className="vehicle-select__pager">
                <div className="vehicle-select__pager-row">
                  <button
                    type="button"
                    className="vehicle-select__pager-btn"
                    aria-label="Предыдущий транспорт"
                    tabIndex={tabIndex}
                    onClick={() => setIndex((current) => (current - 1 + total) % total)}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="M8.5 3 4.5 7l4 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <p className="vehicle-select__pager-count">
                    {index + 1}
                    {" / "}
                    {total}
                  </p>
                  <button
                    type="button"
                    className="vehicle-select__pager-btn"
                    aria-label="Следующий транспорт"
                    tabIndex={tabIndex}
                    onClick={() => setIndex((current) => (current + 1) % total)}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="m5.5 3 4 4-4 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <div className="vehicle-select__pager-bar" aria-hidden="true">
                  {fleetVehicles.map((item, itemIndex) => (
                    <span
                      key={item.id}
                      className={`vehicle-select__pager-seg${itemIndex === index ? " vehicle-select__pager-seg--active" : ""}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
