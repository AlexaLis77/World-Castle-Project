import { BASE_API_URL } from "../config";
import type { LocationRead } from "../types/location";
import { useNavigate } from "react-router";


export default function Location({ location }: { location: LocationRead }) {
    const navigate = useNavigate()
    return (
        <div className="location-card">
            <div className="location-photo">
                <img src={location.title_image_path ?
                    `${BASE_API_URL}/${location.title_image_path}` :
                    "/images/location_placeholder.png"} />
            </div>
            <div className="location-info">
                <div className="location-name">{location.name}</div>
                <hr />
                <div className="location-country">{location.country}</div>
                <button
                    className="details-btn"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate(`/locations/${location.id}`)
                    }}
                >Подробнее</button>
            </div>
        </div>
    )
}