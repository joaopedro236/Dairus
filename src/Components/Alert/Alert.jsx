import "./alert.css";
import { useEffect } from "react";

export default function Alert({ setErrorMessage, errorMessage }) {

  useEffect(() => {
    if (!errorMessage) return;

    if (errorMessage === "SSL connection has been closed unexpectedly") {
      const alreadyReloaded = sessionStorage.getItem("sslReloaded");

      if (!alreadyReloaded) {
        sessionStorage.setItem("sslReloaded", "true");
        window.location.reload();
      }

      return;
    }

    const timer = setTimeout(() => {
      setErrorMessage("");
      sessionStorage.removeItem("sslReloaded");
    }, 10000);

    return () => clearTimeout(timer);

  }, [errorMessage, setErrorMessage]);

  if (!errorMessage) return null;

  return (
    <div className="alert bg-alert flex flex-col gap-1">
      <h1>Alerta de Error</h1>
      <p className="text-sm">{errorMessage}</p>
    </div>
  );
}