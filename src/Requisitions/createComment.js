export default async function createComment(id, title, comment, setErrorMessage) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/createComment`, {
            method: "POST",
            credentials: 'include',

            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ id, title, comment }),
        });
        const data = await response.json();
        if (data?.Error) {
            setErrorMessage(data.Error);
        }
        if ( data?.Status ){
            window.location.reload();
        }
    } catch (error) {
        setErrorMessage(error)
    }
}