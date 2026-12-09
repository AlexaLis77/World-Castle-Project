import { BASE_API_URL } from "../config";
import type { TravelRead } from "../types/travel";
import type { TravelPhotoRead } from "../types/travel_photo";

export default function TravelAlbumCover({ travel, photos, onClick }: { travel: TravelRead, photos: TravelPhotoRead[], onClick: () => void }) {
    const travel_photos = photos.filter((photo) => photo.travel_id == travel.id)
    let cover_photo
    { travel_photos.length > 0 ? cover_photo = travel_photos[0].photo_url : cover_photo = "/images/cover-placeholder.jpg" }
    const formatted_date_from = new Date(travel.date_from).toLocaleDateString('ru-RU')
    const formatted_date_to = new Date(travel.date_to).toLocaleDateString('ru-RU')
    return (
        <div className="album" onClick={onClick}>
            <div className="album-cover">
                <div className="cover-photo-cont">
                    <img className="cover-photo" src={`${BASE_API_URL}/${cover_photo}`} />
                </div>
                <div className="travel-title-cover">
                    {travel.title}
                </div>
                <div className="travel-date-cover">
                    {`${formatted_date_from}—${formatted_date_to}`}
                </div>
            </div>
        </div>
    )
}