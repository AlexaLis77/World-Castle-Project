export interface BaseRequest {
    message: string,
    location_id: number | null, 
    type: string,
    individual_location_name: string | null,
    tour_operator_id?: number | null
}

export interface RequestCreate extends BaseRequest {

}

export interface RequestGetResponse extends BaseRequest {
    id: number,
    status: string,
    traveler_id: number,
    traveler_name: string,
    traveler_user_id: number,
    tour_operator_id: number | null,
    tour_operator_name: string | null,
    tour_operator_user_id: number | null,
    created_at: string,
    updated_at: string
}