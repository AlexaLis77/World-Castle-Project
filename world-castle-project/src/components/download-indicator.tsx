import type { CSSProperties } from "react"
import "../styles/download-indicator.css"

export default function DownloadIndicator({ download_complete, style=undefined }: { download_complete: boolean, style?: CSSProperties | undefined }) {
    if (!download_complete) {
        return (
            <div className="indicator-cont" style={style}>
                <div className="main-circle">
                    <div className="inner-circle"></div>
                </div>
            </div>
        )
    } else if (download_complete) {
        return (
            <div className="download-complete-msg">Успешно!</div>
        )
    } else {
        return null
    }
}