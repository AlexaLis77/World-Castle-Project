import { useRef, useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import { useTravelStore } from "../stores/travelStore"
import LocationSelect from "./location_select"
import PopUpMessage from "./popup-msg"
import DownloadIndicator from "./download-indicator"
import { useParams } from "react-router"

export default function TravelCreationForm({ handler }: { page_owner_id: number, handler: Function }) {
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const today = new Date()

    const [travelData, setTravelData] = useState<{
        title: string;
        impressions: string;
        date_from: string;
        date_to: string;
        location_id: number | null;
    }>({
        title: "",
        impressions: "",
        date_from: "2000-01-01",
        date_to: today.toISOString().split('T')[0],
        location_id: null,
    })
    const [travelPhotos, setTravelPhotos] = useState<File[]>([])
    const [selectedTemplate, setSelectedTemplate] = useState<string>("template-1")

    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const LocationStore = useLocationStore()
    const TravelStore = useTravelStore()

    const params = useParams()
    const page_owner_id = Number(params.userID)

    const resetForm = () => {
        setTravelData({
            title: "",
            impressions: "",
            date_from: "2000-01-01",
            date_to: today.toISOString().split('T')[0],
            location_id: null,
        })
        setTravelPhotos([])
        setSelectedTemplate('template-1')
        setError(null)

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const templates = [
        {
            id: "template-1",
            name: "Шаблон № 1",
        },
        {
            id: "template-2",
            name: "Шаблон № 2",
        },
    ]

    return (
        <div className="create-travel">
            <div className="form-sides">
                <div className="left-form-side">
                    <div className="template-select">
                        <label className="template-select-label">Выберите оформление:</label>
                        <div className="template-cards">
                            {templates.map((template) => {
                                const isActive = selectedTemplate == template.id
                                return (
                                    <button
                                        key={template.id}
                                        className={`template-card ${isActive ? "active" : ""}`}
                                        onClick={(ev) => {
                                            ev.stopPropagation()
                                            setSelectedTemplate(template.id)
                                        }}
                                    >
                                        <div className="template-name">{template.name}</div>
                                    </button>
                                )
                            })}
                        </div>
                        <div className="photos-reqs">
                            {selectedTemplate == "template-1" && "Для выбранного шаблона требуется три фотографии."}
                            {selectedTemplate == "template-2" && "Для выбранного шаблона требуется четыре фотографии."}
                        </div>
                    </div>

                    <div className="travel-title-cont">
                        <label htmlFor="travel-title-input">Введите название Вашего путешествия: </label>
                        <input
                            maxLength={60}
                            onChange={(ev) => {
                                setTravelData({
                                    ...travelData,
                                    title: ev.target.value
                                })
                            }}
                            value={travelData.title}
                            id="travel-title-input"
                        ></input>
                    </div>

                    <div className="travel-date-cont">
                        <div className="input-from">
                            <label htmlFor="travel-date-input-from">Дата начала поездки: </label>
                            <input
                                className="travel-date-input"
                                id="travel-date-input-from"
                                type="date"
                                max={travelData.date_to || today.toISOString().split('T')[0]}
                                value={travelData.date_from}
                                onChange={(ev) => {
                                    const selected_date = ev.target.value
                                    const selected_date_for_comparison = new Date(selected_date)
                                    const valid_from_date = selected_date_for_comparison > today ? today.toISOString().split('T')[0] : selected_date
                                    setTravelData({
                                        ...travelData,
                                        date_from: travelData.date_to && new Date(travelData.date_to) < selected_date_for_comparison ? travelData.date_to : valid_from_date
                                    })
                                }}
                            ></input>
                        </div>

                        <div className="input-to">
                            <label htmlFor="travel-date-input-to">Дата окончания поездки: </label>
                            <input
                                className="travel-date-input"
                                id="travel-date-input-to"
                                type="date"
                                min={travelData.date_from || ""}
                                max={today.toISOString().split('T')[0]}
                                value={travelData.date_to}
                                onChange={(ev) => {
                                    const selected_date = ev.target.value
                                    const selected_date_for_comparison = new Date(selected_date)
                                    const valid_to_date = selected_date_for_comparison > today ? today.toISOString().split('T')[0] : selected_date
                                    setTravelData({
                                        ...travelData,
                                        date_to: valid_to_date
                                    })
                                }}
                            ></input>
                        </div>
                    </div>

                    <div className="travel-location-cont">
                        <div className="select-title">Локация:</div>
                        <LocationSelect locations={LocationStore.locations} data={travelData} setData={setTravelData} />
                    </div>
                </div>

                <div className="right-form-side">

                    <div className="travel-impressions-cont">
                        <label htmlFor="travel-impressions-input">Поделитесь впечатлениями о поездке: </label>
                        <textarea
                            maxLength={400}
                            onChange={(ev) => {
                                setTravelData({
                                    ...travelData,
                                    impressions: ev.target.value
                                })
                            }}
                            value={travelData.impressions}
                            id="travel-impressions-input"
                        ></textarea>
                    </div>

                    <div className="travel-photos-cont">
                        <label htmlFor="travel-photos-input" className="travel-photos-input">Добавьте фото:</label>
                        <input
                            ref={fileInputRef}
                            id="travel-photos-input"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(ev) => {
                                const files = Array.from(ev.target.files || [])
                                if (files && files.length > 0) {
                                    setTravelPhotos([
                                        ...travelPhotos,
                                        ...files
                                    ])
                                }
                            }}
                        ></input>
                    </div>
                </div>
            </div>

            <button
                className="create-travel-btn"
                onClick={async (ev) => {
                    ev.stopPropagation()
                    setError(null)

                    if (!travelData.location_id) {
                        setError("Пожалуйста, выберите локацию из списка!")
                        return
                    }

                    if (selectedTemplate == "template-1" && travelPhotos.length > 3) {
                        setError("Загружено более трёх фото для шаблона №1!")
                        return
                    }

                    if (selectedTemplate == "template-2" && travelPhotos.length > 4) {
                        setError("Загружено более четырёх фото для шаблона №2!")
                        return
                    }
                    setIsLoadingComplete(false)
                    setIsLoadingStatusVisible(true)
                    const resp = await TravelStore.createTravel(
                        { title: travelData.title, impressions: travelData.impressions, date_from: travelData.date_from, date_to: travelData.date_to, template: selectedTemplate, location_id: travelData.location_id },
                        travelPhotos,
                        page_owner_id
                    )
                    if (!resp.success) {
                        setError(resp.error)
                        setIsLoadingStatusVisible(false)
                    } else {
                        handler()
                        resetForm()
                        setIsLoadingComplete(true)
                        setIsLoadingStatusVisible(false)
                    }
                }}
            >Создать путешествие!</button>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}