import './searchProfile.css'
import { useState } from 'react'
import { useEffect } from 'react'
import getProfilesRequisition from '../../Requisitions/getProfiles'
import ProfileAvatar from '../../Components/ProfileAvatar/ProfileAvatar'
export default function SearchProfile({ section, setErrorMessage,setProfileActive, setSection}) {
    const [profiles, setProfiles] = useState([])
    const [loading, setLoading] = useState(false)
    const [profilesQuantity, setProfilesQuantity] = useState(50)
    const [search, setSearch] = useState('')
    useEffect(() => {
        if (section !== "SearchProfiles") return;
        getProfilesRequisition({
            setErrorMessage,
            setProfiles,
            profilesQuantity,
            setLoading
        })
    }, [section, setErrorMessage])
    const filterSearch = profiles?.filter((profile) => {
        return profile.name.toLowerCase().includes(search.toLowerCase())
    })
    const addPosts = ()=> {
        setProfilesQuantity(profilesQuantity + 50)
         getProfilesRequisition({
            setErrorMessage,
            setProfiles,
            profilesQuantity,
            setLoading
        })
    }
    return (
        <>
            <section className={`searchProfile w-full flex-col items-center justify-center gap-10 ${section == 'SearchProfiles' ? 'flex' : 'hidden'}`}>
                <header className='w-full flex items-center justify-center'>
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} name="searchProfile" id="searchProfile" className='bg-primary w-full inputSearch' placeholder='Digita o nome do Perfil que você quer' />
                </header>
                <div className="profiles flex flex-col items-center  justify-center w-full gap-6">
                    {
                        filterSearch?.map((profile, index) => (
                            <div key={index} className="profile cursor-pointer w-full flex gap-3 items-center" onClick={()=> {
                                setSection('searchProfileActive')
                                setProfileActive(profile)
                            }}>
                                <ProfileAvatar
                                    src={profile?.image_url}
                                    isOnline={profile?.active}
                                    alt="image user"
                                    loading="lazy"
                                />
                                <h1>{profile?.name}</h1>
                            </div>
                        ))
                    }
                </div>
                <p className='text-sm text-blue-600 text-center flex items-center justify-center cursor-pointer' onClick={()=> {
                    if (!loading){
                        addPosts()
                    }
                }}>{loading ? 'Carregando...' : 'Ver mais perfils'}'</p>
            </section>
        </>
    )
}