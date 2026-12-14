import './notificationCenter.css'
import { useState, useEffect } from 'react'
export default function NotificationCenter({ section, id }) {
    const [notifications, setNotifications] = useState([])
    useEffect(() => {
        if (!id) return
        let closed = false
        let retryTimeout
        let ws
        const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || ""
        const wsUrl = `${apiUrl.replace(/^http/, "ws")}/notificationCenter/${id}`

        const connect = () => {
            ws = new WebSocket(wsUrl)
            ws.onmessage = (event) => {
                const payload = JSON.parse(event.data)

                if (payload.type === "history") {
                    setNotifications([...payload.data].reverse())
                } else if (payload.type === "new") {
                    setNotifications((prev) => [payload.data, ...prev])
                }
            }

            ws.onerror = (err) => {
                console.error("Erro no WebSocket:", err)
                ws.close()
            }

            ws.onclose = () => {
                if (!closed) retryTimeout = window.setTimeout(connect, 3000)
            }
        }

        connect()

        return () => {
            closed = true
            window.clearTimeout(retryTimeout)
            ws?.close()
        }
    }, [id])
    const parseNotification = (text) => {
        const match = text.match(/^\(([^)]+)\)\s*(.+?!)\s*(.*)$/)

        if (!match) {
            return { title: "Notification", message: text, date: "" }
        }

        const [, title, message, date] = match
        return { title, message, date }
    }
    return (
        <>
            <section className={`notificationCenter ${section == 'NotificationCenter' ? 'flex' : 'hidden'} flex-col gap-4 items-center justify-center`}>
                <header>
                    <h1>Suas Notificações</h1>
                </header>
                {notifications.length === 0 ? (
                    <p>Nenhuma notificação no momento.</p>
                ) : (
                    <ul className="flex flex-col gap-2 w-full max-w-md">
                        {notifications.map((notification, index) => {
                            const { title, message, date } = parseNotification(notification)

                            return (
                                <li key={index} className="p-3 rounded border flex flex-col gap-1">
                                    <div className="flex justify-between items-center">
                                        <strong>{title}</strong>
                                        <span className="text-xs opacity-70">{date}</span>
                                    </div>
                                    <p>{message}</p>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
        </>
    )
}