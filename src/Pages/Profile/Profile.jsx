import "./profile.css";
import hiddenPhoto from "../../assets/no-profile-picture-icon.webp";
import EditProfile from "../EditProfile/EditProfile";
import Post from "../../Components/Post/Post";
import SpecularButton from "../../MotionBits/SpecularButton";
export default function Profile({ userInformations, section, setSection, setErrorMessage, setSelectedPosts, selectedPosts }) {
  const posts = userInformations?.posts?.map((post) => ({
    ...post,
    name: userInformations.name,
    image_url: userInformations.image_url
  })) || [];
  return (
    <>
      <section
        className={`Profile ${section == "Profile" ? "flex" : "hidden"} flex-col `}
      >
        <header className="flex  mt-5 gap-2 w-full text-center">
            <img
              src={userInformations?.image_url || hiddenPhoto}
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
            <h1>{userInformations?.name}</h1>

            <div className="flex gap-4 flex-wrap">
              <div className="flex flex-col">
                <h1>{userInformations?.followersQuantity}</h1>
                <p>Seguidores</p>
              </div>
              <div className="flex flex-col ">
                <h1>{userInformations?.followingQuantity}</h1>
                <p>Seguindo</p>
              </div>
              <div className="flex flex-col ">
                <h1>{userInformations?.postsQuantity}</h1>
                <p>Posts</p>
              </div>
            </div>
          </div>
        </header>
        <p className="text-gray ">{userInformations?.description}</p>
        <div className="profileButtons flex items-center justify-between w-full">
          <SpecularButton size="md" className="w-full" onClick={() => { setSection('editProfile') }}>Editar Perfil</SpecularButton>
          <SpecularButton size="md" className="w-full">Compartilhar Perfil</SpecularButton>
        </div>
        <div className="profilePosts flex flex-col items-center justify-center w-full gap-5 mt-5">
          <header className="flex flex-col">
            <h1 className="text-lg">Seus Posts</h1>
          </header>
          {posts.map((post, index) => (
            <Post
              key={index}
              setSection={setSection}
              info={post}
              setErrorMessage={setErrorMessage}
              setSelectedPosts={setSelectedPosts}
            />
          ))}
        </div>
        <div className="profilePosts flex flex-col items-center justify-center w-full gap-5 mt-5">
          <header className="flex flex-col">
            <h1 className="text-lg">Republicados</h1>
          </header>
          {userInformations?.repostedPosts?.map((post) => (
            <Post
              key={`reposted-${post.id}`}
              info={post}
              setErrorMessage={setErrorMessage}
              setSelectedPosts={setSelectedPosts}
            />
          ))}
          {!userInformations?.repostedPosts?.length && (
            <p className="text-gray">Nenhuma publicação republicada.</p>
          )}
        </div>
        
      </section>

      <EditProfile section={section} setSection={setSection} setErrorMessage={setErrorMessage} />
    </>
  );
}
