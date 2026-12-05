export default async function logoutRequisition({setErrorMessage,setAccountExists}){
    try{
        const response = await fetch(`${import.meta.env.VITE_API_URL}/logout`, {
            method:'POST',
            credentials:'include'
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        setAccountExists(false)
        window.location.reload()
    }catch (error){
        setErrorMessage(error)
    }
}