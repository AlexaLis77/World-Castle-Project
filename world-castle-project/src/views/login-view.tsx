import { useNavigate } from "react-router";
import { useState } from "react";
import { useAuthStore } from "../stores/authStore";

import "../styles/login-view-style.css"
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";


export default function LoginView() {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    })
    const [error, setError] = useState<string | null>(null)
    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const navigate = useNavigate()
    const login = useAuthStore((state) => state.login)

    return (
        <div className="login-view">
            <div className="left-side-login"></div>

            <div className="right-side-login">
                <div className="welcome-msg">С возвращением!</div>
                <div className="login-form">
                    <div className="email-cont">
                        <label htmlFor="email-input">Введите Вашу почту: </label>
                        <input
                            onChange={(ev) => {
                                setFormData({
                                    ...formData,
                                    email: ev.target.value
                                })
                            }}
                            value={formData.email}
                            id="email-input"
                        ></input>
                    </div>

                    <div className="password-cont">
                        <label htmlFor="password-input">Введите пароль: </label>
                        <input
                            onChange={(ev) => {
                                setFormData({
                                    ...formData,
                                    password: ev.target.value
                                })
                            }}
                            value={formData.password}
                            id="password-input"
                            type="password"
                        ></input>
                    </div>
                    <button
                        className="login-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setIsLoadingComplete(false)
                            setIsLoadingStatusVisible(true)
                            setError(null)
                            const res = await login({ email: formData.email, password: formData.password })
                            if (res.success) {
                                setIsLoadingStatusVisible(false)
                                setIsLoadingComplete(true)
                                navigate("/")
                            } else {
                                setError(res.error)
                                setIsLoadingStatusVisible(false)
                            }
                        }}
                    >Войти</button>
                </div>
            
                <button
                    className="to-reg-page-link"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate("/registration")
                    }}
                >Нет аккаунта? Зарегистрироваться</button>

                <button
                    className="to-main-link"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate("/")
                    }}
                >Вернуться на главную</button>
            </div>
            
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
            {isLoadingStatusVisible && <DownloadIndicator download_complete={isLoadingComplete} />}
        </div>
    )
}