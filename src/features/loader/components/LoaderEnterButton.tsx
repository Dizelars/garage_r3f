export function LoaderEnterButton({ ready, onClick }: { ready: boolean; onClick: () => void }) {
  return (
    <button type="button" className="model-loader__enter" disabled={!ready} onClick={onClick}>
      Перейти к сцене
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
        <path
          d="M3 12h17m-6-6 6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
