import type { LatLngTuple } from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

function MapEventsAndControls({ coords, onMapClick }: { coords: LatLngTuple, onMapClick: (lat: number, lng: number) => void }) {
    const map = useMap();

    useEffect(() => {
        map.setView(coords, 15);
    }, [coords, map])

    useMapEvents({
        click(ev) {
            onMapClick(ev.latlng.lat, ev.latlng.lng);
        },
    })
    return null
}

export default function LocationMapPicker({ selected_location, onConfirm }: { selected_location: string | null, onConfirm: (location_name: string) => void }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [coords, setCoords] = useState<LatLngTuple>([55.751244, 37.618423])
    const [selectedName, setSelectedName] = useState(selected_location ? selected_location : "");
    const [isCustomLocation, setIsCustomLocation] = useState(false)
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);


    useEffect(() => {
        setIsCustomLocation(false)
        const get_initial_marker = (selected_location: string) => {
            fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(selected_location)}&limit=1`,
                { headers: { 'Accept-Language': 'ru' } }
            ).then((res) => res.json())
                .then((data) => {
                    if (data && data.length > 0) {
                        const new_coords: LatLngTuple = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                        setCoords(new_coords)
                        setSelectedName(data[0].display_name)
                    } else {
                        setError("Локация не найдена.")
                    }
                }).catch(() => {
                    setError("Ошибка при поиске локации")
                }).finally(() => {
                    setLoading(false)
                })

        }
        if (selected_location) {
            get_initial_marker(selected_location)
        }
    }, [selected_location])

    return (
        <div className="map-picker-overlay">
            <div className="map-picker-content">
                <div className="map-search-cont">
                    <input
                        className="map-search-input"
                        placeholder="Введите название локации..."
                        value={searchQuery}
                        onChange={(ev) => {
                            setSearchQuery(ev.target.value)
                        }}
                    ></input>

                    <button
                        className="map-search-btn"
                        onClick={(ev) => {
                            ev.stopPropagation()
                            setLoading(true)
                            setError(null)
                            setIsCustomLocation(true)

                            fetch(
                                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
                                { headers: { 'Accept-Language': 'ru' } }
                            ).then((res) => res.json())
                                .then((data) => {
                                    if (data && data.length > 0) {
                                        const new_coords: LatLngTuple = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                                        setCoords(new_coords)
                                        setSelectedName(data[0].display_name)
                                    } else {
                                        setError("Локация не найдена.")
                                    }
                                }).catch(() => {
                                    setError("Ошибка при поиске локации")
                                }).finally(() => {
                                    setLoading(false)
                                })
                        }}
                    >Найти</button>

                    <div className="map-actions">
                        {isCustomLocation &&
                            <button
                                className="confirm-location-btn"
                                onClick={(ev) => {
                                    ev.stopPropagation
                                    onConfirm(selectedName)
                                }}
                            >Подтвердить выбор</button>
                        }
                    </div>
                </div>

                <div className="map-wrapper">
                    <MapContainer center={coords} zoom={15} style={{ width: '100%', height: '100%' }}>
                        <TileLayer
                            attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={coords}>
                            <Popup>{selectedName || "Выбранная точка"}</Popup>
                        </Marker>
                        <MapEventsAndControls
                            coords={coords}
                            onMapClick={async (lat: number, lng: number) => {
                                setCoords([lat, lng])
                                setLoading(true)
                                setError(null)
                                setIsCustomLocation(true)

                                fetch(
                                    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
                                    { headers: { 'Accept-Language': 'ru' } }
                                ).then((res) => res.json())
                                    .then((data) => {
                                        if (data && data.display_name) {
                                            setSelectedName(data.display_name)
                                        } else {
                                            setSelectedName(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
                                        }
                                    }).catch(() => {
                                        setError("Не удалось определить адрес.")
                                    }).finally(() => {
                                        setLoading(false)
                                    })
                            }}
                        />
                    </MapContainer>
                </div>
            </div>
        </div>
    )
}