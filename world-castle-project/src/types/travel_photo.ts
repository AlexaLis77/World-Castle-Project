export interface BaseTravelPhoto {
    photo_url: string
}

export interface TravelPhotoCreate extends BaseTravelPhoto {

}

export interface TravelPhotoRead extends BaseTravelPhoto {
    id: number,
    travel_id: number,
    traveler_id: number,
    created_at: string,
    updated_at: string
}