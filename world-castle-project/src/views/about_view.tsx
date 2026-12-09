import { useParams } from "react-router";
import { useEffect, useState } from "react";
import type { TourOperatorRead } from "../types/user";
import { useUserStore } from "../stores/userStore";
import { useAuthStore } from "../stores/authStore";
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

import "../styles/about-view-style.css"

interface NewTourOperatorInfoState {
    company_name: string,
    phone: string,
    specialty: string
}

export default function AboutView() {
    const [allowEdit, setAllowEdit] = useState(false)
    const [isUpdateRequired, setIsUpdateRequired] = useState(false)
    const [currentTourOperator, setCurrentTourOperator] = useState<TourOperatorRead | null>(null)
    const [newTourOperatorInfo, setNewTourOperatorInfo] = useState<NewTourOperatorInfoState>({
        company_name: currentTourOperator?.company_name ? currentTourOperator.company_name : "",
        phone: currentTourOperator?.phone ? currentTourOperator.phone : "",
        specialty: currentTourOperator?.specialty ? currentTourOperator.specialty : ""
    })

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const getTourOperatorInfo = useUserStore((state) => state.getTourOperatorInfo)
    const updateTourOperator = useUserStore((state) => state.updateTourOperatorInfo)
    const params = useParams()
    const page_owner_id = Number(params.userID)

    const current_user = useAuthStore((state) => state.current_user)


    useEffect(() => {
        setIsUpdateRequired(false)
        const getInfo = async (page_owner_id: number) => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            const received_info = await getTourOperatorInfo(page_owner_id)
            if ("company_name" in received_info) {
                setCurrentTourOperator(received_info)
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            } else {
                setError(received_info.error)
                setIsLoadingStatusVisible(false)
            }
        }
        getInfo(page_owner_id)
    }, [isUpdateRequired])

    return (
        <div className="about-view">
            <div className="about-info-cont">

                <div className="company-name-cont">
                    <div className="company-name-title">Наименование компании:</div>
                    <div className="company-name">
                        {allowEdit
                            ? <input
                                className="company-name-input"
                                value={newTourOperatorInfo.company_name}
                                onChange={(ev) => {
                                    setNewTourOperatorInfo({
                                        ...newTourOperatorInfo,
                                        company_name: ev.target.value
                                    })
                                }}
                                placeholder="Укажите наименование компании..."
                            ></input>
                            : <div>{currentTourOperator?.company_name ? currentTourOperator.company_name : "Не указано"}</div>
                        }
                    </div>
                </div>

                <div className="operator-phone-cont">
                    <div className="operator-phone-title">Телефон для связи:</div>
                    <div className="operator-phone">
                        {allowEdit
                            ? <input
                                className="operator-phone-input"
                                value={newTourOperatorInfo.phone}
                                onChange={(ev) => {
                                    setNewTourOperatorInfo({
                                        ...newTourOperatorInfo,
                                        phone: ev.target.value
                                    })
                                }}
                                placeholder="Укажите телефон для связи..."
                            ></input>
                            : <div>{currentTourOperator?.phone ? currentTourOperator.phone : "Не указано"}</div>
                        }
                    </div>
                </div>

                <div className="specialty-cont">
                    <div className="specialty-title">Сфера деятельности:</div>
                    <div className="specialty">
                        {allowEdit
                            ? <input
                                className="specialty-input"
                                value={newTourOperatorInfo.specialty}
                                onChange={(ev) => {
                                    setNewTourOperatorInfo({
                                        ...newTourOperatorInfo,
                                        specialty: ev.target.value
                                    })
                                }}
                                placeholder="Укажите Вашу сферу деятельности..."
                            ></input>
                            : <div>{currentTourOperator?.specialty ? currentTourOperator.specialty : "Не указано"}</div>
                        }
                    </div>
                </div>
            </div>

            {allowEdit &&
                <button
                    className="save-new-info-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setError(null)
                        setIsLoadingComplete(false)
                        setIsLoadingStatusVisible(true)
                        if (current_user) {
                            const resp = await updateTourOperator({
                                company_name: newTourOperatorInfo.company_name,
                                phone: newTourOperatorInfo.phone,
                                specialty: newTourOperatorInfo.specialty
                            }, current_user?.id)

                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingComplete(true)
                                setIsLoadingStatusVisible(false)
                            }
                        }
                        setAllowEdit(false)
                        setIsUpdateRequired(true)
                    }}
                >Сохранить изменения</button>
            }

            {!allowEdit && current_user?.id == page_owner_id &&
                <button
                    className="edit-info-btn"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setAllowEdit(true)
                    }}
                >Редактировать</button>
            }
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}