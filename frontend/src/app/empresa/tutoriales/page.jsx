"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getTutoriales } from "@/services/tutorialAuth";
import TutorialCard from "@/components/cards/TutorialCard";
import TutorialVideoModal from "@/components/modals/TutorialVideoModal";

import "@/styles/pages/empresa/_tutoriales.scss";

export default function TutorialesPage() {
    const [tutoriales, setTutoriales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tutorialSeleccionado, setTutorialSeleccionado] = useState(null);

    useEffect(() => {
        cargarTutoriales();
    }, []);

    async function cargarTutoriales() {
        try {
            const response = await getTutoriales();
            setTutoriales(response);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    function abrirTutorial(tutorial) {
        setTutorialSeleccionado(tutorial);
    }

    function cerrarTutorial() {
        setTutorialSeleccionado(null);
    }

    return (
        <>
            <Header />

            <main className="tutoriales">
                <h1 className="tutoriales__title">
                    Tutoriales
                </h1>

                <p className="tutoriales__subtitle">
                    Aprende a usar <span>Mudanza Fácil</span> y aprovecha sus herramientas para hacer crecer tu empresa.
                </p>

                <section className="tutoriales__whatsapp-guide">
                    <div className="tutoriales__guide-header">
                        <div>
                            <span className="tutoriales__guide-tag">
                                NUEVA HERRAMIENTA
                            </span>

                            <h2>Crea tus propias plantillas de WhatsApp</h2>

                            <p> Guarda mensajes personalizados y utilízalos cada vez que contactes a un cliente o a otra empresa. </p>
                        </div>

                        <img src="/icons/whatsapp.png" alt="WhatsApp" className="tutoriales__guide-icon" />
                    </div>

                    <div className="tutoriales__guide-steps">
                        <div className="tutoriales__guide-step">
                            <span>01</span>
                            <div>
                                <h3>Accede a Configuración</h3>
                                <p> Entra a tu cuenta y dirígete a la sección de ajustes. </p>
                            </div>
                        </div>

                        <div className="tutoriales__guide-step">
                            <span>02</span>
                            <div>
                                <h3>Define tu mensaje</h3>
                                <p> Elige si contactarás a una empresa o a un cliente. Después, asigna un nombre a tu plantilla. </p>
                            </div>
                        </div>

                        <div className="tutoriales__guide-step">
                            <span>03</span>
                            <div>
                                <h3>Personaliza y guarda</h3>
                                <p> Escribe tu mensaje, inserta las variables dinámicas disponibles y guarda tu plantilla. </p>
                            </div>
                        </div>
                    </div>

                    <div className="tutoriales__guide-footer">
                        <p> Tus plantillas estarán disponibles al momento de contactar desde solicitudes de mudanza y servicios.
                        </p>

                        <Link href="/empresa/configuracion" className="tutoriales__guide-button" >
                            Crear mi plantilla
                            <span aria-hidden="true"> →</span>
                        </Link>
                    </div>
                </section>

                <div className="tutoriales__content">
                    {loading ? (
                        <div className="tutoriales__loading">
                            Cargando tutoriales...
                        </div>
                    ) : tutoriales.length === 0 ? (
                        <div className="tutoriales__empty">
                            No hay tutoriales disponibles.
                        </div>
                    ) : (
                        <div className="tutoriales__grid">
                            {tutoriales.map((tutorial) => (
                                <TutorialCard key={tutorial.id} tutorial={tutorial} onPlay={abrirTutorial} />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <TutorialVideoModal tutorial={tutorialSeleccionado} onClose={cerrarTutorial} />

            <Footer />
        </>
    );
}