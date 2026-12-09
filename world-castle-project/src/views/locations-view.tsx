import { useEffect, useState } from "react"
import { useLocationStore } from "../stores/locationStore"
import Location from "../components/location"

import "../styles/locations-view-style.css"
import SearchField from "../components/search_field"
import PopUpMessage from "../components/popup-msg"
import DownloadIndicator from "../components/download-indicator"


export default function LocationsView() {
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCountries, setSelectedCountries] = useState<string[]>([])
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])

    const LocationStore = useLocationStore()

    const ITEMS_PER_LOAD = 3
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD)

    const handleCheckbox = (selected: string[], setSelected: Function, value: string) => {
        if (selected.includes(value)) {
            setSelected(selected.filter((item) => item !== value))
        } else {
            setSelected([...selected, value])
        }
    }

    useEffect(() => {
        setError(null)
        const getLocations = async () => {
            if (LocationStore.found_locations.length > 0) {
                return
            }
            setIsLoadingStatusVisible(true)
            setIsLoadingComplete(false)
            const resp = await LocationStore.getAll()
            if (!resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getLocations()
    }, [])

    useEffect(() => {
        setError(null)
        const getFiltersOptions = async () => {
            if (LocationStore.filters.countries.length > 0 && LocationStore.filters.statuses.length > 0) {
                return
            }
            setIsLoadingStatusVisible(true)
            setIsLoadingComplete(false)
            const resp = await LocationStore.getFilters()
            if (!resp.success) {
                setError(resp.error)
                setIsLoadingStatusVisible(false)
            } else {
                setIsLoadingComplete(true)
                setIsLoadingStatusVisible(false)
            }
        }
        getFiltersOptions()
    }, [LocationStore.locations])

    return (
        <div className="locations-view">
            <div className="search-cont">
                <button
                    className="show-all-locations-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setSelectedCountries([])
                        setSelectedStatuses([])
                        setSearchQuery("")
                        setIsLoadingComplete(false)
                        setIsLoadingStatusVisible(true)
                        setVisibleCount(ITEMS_PER_LOAD)
                        const res = await LocationStore.getAll()
                        if (res.success) {
                            setIsLoadingComplete(true)
                            setIsLoadingStatusVisible(false)
                        } else {
                            setIsLoadingStatusVisible(false)
                            setError(res.error)
                        }
                    }}
                >Все локации</button>
                <div className="filters-and-search">
                    <div className="lets-search">Ищете что-то конкретное?</div>
                    <SearchField search_data={searchQuery} onChange={setSearchQuery} />
                    <div className="countries-options">
                        <div className="countries-option-prompt">Страна:</div>
                        {LocationStore.filters["countries"] && LocationStore.filters["countries"].map((country) => (
                            <label key={country}>
                                <input
                                    type="checkbox"
                                    checked={selectedCountries.includes(country)}
                                    onChange={() => handleCheckbox(selectedCountries, setSelectedCountries, country)}
                                ></input>
                                {country}
                            </label>
                        ))}
                    </div>
                    <div className="statuses-options">
                        <div className="statuses-options-prompt">Статус локации:</div>
                        {LocationStore.filters["statuses"] && LocationStore.filters["statuses"].map((status) => (
                            <label key={status}>
                                <input
                                    type="checkbox"
                                    checked={selectedStatuses.includes(status)}
                                    onChange={() => handleCheckbox(selectedStatuses, setSelectedStatuses, status)}
                                ></input>
                                {status}
                            </label>
                        ))}
                    </div>
                    <button
                        className="search-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)
                            setVisibleCount(ITEMS_PER_LOAD)
                            const params = new URLSearchParams()
                            if (searchQuery) {
                                params.append("search_query", searchQuery.trim())
                            }
                            if (selectedCountries) {
                                selectedCountries.forEach((country) => {
                                    params.append("country", country)
                                })
                            }
                            if (selectedStatuses) {
                                selectedStatuses.forEach((loc_status) => {
                                    params.append("location_status", loc_status)
                                })
                            }
                            const res = await LocationStore.search(params)
                            if (res.success) {
                                setIsLoadingComplete(true)
                                setIsLoadingStatusVisible(false)
                            } else {
                                setIsLoadingStatusVisible(false)
                                setError(res.error)
                            }
                        }}
                    >Найти</button>
                </div>
            </div>

            <div className="locations-sheet">
                {LocationStore.found_locations.length > 0 ? (
                    <>
                        {LocationStore.found_locations.slice(0, visibleCount).map((location) => (
                            <Location key={location.id} location={location} />
                        ))}

                        {visibleCount < LocationStore.found_locations.length && (
                            <button
                                className="load-more-btn"
                                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_LOAD)}
                            >Показать ещё</button>
                        )}
                    </>
                ) : (
                    <div className="no-locations">Локации не найдены.</div>
                )}
            </div>

            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}