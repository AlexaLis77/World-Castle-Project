import { AxiosError } from "axios"
import { create } from "zustand"
import { api } from "../API/ax"
import type { TravelPhotoRead } from "../types/travel_photo"


export interface TravelPhotoResult {
    success: boolean,
    error: string | null
}

interface TravelPhotoStore {
    travel_photos: TravelPhotoRead[],

    getTravelPhotos: (user_id: number) => Promise<TravelPhotoResult>
}

export const useTravelPhotoStore = create<TravelPhotoStore>((set, get) => ({
    travel_photos: [],
    
    getTravelPhotos: async (user_id: number) => {
        try {
            const resp = await api.get(`/travels/${user_id}/photos`)
            set({travel_photos : resp.data })
            return { success: true, error: null }
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить фотографии!"}
        }
    }
}))