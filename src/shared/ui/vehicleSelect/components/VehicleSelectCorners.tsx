const corners = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;

export function VehicleSelectCorners() {
  return (
    <div className="vehicle-select__corners" aria-hidden="true">
      {corners.map((corner) => (
        <svg
          key={corner}
          className={`vehicle-select__corner vehicle-select__corner--${corner}`}
          viewBox="0 0 28 28"
          fill="none"
        >
          <path d="M1 28V12L12 1H28" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      ))}
    </div>
  );
}
