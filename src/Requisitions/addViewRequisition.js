export default async function addViewRequisition({setErrorMessage, data}){
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/addView`, {
            method: 'POST',
            credentials: 'include',
            body: JSON.stringify(data),
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
    } catch (error) {
        setErrorMessage(error)
    }
}