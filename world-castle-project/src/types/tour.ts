export interface BaseTour {
    title: string,
    description: string,
    price: number,
    location_id: number
}

export interface TourCreate extends BaseTour {
    
}

export interface TourRead extends BaseTour {
    id: number,
    tour_operator_id: number,
    location_name: string,
    username: string,
    created_at: string,
    updated_at: string
}