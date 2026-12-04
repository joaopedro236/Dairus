export default async function createComment(
    id,
    title,
    comment,
    setErrorMessage,
    setNewComment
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
            return;
        }

        setNewComment(prev => [
            ...prev,
            {
                comment: data.newComment,
                name: data.newCommentUserName,
                comment_image_url: data.newCommentUserImageUrl
            }
        ]);

    } catch (error) {
        setErrorMessage(String(error));
    }
}