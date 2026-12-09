export default async function addRepostedRequisition({ setErrorMessage, postId }) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/addReposted`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ post_id: postId })
        })
        const responseData = await response.json()

        if (responseData?.Error || responseData?.Message) {
            setErrorMessage(responseData.Error || responseData.Message)
        }

        return {
            Status: responseData?.Status,
            reposted: responseData?.reposted
        }
    } catch (error) {
        setErrorMessage(error)
    }
}