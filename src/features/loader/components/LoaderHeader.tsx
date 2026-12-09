export function LoaderHeader() {
  return (
    <header className="model-loader__header">
      <div className="model-loader__brands">
        <div className="model-loader__brand">
          <img src="./media/images/logo/header_logo.svg" width={32} height={32} alt="" />
          <span>ЦОДД</span>
        </div>
        <span className="model-loader__brand-divider" aria-hidden="true" />
        <div className="model-loader__brand">
          <img src="./media/images/logo/save_logo.svg" width={24} height={28} alt="" />
          <span>Безопасный<br />транспорт</span>
        </div>
      </div>
      <p className="model-loader__project">Интерактивный проект</p>
    </header>
  );
}
