import { useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useRequestStore } from "../stores/requestStore"
import LocationSelect from "./location_select"
import LocationMapPicker from "./location_map_picker"
import PopUpMessage from "./popup-msg"
import DownloadIndicator from "./download-indicator"

interface RequestFormState {
    message: string,
    location_id: number | null,
    type: string,
    location_name: string | null,
}
export default function RequestCreationForm({ page_owner_id, redirected_from_location_id }: { page_owner_id: number, redirected_from_location_id?: number }) {
    const [requestData, setRequestData] = useState<RequestFormState>({
        message: "Мечтаю посетить это место. Пожалуйста, рассмотрите мою заявку!",
        location_id: redirected_from_location_id ? redirected_from_location_id : null,
        type: "Existing location request",
        location_name: null
    })
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const LocationStore = useLocationStore()
    const RequestStore = useRequestStore()

    return (
        <div className="create-request-form">
            <div className="form-sides">
                <div className="left-form-side">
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
                    <div className="request-location-cont">
                        <div className="request-location-input">Выберите локацию из списка: </div>
                        <LocationSelect locations={LocationStore.locations} data={requestData} setData={setRequestData} />
                    </div>
                    <div className="custom-location-select-msg">Желаемой локации нет в списке? Используйте карту для создания индивидуальной заявки!</div>
                    {requestData.location_name && (
                        <div className="selected-location">
                            {`Выбрана локация: ${requestData.location_name}`}
                        </div>
                    )}
                </div>

                <div className="right-form-side">
                    <div className="custom-location-select">
                        <LocationMapPicker
                            selected_location={requestData.location_name}
                            onConfirm={(selected_name) => {
                                setRequestData({
                                    ...requestData,
                                    location_id: null,
                                    location_name: selected_name,
                                    type: "Custom location request"
                                });
                            }}
                        />
                    </div>
                </div>
            </div>

            <button
                className="create-request-btn"
                onClick={async (ev) => {
                    ev.stopPropagation()
                    setError(null)
                    setIsLoadingComplete(false)
                    setIsLoadingStatusVisible(true)
                    const resp = await RequestStore.create_request({
                        message: requestData.message,
                        location_id: requestData.location_id,
                        type: requestData.type,
                        individual_location_name: requestData.location_name
                    },
                        page_owner_id)
                    if (!resp.success) {
                        setError(resp.error)
                        setIsLoadingStatusVisible(false)
                    } else {
                        setIsLoadingComplete(true)
                        setIsLoadingStatusVisible(false)
                    }
                }}
            >Создать заявку!</button>

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}