export default async function getProfilesRequisition({setErrorMessage, setProfiles}){
    try {
        const response = await fetch (`${import.meta.env.VITE_API_URL}/GetProfile`, {
            credentials:'include'
        })
        const data = await response.json()
        if (data?.Error) {
            setErrorMessage(data?.Error)
        }
        setProfiles(data.Profiles)
        return data.Profiles
    } catch (error) {
        setErrorMessage(error)
        return null
    }
}