import './searchProfileActive.css'
import hiddenPhoto from "../../assets/no-profile-picture-icon.webp";

export default function SearchProfileActive({section,profileActive}){
    return (
        <>
            <section className={`searchProfileActive ${section == 'searchProfileActive' ? 'flex' : 'hidden'}`}>
                 <header className="flex  mt-5 gap-2 w-full text-center">
                            <img
                              src={profileActive?.image_url || hiddenPhoto}
                              alt="image user"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src = hiddenPhoto;
                              }}
                              className=" w-full h-full  rounded-full "
                            />
                          <div className="flex flex-col gap-2">
                            <h1>{profileActive?.name}</h1>
                
                            <div className="flex gap-4 flex-wrap">
                              <div className="flex flex-col">
                                <h1>{profileActive?.followersQuantity}</h1>
                                <p>Seguidores</p>
                              </div>
                              <div className="flex flex-col ">
                                <h1>{profileActive?.followingQuantity}</h1>
                                <p>Seguindo</p>
                              </div>
                              <div className="flex flex-col ">
                                <h1>{profileActive?.postsQuantity}</h1>
                                <p>Posts</p>
                              </div>
                            </div>
                          </div>
                        </header>
                        <p className="text-gray ">{profileActive?.description}</p>
                        <div className="profileButtons flex items-center justify-between w-full">
                          <button >Seguir Perfil</button>
                          <button>Compartilhar Perfil</button>
                        </div>
            </section>
        </>
    )
}