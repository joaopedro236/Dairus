import "./StylesGlobals/reset.css";
import "./StylesGlobals/root.css";
import "./StylesGlobals/assets.css";
import { useState, useEffect } from "react";
import Loading from "./Pages/Loading/Loading";
import CreateAccount from "./Pages/CreateAccount/CreateAccount";
import Login from "./Pages/Login/Login";
import getUserRequisition from "./Requisitions/getUser";
import Navbar from "./Pages/Navbar/Navbar";
import checkUserRequisition from "./Requisitions/checkUser";
import Profile from "./Pages/Profile/Profile";
import Alert from "./Components/Alert/Alert";
import CreatePost from "./Pages/CreatePost/createPost";
import Home from "./Pages/Home/Home";
import OneSignal from "react-onesignal";
import getPostRequisition from "./Requisitions/getPosts";
import LikedOrDislikedPosts from "./Pages/LikedOrDeslikedPosts/LikedOrDeslikesPosts";
import PostsActive from './Components/PostsActive/PostsActive'
import SearchProfile from "./Pages/SearchProfile/SearchProfile";
import SearchProfileActive from "./Pages/SearchProfileActive/SearchProfileActive";
import activeUser from "./Requisitions/activeUser";
import Chat from "./Components/Chat/Chat";
import getProfilesRequisition from "./Requisitions/getProfiles";
function App() {
  const [errorMessage, setErrorMessage] = useState("");
  const [section, setSection] = useState("login");
  const [loading, setLoading] = useState(false);
  const [postsQuantity, setPostsQuantity] = useState(50)
  const [posts, setPosts] = useState([])
  const [userInformations, setUserInformations] = useState({});
  const [accountExists, setAccountExists] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState(null);
  
  useEffect(() => {
    checkUserRequisition({
      setAccountExists,
      setLoading,
      setErrorMessage
    });

    
  }, []);

  const [startNotification, setStartNotification] = useState(false);

  useEffect(() => {
    async function startOneSignal() {
      await OneSignal.init({
        appId: "d70480ab-db06-475d-88ae-e4e475b65c6f",

        promptOptions: {
          slidedown: {
            prompts: [
              {
                type: "push",
                autoPrompt: true,
                text: {
                  actionMessage: "Deseja receber notificações?",
                  acceptButton: "Sim",
                  cancelButton: "Agora não",
                },
                delay: {
                  pageViews: 1,
                  timeDelay: 0,
                },
              },
            ],
          },
        },
      });

      setStartNotification(true);
    }

    startOneSignal().catch(console.error);
  }, []);
  useEffect(() => {
    async function identifyUser() {
      if (!startNotification || !userInformations?.id) return;

      await OneSignal.login(`dairus_user_${userInformations.id}`);
    }

    identifyUser().catch(console.error);
  }, [startNotification, userInformations?.id]);

  useEffect(() => {
    if (accountExists) {
      setSection("Home");
      getUserRequisition(setUserInformations, setErrorMessage);

      const loadPosts = async () => {
        await activeUser({ setErrorMessage });
        await getPostRequisition(setErrorMessage, setPosts, postsQuantity);
      };
      loadPosts();

    const handleExit = () => {
      activeUser({
        setErrorMessage,
        isExit: true
      });
    };

    window.addEventListener("pagehide", handleExit);

    return () => {
      window.removeEventListener("pagehide", handleExit);
    };
    }
  }, [accountExists]);
  useEffect(() => {
    if (!accountExists) {
      document.body.style.paddingTop = "";
      return;
    }

    const navbar = document.querySelector(".Navbar");
    if (!navbar) return;

    const originalPosition = navbar.style.position;
    const originalTop = navbar.style.top;
    const updateBodyPadding = () => {
      navbar.style.position = "fixed";
      navbar.style.top = "0";
      document.body.style.paddingTop = `${navbar.getBoundingClientRect().height + 20}px`;
    };

    updateBodyPadding();
    window.addEventListener("resize", updateBodyPadding);
    return () => {
      window.removeEventListener("resize", updateBodyPadding);
      navbar.style.position = originalPosition;
      navbar.style.top = originalTop;
      document.body.style.paddingTop = "";
    };
  }, [accountExists]);
  const addQuantityPost = () => {
    const newPostsQuantity = postsQuantity + 50;
    setPostsQuantity(newPostsQuantity);
    getPostRequisition(setErrorMessage, setPosts, newPostsQuantity);
  }
  const refreshPosts = () => getPostRequisition(setErrorMessage, setPosts, postsQuantity);
  const [profileActive, setProfileActive] = useState([])
  const refreshProfileActive = async () => {
    const profiles = await getProfilesRequisition({
      setErrorMessage,
      setProfiles: () => {}
    });
    const updatedProfile = profiles?.find(
      (profile) => String(profile.id) === String(profileActive?.id)
    );
    if (updatedProfile) setProfileActive(updatedProfile);
  };
  return (
    <>

        <Alert errorMessage={errorMessage} setErrorMessage={setErrorMessage} />

        {loading && <Loading />}
        <section className={`${!accountExists ? "flex" : "hidden"}`}>
          <CreateAccount
            setErrorMessage={setErrorMessage}
            section={section}
            setSection={setSection}
          />
          <Login
            section={section}
            setErrorMessage={setErrorMessage}
            setSection={setSection}
          />
        </section>
        <main className={`${accountExists ? "flex" : "hidden"} flex-col `}>
          <Navbar userInformations={userInformations} setSection={setSection} setErrorMessage={setErrorMessage} setAccountExists={setAccountExists} />
          <PostsActive
            setSelectedPosts={setSelectedPosts}
            selectedPosts={selectedPosts}
            setErrorMessage={setErrorMessage}
            refreshPosts={refreshPosts}
          />
          <Home postsInformations={posts} section={section} setErrorMessage={setErrorMessage} setSection={setSection} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} addQuantityPost={addQuantityPost} refreshPosts={refreshPosts} />
          <LikedOrDislikedPosts section={section} setErrorMessage={setErrorMessage} setSection={setSection} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} refreshPosts={refreshPosts} />
          <Profile userInformations={userInformations} section={section} setSection={setSection} setErrorMessage={setErrorMessage} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} refreshPosts={refreshPosts} />
          <SearchProfile section={section} setErrorMessage={setErrorMessage} setProfileActive={setProfileActive} setSection={setSection} />
          <CreatePost section={section} setErrorMessage={setErrorMessage} setLoading={setLoading} />
          <SearchProfileActive section={section} profileActive={profileActive} setErrorMessage={setErrorMessage} setSelectedPosts={setSelectedPosts} currentUserId={userInformations?.id} setSection={setSection} refreshPosts={refreshPosts} refreshProfileActive={refreshProfileActive} />
          <Chat
            section={section}
            currentUserId={userInformations?.id}
            recipientUserId={profileActive?.id}
            recipientName={profileActive?.name}
            recipientImage={profileActive?.image_url}
            recipientOnline={profileActive?.active}
            currentUserName={userInformations?.name}
            currentUserImage={userInformations?.image_url}
            onClose={() => setSection("searchProfileActive")}
            onOpenChat={() => setSection("Chat")}
          />
        </main>
    </>
  );
}

export default App;
