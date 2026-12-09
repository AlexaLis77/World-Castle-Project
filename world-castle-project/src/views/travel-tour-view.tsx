import { useParams } from "react-router";
import { useTravelStore } from "../stores/travelStore";
import { useEffect, useState } from "react";
import { useAuthStore } from "../stores/authStore";

import "../styles/travel-tour-view-style.css";
import { useTravelPhotoStore } from "../stores/travelPhotoStore";
import { useUserStore } from "../stores/userStore";
import TravelCreationForm from "../components/travel_creation_form";
import TourCreationForm from "../components/tour_creation_form";
import { useTourStore } from "../stores/tourStore";
import { useTourPhotoStore } from "../stores/tourPhotoStore";
import TourComponent from "../components/tour";
import TravelAlbumCover from "../components/travel_album_cover";
import TravelSpreadSheet from "../components/travel_spread_sheet";
import type { TravelRead } from "../types/travel";
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

export default function TravelTourView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [isUpdateRequired, setIsUpdateRequired] = useState(false)
    const [isFormVisible, setIsFormVisible] = useState(false)
    const [openedTravel, setOpenedTravel] = useState<TravelRead | null>(null)


    const AuthStore = useAuthStore()
    const UserStore = useUserStore()

    const TravelStore = useTravelStore()
    const TravelPhotoStore = useTravelPhotoStore()

    const TourStore = useTourStore()
    const TourPhotoStore = useTourPhotoStore()

    const params = useParams()
    const page_owner_id = Number(params.userID)
    const page_owner = UserStore.users.find((user) => user.id == page_owner_id)

    const current_user = AuthStore.current_user

    useEffect(() => {
        setError(null)
        const getTravelsOrTours = async (page_owner_id: number) => {
            setIsLoadingComplete(false)
            setIsLoadingStatusVisible(true)
            let resp
            if (page_owner && page_owner.role == "traveler") {
                resp = await TravelStore.getTravels(page_owner_id)
            } else if (page_owner && page_owner.role == "tour operator") {
                resp = await TourStore.getToursPerTourOperator(page_owner_id)
            }

            if (resp && !resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getTravelsOrTours(page_owner_id)
    }, [])

    useEffect(() => {
        setError(null)
        setIsUpdateRequired(false)
        const getPhotosToTravelsOrTours = async (page_owner_id: number) => {
            setIsLoadingStatusVisible(true)
            setIsLoadingComplete(false)
            let resp
            if (page_owner && page_owner.role == "traveler") {
                resp = await TravelPhotoStore.getTravelPhotos(page_owner_id)
            } else if (page_owner && page_owner.role == "tour operator") {
                resp = await TourPhotoStore.getTourPhotosPerOperator(page_owner_id)
            }

            if (resp && !resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getPhotosToTravelsOrTours(page_owner_id)
    }, [isUpdateRequired])

    return (
        <div className="travel-tour-page">
            {page_owner_id == current_user?.id && (
                <button
                    className="travel-tour-welcome-msg"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        setIsFormVisible((prev) => !prev)
                    }}
                >
                    {current_user.role == "tour operator" && "Создать тур"}
                    {current_user.role == "traveler" && "Создать путешествие"}
                </button>
            )}

            <div className={`creation-forms-wrapper ${isFormVisible ? "open" : ""}`}>
                <div className="creation-forms-inner-cont">
                    <div className="creation-forms">
                        {page_owner_id == current_user?.id && current_user.role == "tour operator" && <TourCreationForm page_owner_id={page_owner_id} handler={() => setIsUpdateRequired(true)} />}
                        {page_owner_id == current_user?.id && current_user.role == "traveler" && <TravelCreationForm page_owner_id={page_owner_id} handler={() => setIsUpdateRequired(true)} />}
                    </div>
                </div>
            </div>

            <div className="user-travels-tours">
                <div className="travels-tours-title">
                    {page_owner?.role == "tour operator" && page_owner.id == current_user?.id && "Ваши туры"}
                    {page_owner?.role == "tour operator" && page_owner.id != current_user?.id && "Доступные туры"}

                    {page_owner?.role == "traveler" && page_owner.id == current_user?.id && "Ваши путешествия"}
                    {page_owner?.role == "traveler" && page_owner.id != current_user?.id && "Путешествия"}
                </div>

                <div className="tours-in-profile">
                    {page_owner?.role == "tour operator"
                        && current_user
                        && TourStore.tours_per_operator.length > 0
                        && TourStore.tours_per_operator.map((tour) => <TourComponent tour={tour} photos={TourPhotoStore.photos_per_operator} active_user={current_user} />)}
                    
                    {TourStore.tours_per_operator.length == 0 && page_owner?.role == "tour operator" && <div className="no-tours">Нет готовых туров.</div>}
                </div>

                <div className="travels">
                    {page_owner?.role == "traveler"
                        && TravelStore.travels?.length > 0
                        && TravelStore.travels.map((travel) => <TravelAlbumCover key={travel.id} travel={travel} photos={TravelPhotoStore.travel_photos} onClick={() => setOpenedTravel(travel)} />)}

                    {openedTravel && (
                        <TravelSpreadSheet travel={openedTravel} photos={TravelPhotoStore.travel_photos} onClose={() => setOpenedTravel(null)} user_id={current_user?.id ? current_user.id : undefined} />
                    )}

                    {page_owner?.role == "traveler" && TravelStore.travels.length == 0 && <div className="no-travels">Нет созданных путешествий.</div>}
                </div>
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}