import './home.css'
import Post from '../../Components/Post/Post'
export default function Home({postsInformations }){
    return (
        <>
        <section className="home flex flex-col gap-5">
            <Post info={postsInformations}/>
        </section>
        </>
    )
}