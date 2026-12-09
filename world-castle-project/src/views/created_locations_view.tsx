import { useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useAuthStore } from "../stores/authStore"
import Location from "../components/location"
import LocationCreationForm from "../components/location_create_form"

import "../styles/created-locations-view-style.css"

export default function CreatedLocationsView() {
    const [isFormVisible, setIsFormVisible] = useState(false)

    const current_user = useAuthStore((state) => state.current_user)
    const locations = useLocationStore((state) => state.locations)

    const user_locations = locations.filter((location) => location.creator_id == current_user?.id)

    return (
        <div className="created-locations-view">
            <button
                className="create-location-welcome-msg"
                onClick={(ev) => {
                    ev.stopPropagation()
                    setIsFormVisible((prev) => !prev)
                }}
            >Добавить новую локацию в каталог сайта:</button>

            <div className={`creation-forms-wrapper ${isFormVisible ? "open" : ""}`}>
                <div className="creation-forms-inner-cont">
                    <div className="location-creation-form">
                        <LocationCreationForm />
                    </div>
                </div>
            </div>

            <div className="created-locations">
                <div className="created-locations-title">Добавленные локации:</div>
                <div className="locations-sheet">
                    {user_locations?.length > 0
                    ? user_locations.map((location) => <Location key={location.id} location={location} />)
                    : <div className="created-locations-msg">Пока Вы не добавляли новых локаций.</div>}
                </div>
            </div>
        </div>
    )
}