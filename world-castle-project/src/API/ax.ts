import axios from "axios"
import { useAuthStore } from "../stores/authStore"
import { BASE_API_URL } from "../config"

export const api = axios.create(
    {
        baseURL: BASE_API_URL,
        timeout: 20000,
    }
)

api.interceptors.request.use(
    (config) => {
        const auth = useAuthStore.getState()
        const token = auth.getAccessToken()
        if (token != null) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    }, (error) => Promise.reject(error)
)