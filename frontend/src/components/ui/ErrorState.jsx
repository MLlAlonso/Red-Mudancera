"use client";

export default function ErrorState({
    title = "Algo no salió como esperábamos",
    message = "No pudimos completar tu solicitud. Puedes intentarlo nuevamente o regresar al inicio.",
    onRetry,
    onBack,
    retryLabel = "Intentar nuevamente",
    backLabel = "Volver al inicio",
}) {
    return (
        <section className="error-state" role="alert">
            <div className="error-state__card">
                <div className="error-state__illustration">
                    <span className="error-state__orbit error-state__orbit--one" />
                    <span className="error-state__orbit error-state__orbit--two" />
                    <span className="error-state__dot error-state__dot--one" />
                    <span className="error-state__dot error-state__dot--two" />

                    <div className="error-state__icon">
                        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" >
                            <path
                                d="M50 8C26.8 8 8 26.8 8 50C8 73.2 26.8 92 50 92C73.2 92 92 73.2 92 50C92 26.8 73.2 8 50 8Z"
                                fill="#F4F7F6"
                                stroke="currentColor"
                                strokeWidth="3"
                            />

                            <path d="M50 27V55" stroke="#3A6EA5" strokeWidth="6" strokeLinecap="round" />

                            <circle cx="50" cy="70" r="3.5" fill="#3A6EA5" />
                        </svg>
                    </div>
                </div>

                <div className="error-state__content">
                    <span className="error-state__eyebrow">
                        Un pequeño contratiempo
                    </span>

                    <h1>{title}</h1>
                    <p>{message}</p>
                </div>

                <div className="error-state__actions">
                    {onRetry && (
                        <button type="button" className="error-state__button error-state__button--primary" onClick={onRetry}  >
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"  >
                                <path d="M20 7V13H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                <path
                                    d="M19.1 13C18.3 17 14.7 20 10.5 19.5C6.3 19 3.2 15.3 3.7 11.1C4.2 6.9 7.9 3.8 12.1 4.3C14.1 4.5 15.8 5.5 17 7"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            </svg>

                            {retryLabel}
                        </button>
                    )}

                    {onBack && (
                        <button type="button" className="error-state__button error-state__button--secondary" onClick={onBack} >
                            {backLabel}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}