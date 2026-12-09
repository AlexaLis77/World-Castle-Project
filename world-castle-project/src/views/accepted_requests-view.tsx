import { useEffect, useState } from "react";
import { useRequestStore } from "../stores/requestStore";
import RequestComponent from "../components/request";
import { useAuthStore } from "../stores/authStore";

import "../styles/requests-view-style.css"
import type { RequestGetResponse } from "../types/request";
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

export default function AcceptedRequestsView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [selectedType, setSelectedType] = useState("all")

    const current_user = useAuthStore((state) => state.current_user)
    const RequestStore = useRequestStore()

    useEffect(() => {
        setError(null)
        if (current_user) {
            const get_accepted_requests = async () => {
                setIsLoadingComplete(false)
                setIsLoadingStatusVisible(true)
                const resp = await RequestStore.get_accepted_requests()
                if (!resp.success) {
                    setError(resp.error)
                    setIsLoadingStatusVisible(false)
                } else {
                    setIsLoadingComplete(true)
                    setIsLoadingStatusVisible(false)
                }
            }
            get_accepted_requests()
        }
    }, [])

    const filtered_requests = RequestStore.accepted_requests?.filter((request: RequestGetResponse) => {
        if (selectedType == "all") return true
        return request.type == selectedType
    })

    return (
        <div className="accepted-requests">
            <div className="accepted-requests-title">
                Принятые заявки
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
                {filtered_requests?.length > 0
                    && filtered_requests.map((request) => <RequestComponent key={request.id} request={request} />)}
                
                {filtered_requests.length == 0 && <div className="no-requests">Заявки не найдены.</div>}
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}