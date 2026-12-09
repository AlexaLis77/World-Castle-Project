import { useNavigate } from "react-router";
import { useRequestStore } from "../stores/requestStore";
import type { RequestGetResponse } from "../types/request";
import { useChatStore } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";
import { useState } from "react";
import PopUpMessage from "./popup-msg";
import DownloadIndicator from "./download-indicator";

const REQUEST_TYPE_DICT: Record<string, string> = {
    "Existing location request": "Заявка на локацию из каталога сайта",
    "Custom location request": "Заявка с выбором индивидуальной локации",
    "Ready tour request": "Заявка на заранее подготовленный тур"
}

const REQUEST_STATUS_DICT: Record<string, string> = {
    "pending": "На рассмотрении",
    "accepted": "Принята",
    "canceled": "Отменена",
    "completed": "Завершена"
}

export default function RequestComponent({ request }: { request: RequestGetResponse }) {
    const RequestStore = useRequestStore()
    const navigate = useNavigate()
    const get_or_create_chat_room = useChatStore((state) => state.create_or_get_room)

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const current_user = useAuthStore((state) => state.current_user)

    return (
        <div className="request-card">
            <div className="request-header">
                <div className="request-number">{`Заявка №${request.id}`}</div>
                <div className="request-type">{REQUEST_TYPE_DICT[request.type]}</div>
            </div>

            <div className="request-name-and-status">
                <div className="request-location">Локация: {request.individual_location_name}</div>
                <div className="request-msg">{request.message}</div>
                <div className="request-status">{REQUEST_STATUS_DICT[request.status]}</div>
            </div>

            <div className="request-sender-and-receiver">
                <div className="request-sender">Путешественник: {request.traveler_name}</div>
                <div className="request-receiver">{request.tour_operator_name ? `Туроператор: ${request.tour_operator_name}` : "Заявка в поиске идеального туроператора!"}</div>
            </div>

            {request.status == "pending" && current_user?.role == "tour operator" && (
                <div className="accept-request-cont">
                    <button
                        className="accept-request-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setError(null)
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)

                            const resp = await RequestStore.accept_request(request.id)
                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                const resp = await get_or_create_chat_room(request.traveler_user_id)
                                if (!resp.success) {
                                    setError(resp.error)
                                    setIsLoadingStatusVisible(false)
                                } else {
                                    setIsLoadingComplete(true)
                                    setIsLoadingStatusVisible(false)
                                }
                            }

                        }}
                    >Принять заявку</button>
                </div>
            )}


            <div className="options-btns-cont">
                {request.status == "accepted" && (
                    <button
                        className="complete-request-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setError(null)
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)

                            const resp = await RequestStore.complete_request(request.id)
                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingStatusVisible(false)
                                setIsLoadingComplete(true)
                            }
                        }}
                    >Закрыть заявку</button>)}

                {current_user?.role == "traveler" && request.status != "canceled" &&
                    <button
                        className="cancel-request-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setError(null)
                            setIsLoadingStatusVisible(true)
                            setIsLoadingComplete(false)

                            const resp = await RequestStore.cancel_request(request.id)
                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingStatusVisible(false)
                                setIsLoadingComplete(true)
                            }
                        }}
                    >Отменить заявку</button>
                }
                {request.status == "accepted" &&
                    (
                        <button
                            className="to-chat-btn"
                            onClick={async (ev) => {
                                ev.stopPropagation()
                                setError(null)
                                const resp = await get_or_create_chat_room(request.traveler_user_id)
                                if (resp.success && current_user?.id) {
                                    navigate(`/users/${current_user.id}/chats?roomID=${resp.data?.id}`)
                                } else {
                                    setError(resp.error)
                                }
                            }}
                        >Открыть чат</button>

                    )
                }
            </div>


            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}