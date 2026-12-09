import { useEffect, useState } from "react";
import { useRequestStore } from "../stores/requestStore";
import RequestComponent from "../components/request";
import { useAuthStore } from "../stores/authStore";

import "../styles/requests-view-style.css"
import type { RequestGetResponse } from "../types/request";
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

export default function AvailableRequestsView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [selectedType, setSelectedType] = useState("all")

    const current_user_id = useAuthStore((state) => state.current_user?.id)
    const RequestStore = useRequestStore()

    useEffect(() => {
        setError(null)
        const get_available_requests = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            const resp = await RequestStore.get_available_requests()
            if (!resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        get_available_requests()
    }, [])

    const filtered_requests = RequestStore.requests.filter((request: RequestGetResponse) => {
        if (selectedType == "all") return true
        return request.type == selectedType
    })

    return (
        <div className="available-requests">
            <div className="available-requests-title">
                Доступные заявки
            </div>
            <div className="filter-btns">
                <button
                    className={`filter-btn ${selectedType == "all" ? "active" : ""}`}
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setSelectedType("all")
                    }}
                >Все заявки</button>
                <button
                    className={`filter-btn ${selectedType == "Existing location request" ? "active" : ""}`}
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setSelectedType("Existing location request")
                    }}
                >Заявки на локации из каталога сайта</button>
                <button
                    className={`filter-btn ${selectedType == "Custom location request" ? "active" : ""}`}
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setSelectedType("Custom location request")
                    }}
                >Заявки на индивидуальные локации</button>
                <button
                    className={`filter-btn ${selectedType === "Ready tour request" ? "active" : ""}`}
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setSelectedType("Ready tour request")
                    }}
                >Заявки на готовые туры</button>
            </div>
            <div className="requests-cont">
                {filtered_requests.length > 0
                    && current_user_id
                    && filtered_requests.map((request) => <RequestComponent key={request.id} request={request} />)}

                {filtered_requests.length == 0 && <div className="no-requests">Заявки не найдены.</div>}
            </div>

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}