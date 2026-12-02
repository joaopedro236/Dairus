export default async function getLikedPostsRequisition(setErrorMessage, setLikedPosts, setDeslikedPosts) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/getLikedPost`, {
            credentials:'include'
            
        })
        const data = await response.json()
        if (!response.ok || !data?.Status) {
            setErrorMessage(data?.Error || data?.message || "Não foi possível carregar seus posts curtidos e descurtidos.")
            return;
        }
        setLikedPosts(data.liked_posts || [])
        setDeslikedPosts(data.desliked_posts || [])
    }catch(error) {
        setErrorMessage(error?.message || String(error))
    }
}