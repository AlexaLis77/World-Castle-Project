export interface BaseTravel {
    title: string,
    impressions: string,
    date_from: string,
    date_to: string,
    template: string,
    location_id: number
}

export interface TravelCreate extends BaseTravel {
    
}

export interface TravelRead extends BaseTravel {
    id: number,
    traveler_id: number,
    location_name: string,
    created_at: string,
    updated_at: string
}