export default async function getPostRequisition(setErrorMessage, setPosts) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/getPosts`, {
            credentials:'include'
            
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        setPosts(data.posts)
    }catch(error) {
        setErrorMessage(error)
    }
}