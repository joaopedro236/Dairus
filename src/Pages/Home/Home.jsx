import './home.css'
import Post from '../../Components/Post/Post'
import PostsActive from '../../Components/PostsActive/PostsActive'
export default function Home({ postsInformations, setErrorMessage, section, setSelectedPosts, selectedPosts }) {
    
    return (
        <>
            <section className={`home ${section === 'Home' ? 'flex' : 'hidden'} flex-col gap-5`}>
                <div className="posts">


                    {postsInformations?.map((post, index) => (
                        <Post
                            key={post.id || index}
                            info={post}

                            setErrorMessage={setErrorMessage}
                            setSelectedPosts={setSelectedPosts}
                        />
                    ))}
                </div>
                <PostsActive
                    setSelectedPosts={setSelectedPosts}
                    selectedPosts={selectedPosts}
                    setErrorMessage={setErrorMessage}
                />
            </section>
            
        </>
    )
}