import './postsActive.css';
import ProfileAvatar from "../ProfileAvatar/ProfileAvatar";
import addLikeRequisition from '../../Requisitions/addLikeRequisition';
import deslikesRequisition from '../../Requisitions/deslikeRequisition';
import { useEffect, useMemo, useRef, useState } from "react";
import createComment from '../../Requisitions/createComment';
import addViewRequisition from '../../Requisitions/addViewRequisition';
import addRepostedRequisition from '../../Requisitions/addReposted';
import { ResponsiveContainer, LineChart, BarChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import SpecularButton from '../../MotionBits/SpecularButton';
import { Globe, parseGlobeLocation } from '@/Components/ui/globe';
export default function PostsActive({ setSelectedPosts, selectedPosts, setErrorMessage, onPostUpdated }) {
    const [likes, setLikes] = useState(selectedPosts?.likes || 0);
    const [deslikes, setDeslikes] = useState(selectedPosts?.deslikes || 0);
    const [likeLoading, setLikeLoading] = useState(false);
    const [comments, setComments] = useState([]);
    const [commentLoading, setCommentLoading] = useState(false);
    const commentLoadingRef = useRef(false);
    const [deslikeLoading, setDeslikeLoading] = useState(false);
    const [reposted, setReposted] = useState(false);
    const [repostedLoading, setRepostedLoading] = useState(false);
    const globeMarkers = useMemo(() => {
        const location = parseGlobeLocation(selectedPosts?.globe_locations);
        return location ? [{ location, size: 0.1 }] : [];
    }, [selectedPosts?.globe_locations]);
    const handleCreateComment = async (event) => {
        event.preventDefault();
        if (commentLoadingRef.current) return;

        const form = event.currentTarget;
        const comment = form.elements.commentInput.value.trim();

        if (!comment) return;

        commentLoadingRef.current = true;
        setCommentLoading(true);

        const data = await createComment(
            selectedPosts.id,
            selectedPosts.title,
            comment,
            setErrorMessage
        );

        if (data?.Status) {
            const newComment = {
                text: data.newComment,
                name: data.newCommentUserName,
                comment_image_url: data.newCommentUserImageUrl,
                active: data.newCommentUserActive
            };

            setComments(prev => [...prev, newComment]);

            const updatedPost = {
                ...selectedPosts,
                comments: [...(selectedPosts.comments || []), newComment]
            };
            setSelectedPosts(updatedPost);
            onPostUpdated?.(updatedPost);

            form.reset();
        }

        commentLoadingRef.current = false;
        setCommentLoading(false);
    };
    useEffect(() => {
        setComments((selectedPosts?.comments || []).map(comment => (
            typeof comment === 'object'
                ? {
                    text: comment.text || comment.comment || '',
                    name: comment.name || '',
                    comment_image_url: comment.comment_image_url,
                    active: comment.active
                }
                : { text: comment, name: '', active: false }
        )));
    }, [selectedPosts]);
    useEffect(() => {

        setLikes(selectedPosts?.likes || 0);
        setDeslikes(selectedPosts?.deslikes || 0);
        if (!selectedPosts?.id) return;
        const data = {
            id: selectedPosts?.id,
            title: selectedPosts?.title,
        };
        const timeout = setTimeout(async () => {
            const result = await addViewRequisition({ setErrorMessage, data });
            if (result?.Status) {
                const updatedPost = {
                    ...selectedPosts,
                    viewsQuantity: (Number(selectedPosts.viewsQuantity) || 0) + 1
                };
                setSelectedPosts(updatedPost);
                onPostUpdated?.(updatedPost);
            }
        }, 15000);

        return () => {
            clearTimeout(timeout);
        };
    }, [selectedPosts, onPostUpdated, setSelectedPosts, setErrorMessage]);

    useEffect(() => {
        if (selectedPosts == null) return;

        const closeWithEscape = (event) => {
            if (event.key === 'Escape') setSelectedPosts(null);
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', closeWithEscape);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', closeWithEscape);
        };
    }, [selectedPosts, setSelectedPosts]);

    const addLike = async (event) => {
        event.stopPropagation();
        if (likeLoading || !selectedPosts?.id) return;

        setLikeLoading(true);
        const result = await addLikeRequisition(setErrorMessage, selectedPosts.id);
        if (result?.Status && Number.isInteger(result.likes)) {
            setLikes(result.likes);
            setSelectedPosts(prev => prev ? { ...prev, likes: result.likes, liked: result.liked } : prev);
            onPostUpdated?.({ ...selectedPosts, likes: result.likes, liked: result.liked });
        }
        setLikeLoading(false);
    };

    const desLike = async (event) => {
        event.stopPropagation();
        if (deslikeLoading || !selectedPosts?.id) return;

        setDeslikeLoading(true);
        const result = await deslikesRequisition(setErrorMessage, selectedPosts.id);
        if (result?.Status && Number.isInteger(result.deslikes)) {
            setDeslikes(result.deslikes);
            setSelectedPosts(prev => prev ? { ...prev, deslikes: result.deslikes, disliked: result.disliked } : prev);
            onPostUpdated?.({ ...selectedPosts, deslikes: result.deslikes, disliked: result.disliked });
        }
        setDeslikeLoading(false);
    };

    const repost = async (event) => {
        event.stopPropagation();
        if (repostedLoading || !selectedPosts?.id) return;

        setRepostedLoading(true);
        const result = await addRepostedRequisition({
            setErrorMessage,
            postId: selectedPosts.id
        });
        if (result?.Status) {
            setReposted(result.reposted);
            setSelectedPosts(prev => prev ? { ...prev, reposted: result.reposted } : prev);
            onPostUpdated?.({ ...selectedPosts, reposted: result.reposted });
        }
        setRepostedLoading(false);
    };

    useEffect(() => {
        setReposted(selectedPosts?.reposted === true);
    }, [selectedPosts]);

    return (
        <section
            className={`PostsActive ${selectedPosts != null ? 'flex' : 'hidden'} fixed left-0 z-100`}
            onClick={() => setSelectedPosts(null)}
        >
            <article className="postsContent" onClick={(event) => event.stopPropagation()}>


                <button
                    type="button"
                    className="postsActive-close text-sm"
                    onClick={() => setSelectedPosts(null)}
                    aria-label="Fechar publicação"
                >
                    X
                </button>
                <div className="postsActive-author mt-7!">
                    <ProfileAvatar
                        src={selectedPosts?.image_url}
                        isOnline={selectedPosts?.active}
                        alt="Imagem do autor"
                    />
                    <p>{selectedPosts?.name}</p>
                </div>

                <div className="postsActive-body">
                    <h1 className='font-bold'>{selectedPosts?.title}</h1>
                    <p className="postsActive-description font-medium">{selectedPosts?.description}</p>
                </div>

                {selectedPosts?.post_image_url && (
                    <div className="postsActive-image-container">
                        <div
                            className="postsActive-image-blur"
                            style={{ backgroundImage: `url(${selectedPosts.post_image_url})` }}
                        />
                        <img
                            src={selectedPosts.post_image_url}
                            alt="Imagem da publicação"
                            className="postsActive-image-original"
                        />
                    </div>
                )}

                <div className="postsActive-likes">
                    <button type="button" onClick={addLike} disabled={likeLoading} aria-label="Curtir publicação">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M7 10v12" />
                            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L13 2a3 3 0 0 1 2 3.88Z" />
                        </svg>
                        <span>{likes}</span>
                    </button>
                    <button type="button" onClick={desLike} disabled={deslikeLoading} aria-label="Descurtir publicação">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 14V2" />
                            <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L11 22a3 3 0 0 1-2-3.88Z" />
                        </svg>
                        <span>{deslikes}</span>
                    </button>
                    <div className="postsActive-views" title="Quantidade de views">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span>{selectedPosts?.viewsQuantity}</span>
                    </div>
                    <div
                        onClick={repost}
                        aria-disabled={repostedLoading}
                        aria-label={reposted ? "Remover republicação" : "Republicar publicação"}
                        aria-pressed={reposted}
                        title={reposted ? "Remover republicação" : "Republicar"}
                        className="postsActive-views cursor-pointer"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke={reposted ? "#1DA1F2" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 2l4 4-4 4" />
                            <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                            <path d="M7 22l-4-4 4-4" />
                            <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                        </svg>
                    </div>
                </div>
                {selectedPosts?.chart_value && selectedPosts?.chart_type && (
                    <div className="postsActive-chart flex flex-col items-center justify-center">
                        <ResponsiveContainer width="100%" height={300}>
                            {selectedPosts.chart_type === 'bar' ? (

                                <BarChart data={selectedPosts.chart_value.map((value, index) => ({ name: `Item ${index + 1}`, value }))}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="value" fill="#8884d8" />
                                </BarChart>
                            ) : (
                                <LineChart data={selectedPosts.chart_value.map((value, index) => ({ name: `Item ${index + 1}`, value }))}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" fontSize={12} />
                                    <YAxis fontSize={12} />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
                                </LineChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                )}
                {
                    selectedPosts?.qrcode ? (
                        <div className="postsActive-qrcode flex flex-col items-center justify-center">
                            <h2 className='font-bold'>QR Code</h2>
                            <img src={selectedPosts.qrcode} alt="QR Code" />
                        </div>
                    ) : null
                }
                {selectedPosts?.globe && (
                    <div className="flex flex-col items-center justify-center">
                        <h2 className="font-bold">Localização</h2>
                        <Globe
                            markers={globeMarkers}
                            className="max-w-lg"
                        />
                    </div>
                )}
                <form className='flex flex-col gap-3 mt-4' onSubmit={handleCreateComment}>
                    <input type="text" className='commentInput' name='commentInput' placeholder='Digite Seu Comentario' required />
                    <SpecularButton size="md" type="submit" disabled={commentLoading}>
                        {commentLoading ? 'Enviando...' : 'Enviar Comentário'}
                    </SpecularButton>
                </form>
                <div className="comments">
                    {comments.map((comment, index) => (
                        <div key={`comment-${index}-${comment.text}`} className="comment">
                            <div>
                                <ProfileAvatar
                                    src={comment.comment_image_url}
                                    isOnline={comment.active}
                                    alt="Imagem do autor"
                                />

                                <p>{comment.name}</p>
                            </div>

                            <p>{comment.text}</p>
                        </div>
                    ))}

                    {!comments.length && (
                            <p>Nenhum comentário ainda.</p>
                    )}

                </div>
            </article>
        </section>
    );
}

