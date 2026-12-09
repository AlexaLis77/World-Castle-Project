import ContactIcon from "../assets/contact-icon.png"

import { Link, Outlet, useNavigate, useParams } from "react-router"
import { useAuthStore } from "../stores/authStore"
import { useUserStore } from "../stores/userStore"
import { BASE_API_URL } from "../config"
import { useEffect, useState } from "react"
import { useLocationStore } from "../stores/locationStore"

import "../styles/profile-layout-style.css"
import { useChatStore } from "../stores/chatStore"
import PopUpMessage from "../components/popup-msg"
import DownloadIndicator from "../components/download-indicator"


export default function ProfileLayout() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const AuthStore = useAuthStore()
    const UserStore = useUserStore()
    const LocationStore = useLocationStore()

    const navigate = useNavigate()

    const params = useParams()
    const page_owner_id = Number(params.userID)
    const page_owner = UserStore.users.find((user) => user.id == page_owner_id)

    const current_user = AuthStore.current_user
    const get_or_create_chat_room = useChatStore((state) => state.create_or_get_room)

    useEffect(() => {
        setError(null)
        const getLocations = async () => {
            const resp = await LocationStore.getAll()
            if (!resp.success) {
                setError(resp.error)
            } else {
                return
            }
        }
        getLocations()
    }, [])

    return (
        <div className="profile-layout">
            {page_owner?.role == "tour operator" && current_user?.id != page_owner_id &&
                <button
                    className="ask-operator-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        const resp = await get_or_create_chat_room(page_owner_id)
                        if (resp.success && current_user?.id) {
                            navigate(`/users/${current_user.id}/chats?roomID=${resp.data?.id}`)
                        }
                    }}
                >
                    <img src={ContactIcon} className="contact-icon"/>
                </button>
            }

            <div className="user-info">
                <div className="profile-photo-cont">
                    <div className="profile-photo">
                        <img src={page_owner?.profile_image_path ?
                            `${BASE_API_URL}/${page_owner.profile_image_path}` :
                            "/images/avatar_placeholder.png"} />
                    </div>

                    {current_user?.id == page_owner?.id &&
                        <label htmlFor="new-profile-photo" className="new-profile-photo">
                            <input
                                id="new-profile-photo"
                                type="file"
                                accept="image/*"
                                onChange={async (ev) => {
                                    setError(null)
                                    setIsLoadingStatusVisible(true)
                                    setIsLoadingComplete(false)
                                    const file = ev.target.files?.[0]
                                    if (file) {
                                        let resp = await AuthStore.addPhoto(file)
                                        if (!resp.success) {
                                            setError(resp.error)
                                            setIsLoadingStatusVisible(false)
                                        } else {
                                            setIsLoadingComplete(true)
                                            setIsLoadingStatusVisible(false)
                                        }
                                    } else {
                                        return
                                    }
                                }}
                            ></input>
                            Изменить фото профиля</label>
                    }
                </div>

                <div className="user-general-info">
                    <div className="username">
                        {page_owner?.username}
                    </div>

                    {page_owner?.role == "tour operator" &&
                        <Link className="to-other-profile-segment" to="about">{page_owner_id == current_user?.id ? "О себе" : "О туроператоре"}</Link>
                    }

                    {current_user?.role == "traveler" && current_user.id == page_owner_id &&
                        <Link className="to-other-profile-segment" to="sent-requests">Отправленные заявки</Link>
                    }

                    {current_user?.role == "tour operator" && current_user.id == page_owner_id &&
                        <Link className="to-other-profile-segment" to="available-requests">Доступные заявки</Link>
                    }

                    {current_user?.role == "tour operator" && current_user.id == page_owner_id &&
                        <Link className="to-other-profile-segment" to="accepted-requests">Принятые заявки</Link>
                    }

                    {page_owner?.role == "traveler" &&
                        <Link className="to-other-profile-segment" to="main-profile">Путешествия</Link>
                    }

                    {page_owner?.role == "tour operator" &&
                        <Link className="to-other-profile-segment" to="main-profile">Туры</Link>
                    }

                    {current_user?.id == page_owner_id &&
                        <Link className="to-other-profile-segment" to="location-creation">Добавление локаций</Link>
                    }

                    {current_user?.id == page_owner_id &&
                        <Link className="to-other-profile-segment" to="chats">Чаты</Link>
                    }
                </div>
            </div>
            <div className="outlet-cont">
                <Outlet></Outlet>
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}