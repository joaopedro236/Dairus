export default async function createComment(
    id,
    title,
    comment,
    setErrorMessage
) {
    try {
        const response = await fetch(
            `${import.meta.env.VITE_API_URL}/createComment`,
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ id, title, comment }),
            }
        );

        const data = await response.json();

        if (!data?.Status) {
            setErrorMessage(data?.Error || "Erro ao criar comentário");
            return data;
        }
        return data;

    } catch (error) {
        setErrorMessage(String(error));
        return null;
    }
}