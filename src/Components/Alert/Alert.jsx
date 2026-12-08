
import { useEffect } from "react";
import SwipeToast from "../../MotionBits/SwipeToast";

export default function Alert({ setErrorMessage, errorMessage }) {
  const message =
    typeof errorMessage === "string"
      ? errorMessage
      : errorMessage?.message ?? "";

  useEffect(() => {
    if (!message) return;

    if (
      message.toLowerCase().includes(
        "ssl connection has been closed unexpectedly"
      )
    ) {
      const reloadKey = "sslReloaded";
      const lastReloadAt = Number(sessionStorage.getItem(reloadKey));

      if (
        !Number.isFinite(lastReloadAt) ||
        Date.now() - lastReloadAt > 30000
      ) {
        sessionStorage.setItem(reloadKey, String(Date.now()));
        window.location.reload();
      }

      return;
    }

    const timer = setTimeout(() => {
      setErrorMessage("");
      sessionStorage.removeItem("sslReloaded");
    }, 10000);

    return () => clearTimeout(timer);
  }, [message, setErrorMessage]);

  if (!message) return null;

  return (
    <SwipeToast
      open={!!message}
      onClose={() => setErrorMessage("")}
      title="Alerta de Erro"
      description={message}
      background="#27272a"
      color="#f5f5f5"
      fuseColor="#ef4444"
      width={356}
      radius={12}
      slideMs={400}
      settleBounce={0.2}
      swipeDistance={40}
      duration={10000}
      fuse="bottom"
      pauseOnHover
      closeButton
    />
  );
}