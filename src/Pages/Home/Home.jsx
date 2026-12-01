import './home.css'
import Post from '../../Components/Post/Post'
export default function Home({postsInformations, setErrorMessage }){
    return (
        <>
        <section className="home flex flex-col gap-5">
            <div className="posts">

            
            {postsInformations?.map((post, index) => (
                <Post
                    key={post.id || index}
                    info={post}
                    setErrorMessage={setErrorMessage}
                />
            ))}
            </div> 
        </section>
        </>
    )
}