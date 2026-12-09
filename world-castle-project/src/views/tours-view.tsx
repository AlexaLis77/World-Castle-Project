import { useEffect, useState } from "react"
import { useTourPhotoStore } from "../stores/tourPhotoStore"
import { useTourStore } from "../stores/tourStore"
import TourComponent from "../components/tour"
import { useAuthStore } from "../stores/authStore"
import PopUpMessage from "../components/popup-msg"
import DownloadIndicator from "../components/download-indicator"

import "../styles/tours-view-style.css"

export default function ToursView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const tours = useTourStore((state) => state.tours)
    const tours_photos = useTourPhotoStore((state) => state.tour_photos)

    const get_tours = useTourStore((state) => state.getAllTours)
    const get_photos = useTourPhotoStore((state) => state.getAllTourPhotos)

    const current_user = useAuthStore((state) => state.current_user)

    const ITEMS_PER_LOAD = 2
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD)

    useEffect(() => {
        setError(null)
        const getTours = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            const resp = await get_tours()
            if (resp && !resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getTours()
    }, [])

    useEffect(() => {
        setError(null)
        const getPhotosToTours = async () => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            const resp = await get_photos()
            if (resp && !resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getPhotosToTours()
    }, [])

    return (
        <div className="tours-view">
            <div className="tours">
                {tours.length > 0 && current_user && (
                    <>
                        {tours.slice(0, visibleCount).map((tour) => (
                            <TourComponent key={tour.id} tour={tour} photos={tours_photos} active_user={current_user} />
                        ))}
                        {visibleCount < tours.length && (
                            <button
                                className="load-more-btn"
                                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_LOAD)}
                            >Показать ещё</button>
                        )}
                    </>
                )}
                
                {current_user && tours.length == 0 && <div className="tours-msg">Нет доступных туров.</div>}

                {!current_user && <div className="tours-msg">Войдите для просмотра туров.</div>}
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}