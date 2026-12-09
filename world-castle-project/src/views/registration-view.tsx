import { useNavigate } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { useState } from "react";

import "../styles/registration-view-style.css"
import PopUpMessage from "../components/popup-msg";
import DownloadIndicator from "../components/download-indicator";

export default function RegistrationView() {
    const navigate = useNavigate()
    const register = useAuthStore((state) => state.register)
    const login = useAuthStore((state) => state.login)

    const [error, setError] = useState<string | null>(null)

    const [isLoadingComplete, setIsLoadingComplete] = useState(false)
    const [isLoadingStatusVisible, setIsLoadingStatusVisible] = useState(false)

    const [userData, setUserData] = useState({ email: "", username: "", password: "", confirm_password: "", role: "" })

    return (
        <div className="reg-view">
            <div className="left-side-reg"></div>
            <div className="right-side-reg">
                <div className="welcome-msg">Добро пожаловать!</div>
                <div className="registration-form">
                    <div className="email-cont">
                        <label htmlFor="email-input">Введите ваш e-mail: </label>
                        <input
                            onChange={(ev) => {
                                setUserData({
                                    ...userData,
                                    email: ev.target.value
                                })
                            }}
                            value={userData.email}
                            id="email-input"
                        ></input>
                    </div>

                    <div className="username-cont-reg">
                        <label htmlFor="username-input-reg">Введите ваш логин: </label>
                        <input
                            onChange={(ev) => {
                                setUserData({
                                    ...userData,
                                    username: ev.target.value
                                })
                            }}
                            value={userData.username}
                            id="username-input"
                            type="text"
                        ></input>
                    </div>

                    <div className="user-role-cont">
                        <label htmlFor="traveler">
                            <input
                                type="radio"
                                id="traveler"
                                value="traveler"
                                name="role"
                                checked={userData.role == "traveler"}
                                onChange={(ev) => {
                                    setUserData({
                                        ...userData,
                                        role: ev.target.value
                                    })
                                }}
                            ></input>
                            Путешественник</label>

                        <label htmlFor="tour-operator">
                            <input
                                type="radio"
                                id="tour-operator"
                                value="tour operator"
                                name="role"
                                checked={userData.role == "tour operator"}
                                onChange={(ev) => {
                                    setUserData({
                                        ...userData,
                                        role: ev.target.value
                                    })
                                }}
                            ></input>
                            Туроператор</label>
                    </div>

                    <div className="password-cont-reg">
                        <label htmlFor="password-input-reg">Введите ваш пароль: </label>
                        <input
                            onChange={(ev) => {
                                setUserData({
                                    ...userData,
                                    password: ev.target.value
                                })
                            }}
                            value={userData.password}
                            id="password-input"
                            type="password"
                        ></input>
                    </div>

                    <div className="repeat-password-cont">
                        <label htmlFor="repeat-password-input">Введите ваш пароль еще раз: </label>
                        <input
                            onChange={(ev) => {
                                setUserData({ ...userData, confirm_password: ev.target.value })
                                if (error) {
                                    setError(null)
                                }
                            }}
                            onBlur={() => {
                                if (
                                    userData.confirm_password.length > 0 &&
                                    userData.password !== userData.confirm_password
                                ) {
                                    setError("Пароли не совпадают.")
                                }
                            }}
                            value={userData.confirm_password}
                            id="repeat-password-input"
                            type="password"
                        ></input>
                    </div>

                    <button
                        className="reg-btn"
                        onClick={async (ev) => {
                            ev.stopPropagation()
                            setError(null)
                            if (
                                !userData.email ||
                                !userData.username ||
                                !userData.role ||
                                !userData.password
                            ) {
                                setError("Пожалуйста, заполните все поля.")
                                return
                            }
                            if (userData.password != userData.confirm_password) {
                                setError("Пароли не совпадают!")
                                return
                            }

                            setIsLoadingStatusVisible(true)
                            setIsLoadingComplete(false)
                            const reg_result = await register({ email: userData.email, password: userData.password, username: userData.username, role: userData.role })
                            if (!reg_result.success) {
                                setError(reg_result.error)
                                setIsLoadingStatusVisible(false)
                            } else {
                                const login_res = await login({ email: userData.email, password: userData.password })
                                if (login_res.success) {
                                    setIsLoadingComplete(true)
                                    setIsLoadingStatusVisible(false)
                                    navigate("/")
                                }
                            }
                        }}
                    >Зарегистрироваться</button>
                </div >
                <button
                    className="to-login-link"
                    onClick={(ev) => {
                        ev.stopPropagation()
                        navigate("/login")
                    }}
                >Уже есть аккаунт? Войти</button>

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
        </div >
    )
}