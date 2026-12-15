import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import "@google/model-viewer";
import { ArIcon, LoaderIcon } from "features/scene/sceneControlIcons";

type ArButtonProps = {
  arSrc: string;
  qrSrc: string;
};

type PopupName = "qr" | "support" | null;

export function ArButton({ arSrc, qrSrc }: ArButtonProps) {
  const viewerRef = useRef<ModelViewerElement>(null);
  const [loading, setLoading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [popup, setPopup] = useState<PopupName>(null);
  const [qrVisibility, setQrVisibility] = useState<"hidden" | "visible">("hidden");
  const [supportVisibility, setSupportVisibility] = useState<"hidden" | "visible">("hidden");
  const scrollPosition = useRef(0);

  const lockScroll = () => {
    scrollPosition.current = window.scrollY;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollPosition.current}px`;
    document.body.style.width = "100%";
  };

  const unlockScroll = () => {
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("position");
    document.body.style.removeProperty("top");
    document.body.style.removeProperty("width");
    window.scrollTo(0, scrollPosition.current);
  };

  const openPopup = (name: Exclude<PopupName, null>) => {
    setHidden(true);
    setPopup(name);
    if (name === "qr") {
      setQrVisibility("visible");
    } else {
      setSupportVisibility("visible");
    }
    lockScroll();
  };

  const closePopup = () => {
    setPopup(null);
    setHidden(false);
    window.setTimeout(() => {
      setQrVisibility("hidden");
      setSupportVisibility("hidden");
    }, 450);
    unlockScroll();
  };

  const handleClick = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    const viewer = viewerRef.current;
    if (viewer?.canActivateAR) {
      viewer.activateAR();
      window.setTimeout(() => {
        setLoading(false);
      }, 5000);
      return;
    }

    setLoading(false);
    if (window.innerWidth < 1200) {
      openPopup("support");
      return;
    }
    openPopup("qr");
  };

  const buttonClass = [
    "scene-controls__btn",
    loading ? "is-loading" : "",
    hidden ? "is-hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <button
        type="button"
        className={buttonClass}
        aria-label="Дополненная реальность"
        title="AR"
        onClick={handleClick}
      >
        <span className="scene-controls__icon">
          {loading ? <LoaderIcon /> : <ArIcon />}
        </span>
      </button>

      {createPortal(
        <>
          <div
            className={popup === "qr" ? "qrCode-popup popup_design active" : "qrCode-popup popup_design"}
            style={{ visibility: qrVisibility }}
          >
            <div className="qrCode-popup_wrapper popup_wrapper">
              <p className="title">Дополненная реальность</p>
              <img className="qr_code" src={qrSrc} alt="QR-код" />
              <p className="description">Наведите камеру на&nbsp;QR-код.</p>
              <div className="closeButton" onClick={closePopup}>Закрыть</div>
            </div>
          </div>

          <div
            className={popup === "support" ? "arSupport-popup popup_design active" : "arSupport-popup popup_design"}
            style={{ visibility: supportVisibility }}
          >
            <div className="arSupport-popup_wrapper popup_wrapper">
              <p className="title">Откройте страницу в&nbsp;браузере</p>
              <p className="description">
                В&nbsp;данный момент Telegram не&nbsp;поддерживает дополненную реальность. Откройте сайт в&nbsp;вашем браузере по&nbsp;умолчанию, чтобы перейти к&nbsp;просмотру модели в&nbsp;AR
              </p>
              <div className="closeButton" onClick={closePopup}>Закрыть</div>
            </div>
          </div>

          <model-viewer
            ref={viewerRef}
            id="pageWithModel"
            className="google_viewer"
            camera-controls
            ar
            ar-modes="scene-viewer webxr quick-look"
            src={arSrc}
            alt="AR 3D-model"
          />
        </>,
        document.body,
      )}
    </>
  );
}
