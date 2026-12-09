export interface BaseComment {
    content: string,
    rating: number,
}

export interface CommentCreate extends BaseComment {

}

export interface CommentRead extends BaseComment {
    id: number,
    user_id: number,
    author_username: string,
    profile_image_path: string,
    location_id: number,
    created_at: string,
    updated_at: string
}