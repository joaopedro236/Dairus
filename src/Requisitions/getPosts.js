export default async function getPostRequisition(setErrorMessage, setPosts, postsquantity) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/getPosts/${postsquantity}`, {
            credentials:'include'
            
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        setPosts(data.posts)
        return data.posts
    }catch(error) {
        setErrorMessage(error)
        return null
    }
}
