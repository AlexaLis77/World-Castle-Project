import { BASE_API_URL } from "../config";
import type { TourPhotoRead } from "../types/tour_photo";
import type { TourRead } from "../types/tour";
import { useState } from "react";
import ReadyTourRequestCreationForm from "./request_creation_form_ready_tour";
import type { UserRead } from "../types/user";
import { useTourStore } from "../stores/tourStore";
import PopUpMessage from "./popup-msg";
import DownloadIndicator from "./download-indicator";

export default function TourComponent({ tour, photos, active_user }: { tour: TourRead, photos: TourPhotoRead[], active_user: UserRead }) {
    const [isRequestCreationOpen, setIsRequestCreationOpen] = useState(false)

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const tour_photos = photos.filter((photo) => photo.tour_id == tour.id)
    const delete_tour = useTourStore((state) => state.deleteTour)

    return (
        <div className="tour-cont">
            <div className="tour-photos">
                {tour_photos.map((photo) => (<div className="photo-cont"><img src={`${BASE_API_URL}/${photo.photo_url}`} /></div>))}
            </div>
            <div className="tour-info">
                <div className="tour-title">{tour.title}</div>
                <div className="tour-location">{tour.location_name}</div>
                <div className="tour-price">{tour.price} руб.</div>
                <div className="tour-description">{tour.description}</div>
                {active_user.role == "traveler" &&
                    <button
                        className="send-request-for-tour"
                        onClick={(ev) => {
                            ev.stopPropagation()
                            setIsRequestCreationOpen(true)
                        }}
                    >Выбрать тур</button>
                }
                {active_user.role == "tour operator" &&
                    <button
                        className="delete-tour-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)
                            const resp = await delete_tour(tour.id)
                            if (!resp.success) {
                                setError(resp.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingComplete(true)
                                setIsLoadingStatusVisible(false)
                            }
                        }}
                    >Удалить тур</button>
                }
            </div>

            {isRequestCreationOpen &&
                <div className="request-creation-form-overlay">
                    <ReadyTourRequestCreationForm active_user_id={active_user.id} tour_operator_id={tour.tour_operator_id} location_id={tour.location_id} onClose={() => setIsRequestCreationOpen(false)} />
                </div>
            }

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}