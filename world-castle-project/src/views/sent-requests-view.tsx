import { useEffect, useState } from "react";
import { useRequestStore } from "../stores/requestStore";
import RequestComponent from "../components/request";
import { useAuthStore } from "../stores/authStore";
import RequestCreationForm from "../components/request_creation_form";
import { useSearchParams } from "react-router";

import "../styles/requests-view-style.css"
import type { RequestGetResponse } from "../types/request";
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

export default function SentRequestsView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [isFormVisible, setIsFormVisible] = useState(false)
    const [selectedType, setSelectedType] = useState("all")

    const RequestStore = useRequestStore()

    const [SearchParams] = useSearchParams()
    const redirected_from_location_id = SearchParams.get("location_id") || null

    const current_user = useAuthStore((state) => state.current_user)

    useEffect(() => {
        setError(null)
        if (current_user?.role == "traveler") {
            const get_sent_requests = async () => {
                setIsLoadingComplete(false)
                setIsLoadingStatusVisible(true)
                const resp = await RequestStore.get_sent_requests()
                if (!resp.success) {
                    setError(resp.error)
                    setIsLoadingStatusVisible(false)
                } else {
                    setIsLoadingComplete(true)
                    setIsLoadingStatusVisible(false)
                }
            }
            get_sent_requests()
        }
    }, [current_user])

    const filtered_requests = RequestStore.sent_requests?.filter((request: RequestGetResponse) => {
        if (selectedType == "all") return true
        return request.type == selectedType
    })

    return (
        <div className="traveler-requests">
            <button
                className="create-request-msg"
                onClick={(ev) => {
                    ev.stopPropagation()
                    setIsFormVisible((prev) => !prev)
                }}
            >Отправить заявку</button>
            <div className={`creation-forms-wrapper ${isFormVisible ? "open" : ""}`}>
                <div className="create-request">
                    {current_user?.id && <RequestCreationForm page_owner_id={current_user.id} redirected_from_location_id={redirected_from_location_id ? Number(redirected_from_location_id) : undefined} />}
                </div>
            </div>

            <div className="sent-requests">
                <div className="sent-requests-title">
                    Отправленные заявки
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
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}