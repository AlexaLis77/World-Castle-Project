import { useEffect, useState } from "react";
import type { TourOperatorRead, UserRead } from "../types/user";
import { useUserStore } from "../stores/userStore";
import { Link } from "react-router";
import { BASE_API_URL } from "../config";
import PopUpMessage from "./popup-msg";
import DownloadIndicator from "./download-indicator";

export default function OperatorCard({ tour_operator }: { tour_operator: UserRead }) {
    const get_operator_info = useUserStore((state) => state.getTourOperatorInfo)
    const [operatorInfo, setOperatorInfo] = useState<TourOperatorRead | null>(null)

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    useEffect(() => {
        setError(null)
        const get_info = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            const resp = await get_operator_info(tour_operator.id)
            if ("company_name" in resp) {
                setOperatorInfo(resp)
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            } else {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            }
        }
        get_info()
    }, [])

    return (
        <Link className="to-operator-page" to={`/users/${tour_operator.id}`}>
            <div className="operator-card">
                <div className="operator-photo">
                    <img src={tour_operator.profile_image_path ? `${BASE_API_URL}/${tour_operator.profile_image_path}` : "/images/avatar_placeholder.png"} />
                </div>
                <div className="operator-name-and-email">
                    <div className="operator-name">{tour_operator.username}</div>
                    <div className="operator-email">{tour_operator.email}</div>
                </div>

                <div className="additional-operator-info">
                    <div className="operator-company-name">{operatorInfo?.company_name}</div>
                    <div className="operator-phone">{operatorInfo?.phone}</div>
                    <div className="operator-specialty">{operatorInfo?.specialty}</div>
                </div>
            </div>

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </Link>
    )
}