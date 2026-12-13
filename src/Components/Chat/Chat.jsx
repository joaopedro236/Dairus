import { useEffect, useLayoutEffect, useRef, useState } from "react";
import hiddenPhoto from "../../assets/no-profile-picture-icon.webp";
import "./chat.css";
import cryptMessage from "@/cryptography/crypt";
import decryptionMessage from "@/decryption/decryption";
export default function Chat({
  section,
  currentUserId,
  recipientUserId,
  recipientName,
  recipientImage,
  recipientOnline,
  onClose,
  currentUserName,
  currentUserImage,
  onOpenChat,
}) {
  const [messages, setMessages] = useState([]);
  const [loadedConversationKey, setLoadedConversationKey] = useState(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("connecting");
  const [connectionError, setConnectionError] = useState("");
  const [activeTab, setActiveTab] = useState("messages");
  const [isSending, setIsSending] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const [notification, setNotification] = useState("");
  const socketRef = useRef(null);
  const sectionRef = useRef(section);
  const messagesContainerRef = useRef(null);
  const conversationKey = currentUserId && recipientUserId
    ? `dairus-chat:${[String(currentUserId), String(recipientUserId)].sort().join(":")}`
    : null;

  const decryptChatMessage = async (message) => {
    try {
      const encryptedMessage = JSON.parse(message);
      if (
        !encryptedMessage?.message ||
        typeof encryptedMessage.message.message !== "string" ||
        typeof encryptedMessage.message.iv !== "string"
      ) {
        return message;
      }

      const decrypted = await decryptionMessage(encryptedMessage);
      if (typeof decrypted?.message !== "string") {
        throw new Error("Não foi possível descriptografar a mensagem.");
      }
      return decrypted.message;
    } catch (error) {
      if (error instanceof SyntaxError) return message;
      throw error;
    }
  };

  useEffect(() => {
    sectionRef.current = section;
  }, [section]);

  useEffect(() => {
    if (!conversationKey) {
      setMessages([]);
      setLoadedConversationKey(null);
      return;
    }

    try {
      const savedMessages = localStorage.getItem(conversationKey);
      const parsedMessages = savedMessages ? JSON.parse(savedMessages) : [];
      if (!Array.isArray(parsedMessages)) {
        throw new Error("O histórico salvo não está em um formato válido.");
      }
      setMessages(parsedMessages.filter((item) =>
        item && typeof item.message === "string" && item.user
      ));
      setLoadedConversationKey(conversationKey);
    } catch (error) {
      setConnectionError(error.message || "Não foi possível carregar o histórico da conversa.");
      setMessages([]);
      setLoadedConversationKey(conversationKey);
    }
  }, [conversationKey]);

  useEffect(() => {
    if (!conversationKey || loadedConversationKey !== conversationKey) return;
    try {
      localStorage.setItem(conversationKey, JSON.stringify(messages));
    } catch (error) {
      setConnectionError(error.message || "Não foi possível salvar o histórico da conversa.");
    }
  }, [conversationKey, loadedConversationKey, messages]);

  useEffect(() => {
    if (section === "Chat") setNotification("");
  }, [section]);

  useLayoutEffect(() => {
    const messageList = messagesContainerRef.current;
    if (messageList) messageList.scrollTop = messageList.scrollHeight;
  }, [messages, section, activeTab]);

  useEffect(() => {
    if (!currentUserId || !recipientUserId) return undefined;

    setStatus("connecting");
    setConnectionError("");
    const userId = String(currentUserId);
    const roomId = [userId, String(recipientUserId)].sort().join("_");
    const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");
    if (!apiUrl) {
      setStatus("error");
      setConnectionError("A URL da API não está configurada.");
      return undefined;
    }

    const query = new URLSearchParams({
      user_name: currentUserName || "Pessoa",
      user_image: currentUserImage || ""
    });
    const socketUrl = `${apiUrl.replace(/^http/, "ws")}/chat/${encodeURIComponent(roomId)}/${encodeURIComponent(userId)}?${query}`;
    let socket;
    try {
      socket = new WebSocket(socketUrl);
    } catch (error) {
      setStatus("error");
      setConnectionError(error.message || "Não foi possível iniciar a conexão.");
      return undefined;
    }
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("waiting");
      setConnectionError("");
    };
    socket.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.type === "error") {
          setConnectionError(data.message || "Ocorreu um erro ao enviar a mensagem.");
          setIsSending(false);
          setDeletingMessageId(null);
          return;
        }
        if (data?.type === "deleted") {
          setMessages((current) =>
            current.filter((item) => String(item.id) !== String(data.id))
          );
          setDeletingMessageId(null);
          return;
        }
        if (data?.type === "history" && Array.isArray(data.messages)) {
          const decryptedMessages = await Promise.all(
            data.messages.map(async (item) => ({
              ...item,
              message: await decryptChatMessage(item.message)
            }))
          );
          setMessages((current) => {
            const uniqueMessages = new Map();
            for (const item of [...current, ...decryptedMessages]) {
              const key = item.id !== undefined
                ? `id:${item.id}`
                : `${item.user}|${item.created_at || ""}|${item.message}`;
              uniqueMessages.set(key, item);
            }
            return [...uniqueMessages.values()];
          });
          return;
        }
        if (data?.type === "presence") {
          setStatus(data.status === "connected" ? "connected" : "waiting");
          return;
        }
        if (typeof data?.message === "string" && data.user) {
          const message = await decryptChatMessage(data.message);
          const incomingMessage = {
            ...data,
            message,
            name: data.name || recipientName || "Pessoa",
            image: data.image || recipientImage || ""
          };
          setMessages((current) => [...current, incomingMessage]);
          const isOwnMessage = String(incomingMessage.user) === String(currentUserId);
          if (isOwnMessage) {
            setIsSending(false);
            setDraft("");
          } else if (sectionRef.current !== "Chat") {
            setNotification({
              name: incomingMessage.name,
              message: incomingMessage.message
            });
          }
          if (
            !isOwnMessage &&
            sectionRef.current !== "Chat" &&
            document.hidden &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification(`Mensagem de ${incomingMessage.name}`, {
              body: incomingMessage.message,
              icon: incomingMessage.image || undefined
            });
          }
        }
      } catch (error) {
        setStatus("error");
        setConnectionError(error.message || "A API enviou uma mensagem inválida.");
      }
    };
    socket.onerror = () => {
      setStatus("error");
      setConnectionError("Falha no handshake WebSocket. Confira a API e a autenticação da sessão.");
      console.error("Chat WebSocket connection failed:", socket.url);
    };
    socket.onclose = (event) => {
      if (socketRef.current === socket) socketRef.current = null;
      if (event.code !== 1000 && event.code !== 1001) {
        setStatus("error");
        setConnectionError(`A conexão foi encerrada (código ${event.code}).`);
      } else {
        setStatus("closed");
      }
      setIsSending(false);
      setDeletingMessageId(null);
    };

    return () => {
      socketRef.current = null;
      socket.close();
    };
  }, [
    currentUserId,
    recipientUserId,
    recipientName,
    recipientImage,
    currentUserName,
    currentUserImage
  ]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const message = draft.trim();
    const socket = socketRef.current;
    if (!message || isSending || !socket || socket.readyState !== WebSocket.OPEN) return;

    setIsSending(true);
    try {
      const encryptedMessage = await cryptMessage(message);
      if (!encryptedMessage?.message?.message || !encryptedMessage.message.iv) {
        throw new Error("Não foi possível criptografar a mensagem.");
      }
      if (socketRef.current !== socket || socket.readyState !== WebSocket.OPEN) {
        throw new Error("A conexão foi encerrada antes do envio da mensagem.");
      }
      socket.send(JSON.stringify(encryptedMessage));
    } catch (error) {
      setConnectionError(error.message || "Não foi possível enviar a mensagem.");
      setIsSending(false);
    }
  };

  const deleteMessage = (messageId) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN || deletingMessageId !== null) return;

    try {
      socket.send(JSON.stringify({ type: "delete", id: messageId }));
      setDeletingMessageId(String(messageId));
    } catch (error) {
      setConnectionError(error.message || "Não foi possível excluir a mensagem.");
    }
  };

  const statusText = {
    connecting: "Conectando...",
    waiting: "Aguardando a outra pessoa...",
    connected: "Pessoa conectada",
    closed: "Conexão encerrada",
    error: "Não foi possível conectar ao chat"
  }[status];

  return (
    <>
      {notification && section !== "Chat" && (
        <div className="chat-global-notification" role="status" aria-live="polite">
          <button
            className="chat-global-notification__open"
            type="button"
            onClick={() => {
              setNotification("");
              onOpenChat?.();
            }}
          >
            <strong>Nova mensagem de {notification.name}</strong>
            <span>{notification.message}</span>
          </button>
          <button
            className="chat-global-notification__dismiss"
            type="button"
            aria-label="Fechar notificação"
            onClick={() => setNotification("")}
          >
            ×
          </button>
        </div>
      )}
      <section className={`chat-page${section === "Chat" ? " chat-page--active" : ""}`}>
        {section === "Chat" && (
          <div className="chat-panel">
          <header className="chat-header">
            <div className="chat-header__person">
              <img
                src={recipientImage || hiddenPhoto}
                alt=""
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = hiddenPhoto;
                }}
              />
              <div>
                <h2>{recipientName || "Chat"}</h2>
              <p className={`chat-status chat-status--${status}`}>{statusText}</p>
              </div>
            </div>
            <button className="chat-close" type="button" onClick={onClose} aria-label="Voltar ao perfil">×</button>
          </header>
          <nav className="chat-tabs" aria-label="Abas do chat">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "messages"}
              className={activeTab === "messages" ? "chat-tab chat-tab--active" : "chat-tab"}
              onClick={() => setActiveTab("messages")}
            >
              Conversa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "person"}
              className={activeTab === "person" ? "chat-tab chat-tab--active" : "chat-tab"}
              onClick={() => setActiveTab("person")}
            >
              {recipientName || "Pessoa"}
            </button>
          </nav>
          {activeTab === "messages" ? (
            <>
              {connectionError && <p className="chat-error" role="alert">{connectionError}</p>}
              <div className="chat-messages" aria-live="polite" ref={messagesContainerRef}>
                {messages.map((item, index) => {
                  const isOwnMessage = String(item.user) === String(currentUserId);
                  return (
                    <article
                      key={`${item.user}-${index}`}
                      className={`chat-message-row${isOwnMessage ? " chat-message-row--own" : ""}`}
                    >
                      <img
                        className="chat-message__avatar"
                        src={item.image || (isOwnMessage ? currentUserImage : recipientImage) || hiddenPhoto}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = hiddenPhoto;
                        }}
                      />
                      <div className="chat-message__content">
                        <span className="chat-message__name">
                          {item.name || (isOwnMessage ? currentUserName : recipientName) || (isOwnMessage ? "Você" : "Pessoa")}
                        </span>
                        <p className="chat-message">{item.message}</p>
                        {item.created_at && !Number.isNaN(new Date(item.created_at).getTime()) && (
                          <time className="chat-message__time" dateTime={item.created_at}>
                            {new Date(item.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </time>
                        )}
                        {isOwnMessage && item.id !== undefined && (
                          <button
                            className="chat-message__delete"
                            type="button"
                            disabled={deletingMessageId === String(item.id)}
                            onClick={() => deleteMessage(item.id)}
                            aria-label="Excluir mensagem"
                          >
                            {deletingMessageId === String(item.id) ? "Excluindo..." : "Excluir"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
                {!messages.length && (
                  <p className="chat-empty">Envie uma mensagem para começar.</p>
                )}
              </div>
              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  disabled={isSending}
                  placeholder="Digite uma mensagem"
                  aria-label="Mensagem"
                />
                <button
                  type="submit"
                  disabled={
                    (status !== "connected" && status !== "waiting") ||
                    isSending ||
                    !draft.trim()
                  }
                >
                  {isSending ? "Enviando..." : "Enviar"}
                </button>
              </form>
            </>
          ) : (
            <div className="chat-person">
              <img
                src={recipientImage || hiddenPhoto}
                alt=""
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = hiddenPhoto;
                }}
              />
              <h3>{recipientName || "Pessoa"}</h3>
              <p>{recipientOnline ? "Online" : "Offline"}</p>
            </div>
          )}
          </div>
        )}
      </section>
    </>
  );
}
