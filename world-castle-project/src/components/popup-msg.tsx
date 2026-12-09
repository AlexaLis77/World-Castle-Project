import { useEffect, useState } from "react"
import "../styles/pop-up-msg.css"

export default function PopUpMessage ({visibility_status, msg_text} : {visibility_status: boolean, msg_text: string}) {
    const [isVisible, setIsVisible] = useState(visibility_status)

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false)
        }, 5000)
        return () => clearTimeout(timer)
    }, [])

    if (isVisible) {
        return (
            <div className="pop-up-msg">
                {msg_text}
            </div>
        )
    } else {
        return null
    }
}