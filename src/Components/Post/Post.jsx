import './Post.css'
import BorderGlow from "../../MotionBits/BorderGlow";
import ProfileAvatar from "../ProfileAvatar/ProfileAvatar";
import addLikeRequisition from '../../Requisitions/addLikeRequisition';
import deslikesRequisition from '../../Requisitions/deslikeRequisition';
import { useEffect, useRef, useState } from "react";
import addRepostedRequisition from '../../Requisitions/addReposted';
export default function Post({ info, setErrorMessage, setSelectedPosts, onPostUpdated }) {

    const cardRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [likes, setLikes] = useState(info?.likes || 0);
    const [deslikes, setDeslikes] = useState(info?.deslikes || 0);
    const [likeLoading, setLikeLoading] = useState(false);
    const [deslikeLoading, setDeslikeLoading] = useState(false);
    const [reposted, setReposted] = useState(info?.reposted === true)
    const [repostedLoading, setRepostedLoading] = useState(false)

    useEffect(() => {
        setLikes(info?.likes || 0);
    }, [info?.likes]);

    useEffect(() => {
        setDeslikes(info?.deslikes || 0);
    }, [info?.deslikes]);

    useEffect(() => {
        setReposted(info?.reposted === true);
    }, [info?.id, info?.reposted]);

    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;

        if (!("IntersectionObserver" in window)) {
            setIsVisible(true);
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                observer.unobserve(entry.target);
            }
        }, { threshold: 0 });

        observer.observe(card);
        return () => observer.disconnect();
    }, []);

    const addLike = async (e) => {
        e.stopPropagation();
        if (likeLoading || !info?.id) return;

        setLikeLoading(true);
        const result = await addLikeRequisition(setErrorMessage, info.id);

        if (result?.Status && Number.isInteger(result.likes)) {
            setLikes(result.likes);
            onPostUpdated?.({ ...info, likes: result.likes, liked: result.liked });
        }
        setLikeLoading(false);
    }
    const desLike = async (e) => {
        e.stopPropagation();
        if (deslikeLoading || !info?.id) return;

        setDeslikeLoading(true);
        const result = await deslikesRequisition(setErrorMessage, info.id);

        if (result?.Status && Number.isInteger(result.deslikes)) {
            setDeslikes(result.deslikes);
            onPostUpdated?.({ ...info, deslikes: result.deslikes, disliked: result.disliked });
        }
        setDeslikeLoading(false);
    }
    const repost = async (e) => {
        e.stopPropagation();
        if (repostedLoading || !info?.id) return;

        setRepostedLoading(true);
        const result = await addRepostedRequisition({
            setErrorMessage,
            postId: info.id
        });
        if (result?.Status) {
            setReposted(result.reposted);
            onPostUpdated?.({ ...info, reposted: result.reposted });
        }
        setRepostedLoading(false);
    }

    return (
        <div
            ref={cardRef}
            className={`post-reveal${isVisible ? " post-reveal--visible" : ""}${info?.post_image_url ? " post-reveal--with-image" : ""}`}
        >
            <BorderGlow
                className="post-card"
                edgeSensitivity={30}
                glowColor="215 65 70"
                backgroundColor="var(--bg-card)"
                borderRadius={28}
                glowRadius={40}
                glowIntensity={1}
                coneSpread={25}
                animated={false}
                colors={["#c084fc", "#f472b6", "#38bdf8"]}
            >
                <section className="post flex flex-col w-full gap-4 cursor-pointer" onClick={() => {
                    setSelectedPosts({ ...info, reposted })
                }}>
                    <header className='flex gap-2 items-center'>
                        <ProfileAvatar
                            src={info?.image_url}
                            isOnline={info?.active}
                            alt="image user"
                            loading="lazy"
                            className="post-author-avatar"
                        />
                        <p className=' text-gray'>{info?.name}</p>
                    </header>
                    <div className='flex flex-col gap-2'>
                        <h1>{info?.title}</h1>
                        <p className='text-gray text-sm'>{info?.description}</p>
                    </div>
                    {info?.post_image_url && (
                        <div className="post-image-container">
                            <div
                                className="post-image-blur"
                                style={{
                                    backgroundImage: `url(${info.post_image_url})`
                                }}
                            />

                            <img
                                src={info.post_image_url}
                                alt="Imagem da publicação"
                                loading="lazy"
                                className="post-image-original"
                            />
                        </div>
                    )}
                    <div className="likes flex flex-wrap gap-3 items-center">
                        <div

                            title="Curtir ou remover curtida"
                            className="cursor-pointer flex flex-wrap gap-2 items-center"
                            onClick={addLike}
                            aria-disabled={likeLoading}

                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="19"
                                height="19"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"

                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path d="M7 10v12" />
                                <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L13 2a3 3 0 0 1 2 3.88Z" />
                            </svg>
                            <p>{likes}</p>
                        </div>
                        <div
                            onClick={desLike}
                            aria-disabled={deslikeLoading}
                            title="Descurtir ou remover deslike"
                            className="cursor-pointer flex flex-wrap gap-2 items-center"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="19"
                                height="19"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path d="M17 14V2" />
                                <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L11 22a3 3 0 0 1-2-3.88Z" />
                            </svg>
                            <p>{deslikes}</p>
                        </div>
                        <div title='Quantidade de views' className='cursor-pointer flex flex-wrap gap-2 items-center '>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="19"
                                height="19"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                            <p>{info?.viewsQuantity}</p>
                        </div>
                        <div
                            onClick={repost}
                            aria-disabled={repostedLoading}
                            title={reposted ? "Remover republicação" : "Republicar"}
                            aria-label={reposted ? "Remover republicação" : "Republicar publicação"}
                            aria-pressed={reposted}
                            className="cursor-pointer flex flex-wrap gap-2 items-center"
                        >
                            <svg width="19" height="19" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none"
                                stroke={reposted ? "#1DA1F2" : "currentColor"}
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 2l4 4-4 4" />
                                <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                                <path d="M7 22l-4-4 4-4" />
                                <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                            </svg>
                        </div>
                    </div>
                </section>
            </BorderGlow>
        </div>
    )
}