import { useRef, useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useTourStore } from "../stores/tourStore"
import LocationSelect from "./location_select"
import PopUpMessage from "./popup-msg"
import DownloadIndicator from "./download-indicator"

export default function TourCreationForm({ page_owner_id, handler }: { page_owner_id: number, handler: Function }) {
    const [tourData, setTourData] = useState({ title: "", description: "", price: "", location_id: 0 })
    const [tourPhotos, setTourPhotos] = useState<File[]>([])

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const LocationStore = useLocationStore()
    const TourStore = useTourStore()

    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const resetForm = () => {
        setTourData({
            title: "", description: "", price: "", location_id: 0
        })
        setTourPhotos([])
        setError(null)

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <div className="create-tour">
            <div className="form-sides">
                <div className="left-form-side">
                    <div className="tour-title-cont">
                        <label htmlFor="tour-title-input">Введите название Вашего тура: </label>
                        <input
                            onChange={(ev) => {
                                setTourData({
                                    ...tourData,
                                    title: ev.target.value
                                })
                            }}
                            value={tourData.title}
                            id="tour-title-input"
                        ></input>
                    </div>

                    <div className="tour-price-cont">
                        <label htmlFor="tour-price-input">Укажите цену: </label>
                        <input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            onChange={(ev) => {
                                let value = ev.target.value.replace(",", ".")
                                setTourData({
                                    ...tourData,
                                    price: value
                                })
                            }}
                            value={tourData.price}
                            id="tour-price-input"
                        ></input>
                        <div className="price-reqs">Укажите стоимость тура до двух знаков после запятой.</div>
                    </div>

                    <div className="tour-location-cont">
                        <div className="travel-location-cont">
                            <div className="select-title">Локация:</div>
                            <LocationSelect locations={LocationStore.locations} data={tourData} setData={setTourData} />
                        </div>
                    </div>

                </div>

                <div className="right-form-side">
                    <div className="tour-description-cont">
                        <label htmlFor="tour-description-input">Расскажите о туре подробнее: </label>
                        <textarea
                            onChange={(ev) => {
                                setTourData({
                                    ...tourData,
                                    description: ev.target.value
                                })
                            }}
                            value={tourData.description}
                            id="tour-descriptions-input"
                        ></textarea>
                    </div>
                    <div className="tour-photos-cont">
                        <label htmlFor="tour-photos-input" className="tour-photos-input">Добавьте фото:</label>
                        <input
                            ref={fileInputRef}
                            id="tour-photos-input"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(ev) => {
                                const files = Array.from(ev.target.files || [])
                                if (files && files.length > 0) {
                                    setTourPhotos([
                                        ...tourPhotos,
                                        ...files
                                    ])
                                }
                            }}
                        ></input>
                    </div>
                </div>
            </div>

            <button
                className="create-tour-btn"
                onClick={async (ev) => {
                    ev.stopPropagation()
                    setIsLoadingComplete(false)
                    setIsLoadingStatusVisible(true)
                    setError(null)
                    const resp = await TourStore.createTour(
                        { title: tourData.title, description: tourData.description, price: Number(tourData.price), location_id: tourData.location_id },
                        tourPhotos,
                        page_owner_id
                    )
                    if (!resp.success) {
                        setError(resp.error)
                        setIsLoadingStatusVisible(false)
                    } else {
                        handler()
                        setIsLoadingComplete(true)
                        setIsLoadingStatusVisible(false)
                        resetForm()
                    }
                }}
            >Создать тур!</button>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}