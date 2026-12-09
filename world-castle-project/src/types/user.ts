export interface BaseUser {
    email: string,
    username: string,
    role: string
}

export interface UserCreate extends BaseUser {
    password: string
}

export interface UserRead extends BaseUser {
    id: number,
    created_at: string,
    updated_at: string,
    profile_image_path: string | null
}

export interface UserLogin {
    email: string,
    password: string
}

export interface UserLoginResponse extends UserRead {
    access_token: string,
    token_type: string,
}

export interface TourOperatorUpdate {
    company_name: string | null,
    phone: string | null,
    specialty: string | null
}

export interface TourOperatorRead {
    id: number
    user_id: number
    created_at: string
    updated_at: string
    company_name: string | null,
    phone: string | null,
    specialty: string | null
}