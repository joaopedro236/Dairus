import './searchProfileActive.css'
import followProfileRequisition from '../../Requisitions/followProfile';
import SpecularButton from '../../MotionBits/SpecularButton';
import Post from '../../Components/Post/Post';
import ProfileAvatar from '../../Components/ProfileAvatar/ProfileAvatar';
import { useState, useEffect } from 'react';
import Chat from '../../Components/Chat/Chat';
export default function SearchProfileActive({ section, profileActive, setErrorMessage, setSelectedPosts, currentUserId }) {
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersQuantity, setFollowersQuantity] = useState(profileActive?.followersQuantity ?? 0)
  const [isChatOpen, setIsChatOpen] = useState(false)

  useEffect(() => {
    setIsFollowing(profileActive?.isFollowing ?? false)
    setFollowersQuantity(profileActive?.followersQuantity ?? 0)
    setIsChatOpen(false)
  }, [profileActive])
  useEffect(() => {
    if (section !== 'searchProfileActive') setIsChatOpen(false)
  }, [section])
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
          <ProfileAvatar
            src={profileActive?.image_url}
            isOnline={profileActive?.active}
            alt="image user"
            loading="lazy"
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
          <SpecularButton
            size="md"
            className="w-full"
            disabled={!currentUserId || !profileActive?.id}
            onClick={() => {
              if (!isChatOpen && "Notification" in window && Notification.permission === "default") {
                Notification.requestPermission().catch(console.error);
              }
              setIsChatOpen((open) => !open);
            }}
          >
            {isChatOpen ? 'Fechar chat' : 'Iniciar chat'}
          </SpecularButton>
        </div>
        {section === 'searchProfileActive' && isChatOpen && currentUserId && profileActive?.id && (
          <Chat
            currentUserId={currentUserId}
            recipientUserId={profileActive.id}
            recipientName={profileActive.name}
            recipientImage={profileActive.image_url}
            recipientOnline={profileActive.active}
            onClose={() => setIsChatOpen(false)}
          />
        )}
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