export default async function followProfileRequisition({setErrorMessage, profileActive, setIsFollowing, nextFollowing}){
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/followProfile`, {
            method:"POST",
            credentials:"include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: profileActive?.name,
                description: profileActive?.description,
            }),
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        if (data?.Status){
            setIsFollowing(nextFollowing)
        }
        return data
    } catch (error) {
        setErrorMessage(error)
        return null
    }
}