import { useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useRequestStore } from "../stores/requestStore"
import PopUpMessage from "./popup-msg"
import DownloadIndicator from "./download-indicator"

interface RequestFormState {
    message: string,
    location_id: number | null,
    type: string,
    location_name: string | null,
    tour_operator_id: number
}
export default function ReadyTourRequestCreationForm({ active_user_id, tour_operator_id, location_id, onClose }: { active_user_id: number, tour_operator_id: number, location_id: number, onClose: () => void }) {
    const [requestData, setRequestData] = useState<RequestFormState>({
        message: "Мечтаю посетить это место. Пожалуйста, рассмотрите мою заявку!",
        location_id: location_id,
        type: "Ready tour request",
        location_name: null,
        tour_operator_id: tour_operator_id
    })
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const RequestStore = useRequestStore()

    const selected_location = useLocationStore((state) => state.locations.find((location) => location.id == location_id))

    return (
        <div className="create-ready-tour-request-form">
            <div className="ready-tour-request-form-content">
                <div className="request-msg-cont">
                    <label htmlFor="request-msg-textarea">Введите Ваши пожелания: </label>
                    <textarea
                        onChange={(ev) => {
                            setRequestData({
                                ...requestData,
                                message: ev.target.value
                            })
                        }}
                        value={requestData.message}
                        id="request-msg-textarea"
                    ></textarea>
                </div>

                <div className="ready-tour-location">
                    Локация: {selected_location && selected_location.name && selected_location.name}
                </div>

                <button
                    className="create-request-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setIsLoadingComplete(false)
                        setIsLoadingStatusVisible(true)
                        const resp = await RequestStore.create_request({
                            message: requestData.message,
                            location_id: requestData.location_id,
                            type: requestData.type,
                            individual_location_name: requestData.location_name,
                            tour_operator_id: requestData.tour_operator_id
                        },
                            active_user_id)
                        if (!resp.success) {
                            setError(resp.error)
                            setIsLoadingStatusVisible(false)
                        } else {
                            onClose()
                            setIsLoadingComplete(true)
                            setIsLoadingStatusVisible(false)
                        }
                    }}
                >Создать заявку!</button>
            </div>

            <button
                className="album-btn close"
                onClick={(ev) => {
                    ev.stopPropagation()
                    onClose()
                }}
            >✕</button>

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}