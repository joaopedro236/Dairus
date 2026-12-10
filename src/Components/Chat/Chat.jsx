import { useEffect, useRef, useState } from "react";

export default function Chat({ currentUserId, recipientUserId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("connecting");
  const socketRef = useRef(null);

  useEffect(() => {
    const userId = String(currentUserId);
    const roomId = [userId, String(recipientUserId)].sort().join("_");
    const apiUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, "");
    const socketUrl = `${apiUrl.replace(/^http/, "ws")}/chat/${encodeURIComponent(roomId)}/${encodeURIComponent(userId)}`;
    const socket = new WebSocket(socketUrl);
    socketRef.current = socket;

    socket.onopen = () => setStatus("connected");
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (typeof data?.message === "string" && data.user) {
          setMessages((current) => [...current, data]);
        }
      } catch {
        setStatus("error");
      }
    };
    socket.onerror = () => setStatus("error");
    socket.onclose = () => {
      if (socketRef.current === socket) socketRef.current = null;
      setStatus((current) => current === "error" ? current : "closed");
    };

    return () => {
      socketRef.current = null;
      socket.close();
    };
  }, [currentUserId, recipientUserId]);

  const sendMessage = (event) => {
    event.preventDefault();
    const message = draft.trim();
    const socket = socketRef.current;
    if (!message || !socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(message);
    setMessages((current) => [
      ...current,
      { user: String(currentUserId), message }
    ]);
    setDraft("");
  };

  const statusText = {
    connecting: "Conectando...",
    connected: "Conectado",
    closed: "Conexão encerrada",
    error: "Não foi possível conectar ao chat"
  }[status];

  return (
    <section className="mt-4 flex w-full flex-col gap-3 rounded-xl border border-gray-300 p-4">
      <header className="flex items-center justify-between gap-3">
        <p className="font-semibold">Chat · {statusText}</p>
        <button type="button" onClick={onClose} aria-label="Fechar chat">Fechar</button>
      </header>
      <div className="flex max-h-64 min-h-32 flex-col gap-2 overflow-y-auto">
        {messages.map((item, index) => (
          <p key={`${item.user}-${index}`}>
            <strong>{String(item.user) === String(currentUserId) ? "Você" : "Pessoa"}:</strong> {item.message}
          </p>
        ))}
        {!messages.length && <p className="text-gray">Envie uma mensagem para começar.</p>}
      </div>
      <form className="flex gap-2" onSubmit={sendMessage}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Digite uma mensagem"
          aria-label="Mensagem"
        />
        <button
          type="submit"
          disabled={status !== "connected" || !draft.trim()}
        >
          Enviar
        </button>
      </form>
    </section>
  );
}
