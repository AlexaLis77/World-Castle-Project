import { useUserStore } from "../stores/userStore"
import { useAuthStore } from "../stores/authStore"
import { useState } from "react"
import OperatorCard from "../components/operator-card"

import "../styles/tour-operators-view-style.css"

export default function TourOperatorsView() {

    const users = useUserStore((state) => state.users)
    const tour_operators = users.filter((user) => user.role == "tour operator")

    const current_user = useAuthStore((state) => state.current_user)

    const ITEMS_PER_LOAD = 5
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD)
    
    return (
        <div className="tour-operators-view">
            {tour_operators.length > 0 && current_user && (
                <>
                    {tour_operators.slice(0, visibleCount).map((operator) => (
                        <OperatorCard key={operator.id} tour_operator={operator} />
                    ))}
                    {visibleCount < tour_operators.length && (
                        <button
                            className="load-more-btn"
                            onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_LOAD)}
                        >Показать ещё</button>
                    )}
                </>
            )}

            {tour_operators.length == 0 && current_user &&
                <div className="operators-msg">Нет зарегистрированных туроператоров.</div>
            }

            {!current_user && <div className="operators-msg">Войдите для просмотра туроператоров.</div>}
        </div>
    )
}