import L, { type LatLngTuple } from 'leaflet';
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

import 'leaflet/dist/leaflet.css'

export default function LocationMapPoint({ location_name }: { location_name: string }) {
    const [coords, setCoords] = useState<LatLngTuple | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!location_name) {
            return
        }

        fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location_name)}&limit=1`,
            { headers: { 'Accept-Language': 'ru' } }
        ).then((res) => res.json())
            .then((data) => {
                if (data && data.length > 0) {
                    const result: LatLngTuple = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                    setCoords(result);
                } else {
                    setError(true)
                }
            }).catch(() => {
                setError(true)
            }).finally(() => {
                setLoading(false)
            })
    }, [location_name])

    if (loading) {
        return <div className='loading-cont'>Загрузка карты...</div>
    }

    if (error || !coords) {
        return <div className='not-found-cont'>Локация не найдена</div>
    }

    return (
        <div className='map-wrapper'>
            <MapContainer center={coords} zoom={15} style={{ width: '100%', height: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={coords}>
                    <Popup>{location_name}</Popup>
                </Marker>
            </MapContainer>
        </div>
    )
}