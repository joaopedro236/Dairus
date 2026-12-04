import "./alert.css";
import { useEffect } from "react";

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

      if (!Number.isFinite(lastReloadAt) || Date.now() - lastReloadAt > 30000) {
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
    <div className="alert bg-alert flex flex-col gap-1">
      <h1>Alerta de Error</h1>
      <p className="text-sm">{message}</p>
    </div>
  );
}