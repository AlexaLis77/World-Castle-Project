import deletionIcon from '../assets/deletion-icon.svg';

import { useState } from "react";
import { BASE_API_URL } from "../config";
import { useTravelStore } from "../stores/travelStore";
import type { TravelRead } from "../types/travel";
import type { TravelPhotoRead } from "../types/travel_photo";
import PopUpMessage from "./popup-msg";
import DownloadIndicator from "./download-indicator";

export default function TravelSpreadSheet({ travel, photos, onClose, user_id }: { travel: TravelRead, photos: TravelPhotoRead[], onClose: () => void, user_id?: number }) {
    const travel_photos = photos.filter((photo) => photo.travel_id == travel.id)
    const delete_travel = useTravelStore((state) => state.deleteTravel)

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const formatted_date_from = new Date(travel.date_from).toLocaleDateString('ru-RU')
    const formatted_date_to = new Date(travel.date_to).toLocaleDateString('ru-RU')
    return (
        <div className="album-overlay">
            <div className={`travel-cont ${travel.template ? travel.template : "template-1"}`}>
                <div className="left-page">
                    <div className="travel-title">{travel.title}</div>
                    <div className="travel-date">{`${formatted_date_from}—${formatted_date_to}`}</div>
                    <div className="travel-location">{travel.location_name}</div>
                    {travel_photos[1] && (
                        <img src={`${BASE_API_URL}/${travel_photos[1].photo_url}`} className="left-page-photo" />
                    )}
                </div>

                <div className="right-page">
                    {travel_photos[2] && (
                        <img src={`${BASE_API_URL}/${travel_photos[2].photo_url}`} className="right-page-photo-1" />
                    )}
                    {travel_photos[3] && (
                        <img src={`${BASE_API_URL}/${travel_photos[3].photo_url}`} className="right-page-photo-2" />
                    )}
                    <div className="travel-impressions">{travel.impressions}</div>
                </div>
            </div>

            <div className="album-btns">
                <button
                    className="album-btn close"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        onClose()
                    }}
                >✕</button>
                {user_id &&
                    <button
                        className="album-btn delete"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setError(null)
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)
                            const resp = await delete_travel(travel.id)
                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingComplete(true)
                                setIsLoadingStatusVisible(false)
                                onClose()
                            }
                        }}
                    ><img className="deletion-icon" src={deletionIcon} /></button>
                }
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}