import React, { useEffect, useRef, useState } from "react"
import type { LocationRead } from "../types/location"

interface Requirement {
    location_id: number | null,
    location_name?: string | null,
    type?: string | null
}

export default function LocationSelect<Data extends Requirement>({ locations, data, setData }: { locations: LocationRead[], data: Data, setData: React.Dispatch<React.SetStateAction<Data>> }) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const dropdown_ref = useRef<HTMLDivElement>(null)

    const selected_location = locations.find((location) => location.id == data.location_id)
    const filtered_locations = locations.filter((location) => location.name.toLowerCase().includes(searchQuery.toLowerCase())) || []

    useEffect(() => {
        const handleClickOutside = (ev: MouseEvent) => {
            if (dropdown_ref.current && !dropdown_ref.current.contains(ev.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    return (
        <div className="travel-location-select" ref={dropdown_ref}>
            <div className="travel-location-input"
                onClick={(ev) => {
                    ev.stopPropagation()
                    setIsOpen(!isOpen)
                }}
            >{selected_location ? selected_location.name : "Выберите локацию▾"}</div>
            {isOpen && (
                <div className="location-dropdown">
                    <input
                        type="text"
                        className="travel-location-search-input"
                        placeholder="Поиск локации..."
                        value={searchQuery}
                        onChange={(ev) => setSearchQuery(ev.target.value)}
                    ></input>

                    <div className="location-options">
                        {filtered_locations.length > 0 ? (
                            filtered_locations.map((location) => (
                                <label htmlFor={`location-select-${location.id}`} key={location.id}>
                                    <input
                                        className="travel-location-radio-input"
                                        type="radio"
                                        value={location.id}
                                        id={`location-select-${location.id}`}
                                        checked={data.location_id == location.id}
                                        onChange={(ev) => {
                                            setData({
                                                ...data,
                                                location_id: Number(ev.target.value),
                                                location_name: location.name,
                                                type: "Existing location request"
                                            })
                                            setIsOpen(false)
                                            setSearchQuery("")
                                        }}

                                    ></input>
                                    {location.name}</label>
                            ))

                        ) : <div>Локации не найдены.</div>}
                    </div>
                </div>
            )}
        </div>
    )
}