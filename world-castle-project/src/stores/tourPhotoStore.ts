import { AxiosError } from "axios"
import { create } from "zustand"
import { api } from "../API/ax"
import type { TourPhotoRead } from "../types/tour_photo"


export interface TourPhotoResult {
    success: boolean,
    error: string | null
}

interface TourPhotoStore {
    tour_photos: TourPhotoRead[],
    photos_per_operator: TourPhotoRead[],

    getAllTourPhotos: () => Promise<TourPhotoResult>,
    getTourPhotosPerOperator: (user_id: number) => Promise<TourPhotoResult>
}

export const useTourPhotoStore = create<TourPhotoStore>((set, get) => ({
    tour_photos: [],
    photos_per_operator: [],

    getAllTourPhotos: async () => {
        try {
            const resp = await api.get("/tours/photos")
            set({tour_photos: resp.data})
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке фотографий!"}
        }
    },

    getTourPhotosPerOperator: async (user_id: number) => {
        try {
            const resp = await api.get(`/tours/${user_id}/photos`)
            set({photos_per_operator: resp.data})

            return { success: true, error: null }
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке фотографий!"}
        }
    }
}))