import { useEffect, useState } from "react";
import Post from "../../Components/Post/Post";
import getLikedPostsRequisition from "../../Requisitions/getLikedPosts";
import "./LikedOrDesliked.css";

function filterPosts(posts, filter) {
    const query = filter.trim().toLocaleLowerCase();
    if (!query) return posts;

    return posts.filter((post) =>
        [post.title, post.description, post.name]
            .some((value) => String(value || "").toLocaleLowerCase().includes(query))
    );
}

export default function LikedOrDislikedPosts({ section, setErrorMessage, setSelectedPosts,setSection, selectedPosts, onPostUpdated }) {
    const [likedPosts, setLikedPosts] = useState([]);
    const [deslikedPosts, setDeslikedPosts] = useState([]);
    const [likedFilter, setLikedFilter] = useState("");
    const [deslikedFilter, setDeslikedFilter] = useState("");
    const [viewFilter, setViewFilter] = useState("all");

    const refreshLikedPosts = () =>
        getLikedPostsRequisition(setErrorMessage, setLikedPosts, setDeslikedPosts);

    const handlePostUpdated = (updatedPost) => {
        onPostUpdated?.(updatedPost);

        const updateMembership = (posts, membership) => {
            const existingPost = posts.find((post) => String(post.id) === String(updatedPost.id));
            const isMember = updatedPost[membership] ?? Boolean(existingPost);
            const updatedPosts = posts.filter((post) => String(post.id) !== String(updatedPost.id));
            if (!isMember) return updatedPosts;
            return [{ ...existingPost, ...updatedPost }, ...updatedPosts];
        };

        setLikedPosts((posts) => updateMembership(posts, "liked"));
        setDeslikedPosts((posts) => updateMembership(posts, "disliked"));
    };

    useEffect(() => {
        if (section !== "LikedOrDeslikedPosts") return;
        refreshLikedPosts()
    }, [section, setErrorMessage]);

    const postGroups = [
        {
            id: "liked",
            title: "Posts curtidos",
            posts: filterPosts(likedPosts, likedFilter),
            filter: likedFilter,
            setFilter: setLikedFilter,
            emptyMessage: "Você ainda não curtiu nenhum post.",
            filterEmptyMessage: "Nenhum post curtido corresponde ao filtro."
        },
        {
            id: "desliked",
            title: "Posts descurtidos",
            posts: filterPosts(deslikedPosts, deslikedFilter),
            filter: deslikedFilter,
            setFilter: setDeslikedFilter,
            emptyMessage: "Você ainda não descurtiu nenhum post.",
            filterEmptyMessage: "Nenhum post descurtido corresponde ao filtro."
        }
    ];
    const visiblePostGroups = postGroups.filter(
        (group) => viewFilter === "all" || group.id === viewFilter
    );
    const activeSelectedPost = section === "LikedOrDeslikedPosts" ? selectedPosts : null;

    return (
        <section className={`liked-or-disliked ${section === "LikedOrDeslikedPosts" ? "flex" : "hidden"}`}>
            <h1>Seus likes e deslikes</h1>
            <label className="liked-post-type-filter">
                <span>Mostrar</span>
                <select value={viewFilter} onChange={(event) => setViewFilter(event.target.value)}>
                    <option value="all">Curtidos e descurtidos</option>
                    <option value="liked">Somente curtidos</option>
                    <option value="desliked">Somente descurtidos</option>
                </select>
            </label>
            <div className="liked-post-groups">
                {visiblePostGroups.map((group) => (
                    <section className="liked-post-group" key={group.id} aria-labelledby={`${group.id}-posts-heading`}>
                        <h2 id={`${group.id}-posts-heading`}>{group.title}</h2>
                        <label className="liked-post-filter">
                            <span>Filtrar {group.id === "liked" ? "posts curtidos" : "posts descurtidos"}</span>
                            <input
                                type="search"
                                value={group.filter}
                                onChange={(event) => group.setFilter(event.target.value)}
                                placeholder="Buscar por título, descrição ou autor"
                            />
                        </label>
                        {group.posts.length > 0 ? (
                            <div className="liked-post-list">
                                {group.posts.map((post, index) => (
                                    <Post
                                        key={post.id || `${group.id}-${index}`}
                                        info={post}
                                        setSection={setSection}
                                        setErrorMessage={setErrorMessage}
                                        setSelectedPosts={setSelectedPosts}
                                        selectedPosts={selectedPosts}
                                        onPostUpdated={handlePostUpdated}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="liked-post-empty">
                                {group.filter ? group.filterEmptyMessage : group.emptyMessage}
                            </p>
                        )}
                    </section>
                ))}
            </div>
        </section>
    );
}
    