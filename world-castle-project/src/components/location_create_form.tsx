import { useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import PopUpMessage from "./popup-msg"
import DownloadIndicator from "./download-indicator"

interface LocationFormState {
    name: string,
    description: string,
    country: string,
    built_year: string,
    location_status: string,
    title_image: File | null
}

export default function LocationCreationForm() {
    const [locationData, setLocationData] = useState<LocationFormState>({
        name: "",
        description: "",
        country: "",
        built_year: "2000",
        location_status: "",
        title_image: null
    })

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const LocationStore = useLocationStore()

    return (
        <div className="create-location">
            <div className="form-sides">
                <div className="right-side">

                    <div className="location-name-cont">
                        <label htmlFor="location-name-input">Введите название локации: </label>
                        <input
                            maxLength={60}
                            onChange={(ev) => {
                                setLocationData({
                                    ...locationData,
                                    name: ev.target.value
                                })
                            }}
                            value={locationData.name}
                            id="location-name-input"
                        ></input>
                    </div>

                    <div className="location-country-cont">
                        <label htmlFor="location-country-input">Укажите страну: </label>
                        <input
                            maxLength={60}
                            onChange={(ev) => {
                                setLocationData({
                                    ...locationData,
                                    country: ev.target.value
                                })
                            }}
                            value={locationData.country}
                            id="location-country-input"
                        ></input>
                    </div>

                    <div className="location-status-cont">
                        <label htmlFor="location-status-input">Укажите статус локации (музей, отель и т.д.): </label>
                        <input
                            onChange={(ev) => {
                                setLocationData({
                                    ...locationData,
                                    location_status: ev.target.value
                                })
                            }}
                            value={locationData.location_status}
                            id="location-status-input"
                        ></input>
                    </div>

                    <div className="year-built-cont">
                        <label htmlFor="year-built-input">Укажите год постройки: </label>
                        <input
                            type="number"
                            inputMode="decimal"
                            step="1"
                            onChange={(ev) => {
                                setLocationData({
                                    ...locationData,
                                    built_year: ev.target.value
                                })
                            }}
                            value={locationData.built_year}
                            id="year-built-input"
                        ></input>
                    </div>
                </div>

                <div className="left-side">

                    <div className="location-description-cont">
                        <label htmlFor="location-description-input">Расскажите о локации подробнее: </label>
                        <textarea
                            onChange={(ev) => {
                                setLocationData({
                                    ...locationData,
                                    description: ev.target.value
                                })
                            }}
                            value={locationData.description}
                            id="location-description-input"
                        ></textarea>
                    </div>

                    <div className="add-title-photo-cont">
                        <label htmlFor="add-title-photo" className="add-title-photo">Добавить титульное фото</label>
                        <input
                            id="add-title-photo"
                            type="file"
                            accept="image/*"
                            onChange={async (ev) => {
                                const file = ev.target.files?.[0]
                                if (file) {
                                    setLocationData({
                                        ...locationData,
                                        title_image: file
                                    })
                                }
                            }}
                        ></input>
                    </div>

                </div>
            </div>

            <button
                className="create-location-btn"
                onClick={async (ev) => {
                    ev.stopPropagation()
                    setError(null)
                    setIsLoadingComplete(false)
                    setIsLoadingStatusVisible(true)
                    const resp = await LocationStore.create(
                        {
                            name: locationData.name,
                            description: locationData.description,
                            built_year: Number(locationData.built_year),
                            country: locationData.country,
                            location_status: locationData.location_status,
                            title_image: locationData.title_image
                        }
                    )
                    if (!resp.success) {
                        setError(resp.error)
                        setIsLoadingStatusVisible(false)
                    } else {
                        setIsLoadingComplete(true)
                        setIsLoadingStatusVisible(false)
                    }
                }}
            >Создать локацию!</button>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}