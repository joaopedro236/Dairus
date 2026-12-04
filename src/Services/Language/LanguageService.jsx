
import { useState } from "react";
import { weave } from "lingoweave";

export default function LanguageSelector() {
  const [locale, setLocale] = useState("pt-BR");
  const [loading, setLoading] = useState(false);

  async function changeLanguage(lang) {
    setLoading(true);

    try {
      await weave({ to: lang });
      setLocale(lang);
    } catch (error) {
      console.error("Erro ao traduzir:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <select
      value={locale}
      disabled={loading}
      className="translatorSelect"
      onChange={(e) => changeLanguage(e.target.value)}
    >
      <option value="pt-BR">Português</option>
      <option value="en">English</option>
      <option value="es">Español</option>
      <option value="fr">Français</option>
    </select>
  );
}
