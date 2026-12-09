export interface BaseLocation {
    name: string,
    description: string,
    country: string,
    built_year: number,
    location_status: string,
}

export interface LocationCreate extends BaseLocation {
    title_image: File | null
}

export interface LocationRead extends BaseLocation {
    id: number,
    creator_id: number | null,
    title_image_path: string,
    created_at: string,
    updated_at: string
}