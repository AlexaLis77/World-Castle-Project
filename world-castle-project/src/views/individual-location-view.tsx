import deletionIcon from '../assets/deletion-icon.svg';

import { useEffect, useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useNavigate, useParams } from "react-router"
import type { LocationRead } from "../types/location"

import "../styles/individual-location-view.css"
import { useCommentStore } from "../stores/commentStore"
import CommentComponent from "../components/comment"
import { useAuthStore } from "../stores/authStore"
import LocationMapPoint from "../components/location_map_point"
import { BASE_API_URL } from "../config"
import PopUpMessage from "../components/popup-msg"
import DownloadIndicator from "../components/download-indicator"

export default function IndividualLocationView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [currentLocation, setCurrentLocation] = useState<LocationRead | null>(null)
    const [commentContent, setCommentContent] = useState<string>("")
    const [rating, setRating] = useState(0)

    const navigate = useNavigate()

    const params = useParams()
    const location_id = Number(params.locationID)

    const current_user = useAuthStore((state) => state.current_user)

    const LocationStore = useLocationStore()
    const CommentStore = useCommentStore()

    useEffect(() => {
        setError(null)
        const getLocationInfo = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            if (location_id) {
                const received_location = LocationStore.locations.find((location) => location.id == location_id)
                if (received_location) {
                    setCurrentLocation(received_location)
                    setIsLoadingComplete(true)
                    setIsLoadingStatusVisible(false)
                } else {
                    setIsLoadingStatusVisible(false)
                    setError("Информация о локации не найдена!")
                }
            }
        }
        getLocationInfo()
    }, [])

    useEffect(() => {
        setError(null)
        const getComments = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            if (location_id) {
                const received_comments = await CommentStore.getCommentsToLocation(location_id)
                if (!received_comments.success) {
                    setError(received_comments.error)
                    setIsLoadingStatusVisible(false)
                } else {
                    setIsLoadingComplete(true)
                    setIsLoadingStatusVisible(false)
                }
            }
        }
        getComments()
    }, [])

    return (
        <div className="location-page">
            <h1 className="location-name">
                {currentLocation?.name}
            </h1>
            <div className="general-info-and-photo">
                <div className="general-info">
                    <h2 class-name="general-info-header">Общие сведения:</h2>
                    <p className="country">{`Страна: ${currentLocation?.country}`}</p>
                    <p className="year">{`Год постройки: ${currentLocation?.built_year}`}</p>
                    <p className="status">{`Статус локации: ${currentLocation?.location_status}`}</p>
                </div>
                <div className="photo">
                    <img src={currentLocation?.title_image_path ?
                        `${BASE_API_URL}/${currentLocation.title_image_path}` :
                        "/images/location_placeholder.png"} />
                </div>
            </div>

            {current_user && current_user.id && current_user.role == "traveler" &&
                <button
                    className="send-request-btn"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate(`/users/${current_user.id}/sent-requests?location_id=${location_id}`)
                    }}
                >Отправить заявку</button>
            }

            <div className="location-description-and-map">
                <h3 className="location-description-header">Описание локации</h3>
                <div className="description-and-map-cont">
                    <p>{currentLocation?.description}</p>
                    {currentLocation?.name && <LocationMapPoint location_name={currentLocation?.name} />}
                </div>
            </div>

            <div className="comments">
                <h3 className="comments-header">Комментарии</h3>
                {CommentStore.comments[location_id]?.length == 0 && (<p className="no-comments-msg">Похоже комментариев ещё нет.</p>)}

                {current_user ? (
                    <div className="leave-a-comment">
                        <div className="leave-a-comment-msg">Поделитесь впечатлениями!</div>
                        <div className="rating-input">
                            {Array(5).fill(null).map((_, index) => {
                                const starValue = 5 - index
                                const isActive = starValue <= rating
                                return (
                                    <label key={`star${starValue}`} htmlFor={`star${starValue}`} className={`star-rating-label${isActive ? "-active" : ""}`}>
                                        <input
                                            type="radio"
                                            name="rating"
                                            className="star-rating"
                                            id={`star${starValue}`}
                                            value={starValue}
                                            checked={rating == starValue}
                                            onChange={() => {
                                                setRating(starValue)
                                            }}
                                        ></input>
                                        ★</label>
                                )
                            })}
                        </div>
                        <input
                            onChange={(ev) => {
                                setCommentContent(ev.target.value)
                            }}
                            value={commentContent}
                            id="comment-input"
                            placeholder="Введите Ваш комментарий..."
                        ></input>
                        <button
                            className="add-comment-btn"
                            onClick={async (ev) => {
                                ev.stopPropagation()
                                setIsLoadingComplete(false)
                                setIsLoadingStatusVisible(true)
                                if (location_id) {
                                    let resp = await CommentStore.addComment({ content: commentContent, rating: rating }, location_id)
                                    if (!resp.success) {
                                        setError(resp.error)
                                        setIsLoadingStatusVisible(false)
                                    } else {
                                        setCommentContent("")
                                        setIsLoadingComplete(true)
                                        setIsLoadingStatusVisible(false)
                                    }
                                }
                            }}
                        >Добавить комментарий</button>
                    </div>) :
                    <div>Войдите, чтобы оставить комментарий!</div>
                }
                <div className="comments-grid">
                    {CommentStore.comments[location_id]?.length > 0 &&
                        CommentStore.comments[location_id].map((comment) => <CommentComponent key={comment.id} comment={comment} />)
                    }
                </div>
            </div>
            
            {current_user && current_user.id == currentLocation?.creator_id && (
                <button
                    className="delete-location-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setError(null)
                        setIsLoadingComplete(false)
                        setIsLoadingStatusVisible(true)

                        const res = await LocationStore.deleteLocation(location_id)
                        if (!res.success) {
                            setError(res.error)
                            setIsLoadingStatusVisible(false)
                        } else {
                            setIsLoadingComplete(true)
                            setIsLoadingStatusVisible(false)
                            navigate(-1)
                        }
                    }}
                >
                    <img className="deletion-icon" src={deletionIcon} />
                </button>
            )}

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}