export default async function addViewRequisition({ setErrorMessage, data }) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/addView`, {
            method: 'POST',
            credentials: 'include',
            
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        const dataResponse = await response.json()
        if (dataResponse?.Error) {
            setErrorMessage(dataResponse?.Error)
        }
        return dataResponse
    } catch (error) {
        setErrorMessage(error)
        return null
    }
}