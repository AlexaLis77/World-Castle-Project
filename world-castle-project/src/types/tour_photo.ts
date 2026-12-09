export interface BaseTourPhoto {
    photo_url: string
}

export interface TourPhotoCreate extends BaseTourPhoto {

}

export interface TourPhotoRead extends BaseTourPhoto {
    id: number,
    tour_id: number,
    tour_operator_id: number,
    created_at: string,
    updated_at: string
}