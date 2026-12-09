import { create } from "zustand"
import type { TourCreate, TourRead } from "../types/tour"
import { api } from "../API/ax"
import { AxiosError } from "axios"

export interface TourResult {
    success: boolean,
    error: string | null
}

interface TourStore {
    tours: TourRead[],
    tours_per_operator: TourRead[],

    getAllTours: () => Promise<TourResult>,
    getToursPerTourOperator: (user_id: number) => Promise<TourResult>,
    createTour: (data: TourCreate, photos: File[], user_id: number) => Promise<TourResult>,
    deleteTour: (tour_id: number) => Promise<TourResult>
}

export const useTourStore = create<TourStore>((set, get) => ({
    tours: [],
    tours_per_operator: [],

    getAllTours: async () => {
        try {
            const resp = await api.get("/tours")
            set({ tours: resp.data })
            return { success: true, error: null }
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке туров!"}
        }
    },

    getToursPerTourOperator: async (user_id: number) => {
        try {
            const resp = await api.get<TourRead[]>(`/tours/${user_id}`)
            set({tours_per_operator: resp.data})

            return { success: true, error: null }

        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке туров!"}
        }
    },

    createTour: async (data: TourCreate, photos: File[], user_id: number) => {
        try {
            const tour_data = new FormData()
            tour_data.append('tour_data', JSON.stringify(data))

            if (photos) {
                photos.forEach((photo) => {
                    tour_data.append('photos', photo)
                })
            }
            await api.post(`/tours/${user_id}`, tour_data)
            await get().getToursPerTourOperator(user_id)
            return { success: true, error: null }

        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось создать новый тур!"}
        }
    },

    deleteTour: async (tour_id: number) => {
        try {
            await api.delete(`/tours/${tour_id}/delete`)
            set((state) => ({
                tours: state.tours.filter((tour) => tour.id != tour_id),
                tours_per_operator: state.tours_per_operator.filter((tour) => tour.id != tour_id)
            }))
            return {success: true, error: null}
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось удалить тур!"}
        }
    }
}))