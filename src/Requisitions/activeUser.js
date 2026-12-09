export default async function activeUser({setErrorMessage}){
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/activeUser`, {
            method:"PATCH",
            credentials:'include'
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
    } catch(error){
        setErrorMessage(error)
    }
}