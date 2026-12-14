import "./StylesGlobals/reset.css";
import "./StylesGlobals/root.css";
import "./StylesGlobals/assets.css";
import { useState, useEffect, useRef, useCallback } from "react";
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
import NotificationCenter from "./Pages/NotificationCenter/NotificationCenter";
import {
  SidebarProvider,
  SidebarInset,
} from "@/Components/ui/sidebar";
import Sidebar from "./Pages/SideBar/SideBar";
function App() {
  const [errorMessage, setErrorMessage] = useState("");
  const [section, setSection] = useState("login");
  const [loading, setLoading] = useState(false);
  const [postsQuantity, setPostsQuantity] = useState(50)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)
  const postsRequestCount = useRef(0)
  const [userInformations, setUserInformations] = useState({});
  const [accountExists, setAccountExists] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState(null);

  const loadPosts = useCallback(async (quantity) => {
    postsRequestCount.current += 1;
    setPostsLoading(true);

    try {
      await getPostRequisition(setErrorMessage, setPosts, quantity);
    } finally {
      postsRequestCount.current -= 1;
      if (postsRequestCount.current === 0) setPostsLoading(false);
    }
  }, [setErrorMessage]);

  useEffect(() => {
    checkUserRequisition({
      setAccountExists,
      setLoading,
      setErrorMessage
    });

  }, []);

  useEffect(() => {
    if (accountExists) loadPosts(postsQuantity);
  }, [accountExists, loadPosts, postsQuantity]);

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

      const markUserActive = async () => {
        await activeUser({ setErrorMessage });

      };
      markUserActive();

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
  const addQuantityPost = () => {
    const newPostsQuantity = postsQuantity + 50;
    setPostsQuantity(newPostsQuantity);
  }
  const [profileActive, setProfileActive] = useState([])
  const refreshProfileActive = async () => {
    const profiles = await getProfilesRequisition({
      setErrorMessage,
      setProfiles: () => { },
      profilesQuantity: 50,
      setLoading: () => { }
    });
    const updatedProfile = profiles?.find(
      (profile) => String(profile.id) === String(profileActive?.id)
    );
    if (updatedProfile) setProfileActive(updatedProfile);
  };
  const updatePostData = useCallback((updatedPost) => {
    if (!updatedPost?.id) return;

    const matchesPost = (post) => String(post.id) === String(updatedPost.id);
    const updateCollection = (collection = []) =>
      collection.map((post) => matchesPost(post) ? { ...post, ...updatedPost } : post);

    setPosts((currentPosts) => updateCollection(currentPosts));
    setUserInformations((currentUser) => {
      if (!currentUser) return currentUser;

      const currentRepostedPost = currentUser.repostedPosts?.find(matchesPost);
      const repostedPost = {
        ...(currentRepostedPost || {}),
        ...updatedPost
      };
      const repostedPosts = (currentUser.repostedPosts || []).filter(
        (post) => !matchesPost(post)
      );

      if (updatedPost.reposted) repostedPosts.push(repostedPost);

      return {
        ...currentUser,
        posts: updateCollection(currentUser.posts),
        repostedPosts
      };
    });
    setProfileActive((currentProfile) => {
      if (!currentProfile?.id) return currentProfile;
      return {
        ...currentProfile,
        repostedPosts: updateCollection(currentProfile.repostedPosts)
      };
    });
  }, []);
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
      <div className={`${accountExists ? "flex" : "hidden"} flex-col`}>
        <SidebarProvider>
          {accountExists && (
            <Sidebar
              userInformations={userInformations}
              activeSection={section}
              setSection={setSection}
              setErrorMessage={setErrorMessage}
              setAccountExists={setAccountExists}
            />
          )}
          <SidebarInset>
            {accountExists && (
              <Navbar
                userInformations={userInformations}
                setSection={setSection}
              />
            )}
            <PostsActive
              setSelectedPosts={setSelectedPosts}
              selectedPosts={selectedPosts}
              setErrorMessage={setErrorMessage}
              onPostUpdated={updatePostData}
            />
            <Home postsInformations={posts} postsLoading={postsLoading} section={section} setErrorMessage={setErrorMessage} setSection={setSection} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} addQuantityPost={addQuantityPost} onPostUpdated={updatePostData} />
            <LikedOrDislikedPosts section={section} setErrorMessage={setErrorMessage} setSection={setSection} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} onPostUpdated={updatePostData} />
            <Profile userInformations={userInformations} section={section} setSection={setSection} setErrorMessage={setErrorMessage} setSelectedPosts={setSelectedPosts} selectedPosts={selectedPosts} onPostUpdated={updatePostData} />
            <SearchProfile section={section} setErrorMessage={setErrorMessage} setProfileActive={setProfileActive} setSection={setSection} />
            <CreatePost section={section} setErrorMessage={setErrorMessage} setLoading={setLoading} />
            <SearchProfileActive section={section} profileActive={profileActive} setErrorMessage={setErrorMessage} setSelectedPosts={setSelectedPosts} currentUserId={userInformations?.id} setSection={setSection} onPostUpdated={updatePostData} refreshProfileActive={refreshProfileActive} />
            <NotificationCenter section={section} id={userInformations?.id} />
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
          </SidebarInset>
        </SidebarProvider>
      </div>
    </>
  );
}

export default App;
