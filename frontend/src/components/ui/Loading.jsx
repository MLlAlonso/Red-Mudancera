"use client";

export default function LoadingOverlay({ show = false, message = "Preparando todo para ti...", variant = "overlay", }) {
    if (!show) return null;

    return (
        <div className={`loading-screen loading-screen--${variant}`} role="status" aria-live="polite" aria-label={message} >
            <div className="loading-card">
                <div className="loading-animation">
                    <span className="loading-spark loading-spark--one" />
                    <span className="loading-spark loading-spark--two" />
                    <span className="loading-spark loading-spark--three" />

                    <div className="loading-package">
                        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"  >
                            {/* Estructura de la caja */}
                            <path
                                d="M8 19.5L32 8L56 19.5V45L32 57L8 45V19.5Z"
                                fill="#E8F4EF"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinejoin="round"
                            />

                            {/* Cara superior */}
                            <path d="M8 19.5L32 32L56 19.5" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />

                            {/* División central */}
                            <path d="M32 32V57" stroke="currentColor" strokeWidth="2.5" />

                            {/* Cinta superior */}
                            <path d="M20 13.7L44 25.5" stroke="#009E66" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                    </div>

                    <div className="loading-shadow" />
                </div>

                <p className="loading-message">{message}</p>

                <div className="loading-progress" aria-hidden="true" >
                    <span />
                </div>
            </div>
        </div>
    );
}