import './searchProfile.css'
export default function SearchProfile({section}){
    return (
        <>
        <section className={`searchProfile ${section == 'SearchProfiles' ? 'flex' : 'hidden'}`}>
            <input type="search" name="searchProfile" id="searchProfile" className='bg-primary w-full inputSearch' placeholder='Digita o nome do Perfil que você quer'/>
            
        </section>
        </>
    )
}