import './home.css'
import Post from '../../Components/Post/Post'
import { useState } from 'react'
export default function Home({ postsInformations, setErrorMessage, section, setSelectedPosts, addQuantityPost, refreshPosts }) {
    const [search, setSearch] = useState('')
    
    const filterSearch = postsInformations?.filter((post) => {
        return post.title.toLowerCase().includes(search.toLowerCase())
    })
    return (
        <>
            <section className={`home ${section === 'Home' ? 'flex' : 'hidden'} flex-col gap-5`}>
                <header className='flex flex-col items-center justify-center'>
                    <input type="search" name="search" id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Procure o post que você deseja' className='bg-primary w-full inputSearch '/>
                </header>
                <div className="posts">


                    {filterSearch?.map((post, index) => (
                        <Post
                            key={post.id || index}
                            info={post}

                            setErrorMessage={setErrorMessage}
                            setSelectedPosts={setSelectedPosts}
                            refreshPosts={refreshPosts}
                        />
                    ))}
                </div>
                <p className='text-center text-sm text-blue-600 cursor-pointer' onClick={addQuantityPost}>
                    Ver mais posts
                </p>
            </section>
                
            
        </>
    )
}