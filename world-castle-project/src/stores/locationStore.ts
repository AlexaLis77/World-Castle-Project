import { AxiosError } from "axios";
import { api } from "../API/ax";
import { create } from "zustand";
import type { LocationCreate, LocationRead } from "../types/location";

export interface LocationResult {
    success: boolean,
    error: string | null
}

interface LocationStore {
    locations: LocationRead[],
    found_locations: LocationRead[],
    filters: {
        countries: string[],
        statuses: string[]
    }

    create: (data: LocationCreate) => Promise<LocationResult>,
    getAll: () => Promise<LocationResult>,
    getLocationByID: (location_id: number) => Promise<LocationRead | LocationResult>,
    getFilters: () => Promise<LocationResult>,
    search: (params: URLSearchParams) => Promise<LocationResult>,
    deleteLocation: (location_id: number) => Promise<LocationResult>
}

export const useLocationStore = create<LocationStore>((set, get) => ({
    locations: [],
    found_locations: [],
    filters: { countries: [], statuses: [] },
    create: async (data: LocationCreate) => {
        try {
            const formData = new FormData();
            formData.append("name", data.name);
            formData.append("description", data.description);
            formData.append("built_year", String(data.built_year));
            formData.append("country", data.country);
            formData.append("location_status", data.location_status);

            if (data.title_image) {
                formData.append("title_image", data.title_image);
            }

            await api.post("/locations", formData)
            await get().getAll()
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при создании локации"}
        }
    },

    getAll: async () => {
        try {
            const resp = await api.get<LocationRead[]>("/locations")
            set({ locations: resp.data })
            set({ found_locations: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке локаций!"}
        }
    },

    getLocationByID: async (location_id) => {
        try {
            const resp = await api.get(`/locations/${location_id}`)
            return resp.data

        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить данные локации!"}
        }
    },

    getFilters: async () => {
        try {
            const resp = await api.get("/locations/filters")
            set({ filters: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке фильтров!"}
        }
    },

    search: async (params: URLSearchParams) => {
        try {
            const resp = await api.get("/locations/search", { params })
            set({ found_locations: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка поиска!"}
        }
    },
    
    deleteLocation: async (location_id: number) => {
        try {
            await api.delete(`locations/${location_id}`)
            await get().getAll()
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при удалении локации!"}
        }
    }
}))