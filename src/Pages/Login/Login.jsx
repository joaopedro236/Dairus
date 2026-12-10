import loginRequisition from "../../Requisitions/login";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import SpecularButton from "../../MotionBits/SpecularButton";

export default function Login({ section, setSection, setErrorMessage }) {
  const { executeRecaptcha } = useGoogleReCaptcha();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!executeRecaptcha) {
      setErrorMessage("O sistema de segurança não está disponível. Atualize a página e tente novamente.");
      return;
    }

    try {
      const token = await executeRecaptcha("login");
      if (!token) {
        setErrorMessage("Não foi possível validar a segurança. Tente novamente.");
        return;
      }
      const formData = Object.fromEntries(new FormData(e.target));
      await loginRequisition(token, formData, setErrorMessage);
    } catch {
      setErrorMessage("Não foi possível validar a segurança. Tente novamente.");
    }
  };
  return (
    <>
      <section
        className={`login CreateAccount w-full min-h-screen ${section === "login" ? "flex" : "hidden"} flex-col items-center justify-center gap-3`}
      >
        <header className="flex flex-col items-center justify-center text-center">
          <h1>Login</h1>
          <p className="text-gray text-center  text-sm">
            Faça login para ter acesso a sua conta e aproveitar todos os
            recursos!
          </p>
        </header>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col items-center justify-center gap-4"
        >
          <label htmlFor="email">Seu Email</label>
          <input
            type="email"
            name="email"
            id="email"
            placeholder="Digite seu email"
            required
          />
          <label htmlFor="password">Sua Senha</label>
          <input
            type="password"
            name="password"
            id="password"
            placeholder="Digite sua senha"
            required
          />
          <SpecularButton size="md" type="submit">Enviar</SpecularButton>
        </form>
        <p className="text-ltt">
          Você não tem uma conta?{" "}
          <span
            onClick={() => setSection("createAccount")}
            className="text-blue-500 text-ltt hover:underline cursor-pointer"
          >
            Crie uma
          </span>
        </p>
        <p className="text-xs text-gray-500 text-center">
          Protegido pelo reCAPTCHA. Aplicam-se a
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="text-blue-500"> Política de Privacidade </a>
          e os
          <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="text-blue-500"> Termos de Serviço </a>
          do Google.
        </p>
      </section>
    </>
  );
}
