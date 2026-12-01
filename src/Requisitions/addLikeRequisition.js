export default async function addLikeRequisition(setErrorMessage, idPost) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/addLike`, {
            method:'POST',
            credentials:'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ post_id: idPost })
        })
        
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        if (data?.Status === false && data?.message) {
            setErrorMessage(data.message)
        }
        return {
            Status: data?.Status,
            likes: data?.likes,
            liked: data?.liked
        }
    }catch(error) {
        setErrorMessage(error)
    }
}