// Главная страница
import castle_image_1 from '../assets/Neuschwanstein.jpg'
import castle_image_2 from '../assets/Himeji_Castle.jpg'
import castle_image_3 from '../assets/Eilean_Donan_Castle.jpg'

import '../styles/index-view-style.css'
import { useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import { useUserStore } from '../stores/userStore'
import { useLocationStore } from '../stores/locationStore'
import { useAuthStore } from '../stores/authStore'

export default function IndexView() {
    const [error, setError] = useState<string | null>(null)

    const UserStore = useUserStore()
    const LocationStore = useLocationStore()
    const navigate = useNavigate()

    const checkAuth = useAuthStore((state) => state.checkAuth)

    useEffect(() => {
        checkAuth()
    }, [])

    useEffect(() => {
        setError(null)
        const getLocations = async () => {
            if (LocationStore.found_locations.length > 0) {
                return
            }
            const resp = await LocationStore.getAll()
            if (!resp.success) {
                setError(resp.error)
            } else {
                return
            }
        }
        getLocations()
    }, [])

    useEffect(() => {
        setError(null)
        const getFiltersOptions = async () => {
            if (LocationStore.filters.countries && LocationStore.filters.statuses) {
                return
            }
            const resp = await LocationStore.getFilters()
            if (!resp.success) {
                setError(resp.error)
            } else {
                return
            }
        }
        getFiltersOptions()
    }, [])

    useEffect(() => {
        setError(null)
        const getUsers = async () => {
            const resp = await UserStore.getUsers()
            if (!resp.success) {
                setError(resp.error)
            }
        }
        getUsers()
    }, [])

    return (
        <div>
            <div className="main-features">
                <div className="feature-odd">
                    <div className="text-description">
                        <h2>Познакомьтесь с величественными строениями прошлого</h2>
                        <p>
                            Специально для вас мы собрали информацию об уникальных и впечатляющих замках и дворцах: их история, фото,
                            впечатления путешественников, возможно, похожих на вас.
                        </p>
                    </div>
                    <div className="decorative-image-odd">
                        <img src={castle_image_1} />
                        <h3>Замок Нойшванштайн, Германия</h3>
                    </div>
                </div>

                <div className="feature-even">
                    <div className="decorative-image-even">
                        <img src={castle_image_2} />
                        <h3>Замок Химэдзи, Япония</h3>
                    </div>
                    <div className="text-description">
                        <h2>Путешествуйте и делитесь впечатлениями</h2>
                        <p>
                            Расскажите другим пользователям о вашем приключении: запечатлейте ваши воспоминания, ведите журнал и
                            добавляйте фото.
                        </p>
                    </div>
                </div>

                <div className="feature-odd">
                    <div className="text-description">
                        <h2>Отправьте заявку и получите ответ от туроператора</h2>
                        <p>
                            Хотите отправиться в путь, но не знаете с чего начать? Оставьте заявку на странице заинтересовавшего вас места
                            и получите ответ от туроператора, готового организовать ваше волшебное приключение.
                        </p>
                    </div>
                    <div className="decorative-image-odd">
                        <img src={castle_image_3} />
                        <h3>Замок Эйлин-Донан, Шотландия</h3>
                    </div>
                </div>

                <button
                    className="to-reg-page-btn"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate("/registration")
                    }}
                >Зарегистрироваться</button>

            </div>
        </div>
    )
}