import './searchProfileActive.css'
import hiddenPhoto from "../../assets/no-profile-picture-icon.webp";
import followProfileRequisition from '../../Requisitions/followProfile';
import SpecularButton from '../../MotionBits/SpecularButton';
import Post from '../../Components/Post/Post';
import { useState, useEffect } from 'react';
export default function SearchProfileActive({ section, profileActive, setErrorMessage, setSelectedPosts }) {
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersQuantity, setFollowersQuantity] = useState(profileActive?.followersQuantity ?? 0)

  useEffect(() => {
    setIsFollowing(profileActive?.isFollowing ?? false)
    setFollowersQuantity(profileActive?.followersQuantity ?? 0)
  }, [profileActive])
  const followProfile = () => {
    const nextFollowing = !isFollowing

    setIsFollowing(nextFollowing)
    setFollowersQuantity(prev => prev + (nextFollowing ? 1 : -1))

    followProfileRequisition({
      setErrorMessage,
      profileActive,
      setIsFollowing,
      nextFollowing
    })
  }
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
                <h1>{followersQuantity}</h1>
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
          <SpecularButton size="md" className="w-full" onClick={followProfile}>{isFollowing ? 'Deixar de seguir' : 'Seguir'}</SpecularButton>
          <SpecularButton size="md" className="w-full">Compartilhar Perfil</SpecularButton>
        </div>
        <div className="profilePosts flex flex-col items-center justify-center w-full gap-5 mt-5">
          <header className="flex flex-col">
            <h2 className="text-lg">Republicados</h2>
          </header>
          {profileActive?.repostedPosts?.map((post) => (
            <Post
              key={`profile-reposted-${post.id}`}
              info={post}
              setErrorMessage={setErrorMessage}
              setSelectedPosts={setSelectedPosts}
            />
          ))}
          {!profileActive?.repostedPosts?.length && (
            <p className="text-gray">Nenhuma publicação republicada.</p>
          )}
        </div>
      </section>
    </>
  )
}