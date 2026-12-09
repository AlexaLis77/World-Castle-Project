
import { useState } from "react";
import { BASE_API_URL } from "../config";
import { useAuthStore } from "../stores/authStore";
import { useCommentStore } from "../stores/commentStore";
import type { CommentRead } from "../types/comment";
import PopUpMessage from "./popup-msg";
import DownloadIndicator from "./download-indicator";

export default function CommentComponent({ comment }: { comment: CommentRead }) {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const current_user = useAuthStore((state) => state.current_user)
    const delete_comment = useCommentStore((state) => state.deleteComment)

    return (
        <div className="comment-cont">
            <div className="user-photo-in-comment">
                <img src={comment.profile_image_path ?
                    `${BASE_API_URL}/${comment.profile_image_path}` :
                    "/images/avatar_placeholder.png"} />
            </div>
            <div className="username-in-comment">{comment.author_username}</div>
            <div className="rating">
                {Array(comment.rating).fill(null).map((_) => (<div className="star">⭐</div>))}
            </div>
            <div className="comment-content">
                {comment.content}
            </div>

            {current_user && current_user.id == comment.user_id && (
                <button
                    className="delete-comment-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setIsLoadingComplete(false)
                        setIsLoadingStatusVisible(true)
                        const res = await delete_comment(comment.id, comment.location_id)
                        if (!res.success) {
                            setError(res.error)
                            setIsLoadingStatusVisible(false)
                        } else {
                            setIsLoadingComplete(true)
                            setIsLoadingStatusVisible(false)
                        }
                    }}
                >Удалить</button>
            )}

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}