export default async function addRepostedRequisition({ setErrorMessage, data }) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/addReposted`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        const responseData = await response.json()

        if (responseData?.Error || responseData?.Message) {
            setErrorMessage(responseData.Error || responseData.Message)
        }

        return {
            Status: responseData?.Status
        }
    } catch (error) {
        setErrorMessage(error)
    }
}