import './searchProfile.css'
import { useState } from 'react'
import { useEffect } from 'react'
import hiddenPhoto from '../../assets/no-profile-picture-icon.webp'
import getProfilesRequisition from '../../Requisitions/getProfiles'
export default function SearchProfile({ section, setErrorMessage,setProfileActive, setSection}) {
    const [profiles, setProfiles] = useState([])
    const [search, setSearch] = useState('')
    useEffect(() => {
        if (section !== "SearchProfiles") return;
        getProfilesRequisition({
            setErrorMessage,
            setProfiles
        })
        console.log(profiles)
    }, [section, setErrorMessage])
    const filterSearch = profiles?.filter((profile) => {
        return profile.name.toLowerCase().includes(search.toLowerCase())
    })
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
                                <img
                                    src={profile?.image_url || hiddenPhoto}
                                    alt="image user"
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    onError={(event) => {
                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src = hiddenPhoto;
                                    }}
                                    className=" w-full h-full  rounded-full "
                                />
                                <h1>{profile?.name}</h1>
                            </div>
                        ))
                    }
                </div>
            </section>
        </>
    )
}