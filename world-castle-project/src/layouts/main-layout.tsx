import { Link, Outlet, useLocation} from "react-router";

import '../styles/main-layout-style.css'
import { useAuthStore } from "../stores/authStore";
import { BASE_API_URL } from "../config";


export default function MainLayout() {
    const location = useLocation()

    const current_user = useAuthStore((state) => state.current_user)
    const log_out = useAuthStore((state) => state.logout)
    return (
        <div className="main-layout-cont">
            <nav className="nav-panel">
                <Link className="nav-link" to="locations">Локации</Link>
                <Link className="nav-link" to="tours">Туры</Link>
                <Link className="nav-link" to="tour-operators">Туроператоры</Link>
                {location.pathname != "/" && <Link className="nav-link" to="/">На главную</Link>}

                {current_user ?
                    (
                        <div className="mini-profile">
                            <div className="mini-profile-info">
                                <div className="mini-profile-image">
                                    <img src={current_user.profile_image_path ? `${BASE_API_URL}/${current_user.profile_image_path}` : "/images/avatar_placeholder.png"} />
                                </div>
                                <Link className="mini-profile-name" to={`/users/${current_user.id}`}>{current_user.username}</Link>
                                <button
                                    className="log-out-btn"
                                    onClick={(ev) => {
                                        ev.stopPropagation()
                                        log_out()
                                    }}
                                >Выйти</button>
                            </div>
                        </div>
                    ) :
                    <Link className="nav-link" to="login">Войти</Link>
                }
            </nav>

            <div className="outlet-cont">
                <Outlet></Outlet>
            </div>

            <div className="footer">
                <div className="contact-info">
                    <Link className="support-link" to="support">Обратиться в поддержку</Link>
                    <a className="tel-link" href="tel:+79201234567">+7 (920) 123-45-67</a>
                    <a className="mail-link" href="mailto:example@mail.ru">example@mail.ru</a>
                </div>
                <div className="footer-divider"></div>
                <div className="footer-image-cont"></div>
            </div>
        </div>
    )
}