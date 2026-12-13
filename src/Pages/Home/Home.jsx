import './home.css'
import Post from '../../Components/Post/Post'
import { useState } from 'react'
import { Search, X } from 'lucide-react'
export default function Home({ postsInformations, postsLoading, setErrorMessage, section, setSelectedPosts, addQuantityPost, onPostUpdated }) {
    const [search, setSearch] = useState('')
    
    const filterSearch = postsInformations?.filter((post) => {
        return post.title.toLowerCase().includes(search.toLowerCase())
    })
    return (
        <>
            <section className={`home ${section === 'Home' ? 'flex' : 'hidden'} flex-col gap-5`}>
                <header className='flex flex-col items-center justify-center'>
                    <div className="home-search">
                        <Search className="home-search-icon" aria-hidden="true" />
                        <input
                            type="search"
                            name="search"
                            id="search"
                            aria-label="Pesquisar posts"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Procure o post que você deseja"
                            className="bg-primary w-full inputSearch home-search-input"
                        />
                        {search && (
                            <button
                                type="button"
                                className="home-search-clear"
                                aria-label="Limpar pesquisa"
                                onClick={() => setSearch("")}
                            >
                                <X aria-hidden="true" />
                            </button>
                        )}
                    </div>
                </header>
                {postsLoading ? (
                    <div className="posts post-skeletons" role="status" aria-label="Carregando posts">
                        {Array.from({ length: 4 }, (_, index) => (
                            <div className="post-skeleton" aria-hidden="true" key={index} />
                        ))}
                    </div>
                ) : (
                    <>
                        <div className="posts">
                            {filterSearch?.map((post, index) => (
                                <Post
                                    key={post.id || index}
                                    info={post}
                                    setErrorMessage={setErrorMessage}
                                    setSelectedPosts={setSelectedPosts}
                                    onPostUpdated={onPostUpdated}
                                />
                            ))}
                        </div>
                        <p className='text-center text-sm text-blue-600 cursor-pointer' onClick={addQuantityPost}>
                            Ver mais posts
                        </p>
                    </>
                )}
            </section>
                
            
        </>
    )
}