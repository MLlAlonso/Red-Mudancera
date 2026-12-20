"use client";

import { useEffect, useState } from "react";
import { getEmpresaToken } from "@/utils/auth";
import SelectorColoresModal from "@/components/modals/configuracion/SelectorColoresModal";
import "@/styles/components/Empresa/_reciboColoresManager.scss";

const API = process.env.NEXT_PUBLIC_API_URL;

const COLORES_DEFAULT = {
    primary: "#09233E",
    accent: "#1C8F6A",
};

function ColorField({ title, description, value, onClick }) {
    return (
        <div className="recibo-colores__field">
            <div className="recibo-colores__field-info">
                <strong>{title}</strong>
                <p>{description}</p>
            </div>

            <button type="button" className="recibo-colores__selected" onClick={onClick} aria-label={`Seleccionar ${title}`} >
                <span className="recibo-colores__selected-swatch" style={{ backgroundColor: value }} />

                <span className="recibo-colores__selected-info">
                    <strong>{value.toUpperCase()}</strong>
                    <small>Seleccionar color</small>
                </span>

                <span className="recibo-colores__selected-icon">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" >
                        <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            </button>
        </div>
    );
}

export default function ReciboColoresManager() {
    const [colores, setColores] = useState(COLORES_DEFAULT);
    const [originales, setOriginales] = useState(COLORES_DEFAULT);
    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [selectorAbierto, setSelectorAbierto] = useState(false);
    const [colorDestino, setColorDestino] = useState("primary");
    const token = () => getEmpresaToken();

    const obtenerColores = async () => {
        const accessToken = token();

        if (!accessToken) {
            throw new Error("Tu sesión ha expirado.");
        }

        const response = await fetch(
            `${API}/solicitudes-mudanza/empresa/recibos/colores`,
            {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "No fue posible cargar los colores.");
        }

        return data;
    };

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const data = await obtenerColores();
                if (!activo) return;

                const nuevos = {
                    primary: data.colores?.primary || COLORES_DEFAULT.primary,
                    accent: data.colores?.accent || COLORES_DEFAULT.accent,
                };

                setColores(nuevos);
                setOriginales(nuevos);
            } catch (e) {
                if (activo) setError(e.message);
            } finally {
                if (activo) setLoading(false);
            }
        };

        cargar();
        return () => { activo = false; };
    }, []);

    const abrirSelector = (destino) => {
        setColorDestino(destino);
        setSelectorAbierto(true);
    };

    const seleccionarColor = (campo, valor) => {
        setColores((actual) => ({ ...actual, [campo]: valor, }));
        setError("");
        setMensaje("");
        setSelectorAbierto(false);
    };

    const guardar = async () => {
        setError("");
        setMensaje("");
        setGuardando(true);

        try {
            const accessToken = token();

            if (!accessToken) {
                throw new Error("Tu sesión ha expirado.");
            }

            const response = await fetch(
                `${API}/solicitudes-mudanza/empresa/recibos/colores`,
                {
                    method: "PUT",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(colores),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "No fue posible guardar los colores.");
            }

            const nuevos = {
                primary: data.colores.primary,
                accent: data.colores.accent,
            };

            setColores(nuevos);
            setOriginales(nuevos);
            setMensaje(data.message);
        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    const restablecer = async () => {
        setError("");
        setMensaje("");
        setGuardando(true);

        try {
            const accessToken = token();

            if (!accessToken) {
                throw new Error("Tu sesión ha expirado.");
            }

            const response = await fetch(
                `${API}/solicitudes-mudanza/empresa/recibos/colores`,
                {
                    method: "DELETE",
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "No fue posible restablecer los colores."
                );
            }

            const nuevos = {
                primary: data.colores.primary,
                accent: data.colores.accent,
            };

            setColores(nuevos);
            setOriginales(nuevos);
            setMensaje(data.message);
        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    const hayCambios = colores.primary !== originales.primary || colores.accent !== originales.accent;
    const yaPredeterminados = colores.primary === COLORES_DEFAULT.primary && colores.accent === COLORES_DEFAULT.accent;

    if (loading) {
        return (
            <section className="recibo-colores configuracion__block">
                <h2>Personalización de recibos</h2>

                <p className="configuracion__copy">
                    Cargando configuración de colores...
                </p>
            </section>
        );
    }

    return (
        <section className="recibo-colores configuracion__block">
            <div className="recibo-colores__header">
                <div>
                    <h2>Color de empresa</h2>

                    <p className="configuracion__copy">
                        Define la identidad visual que compartirán tus cotizaciones, recibos y futuros documentos.
                    </p>
                </div>
            </div>

            <div className="recibo-colores__content">
                <div className="recibo-colores__fields">
                    <ColorField
                        title="Color principal"
                        description="Se utiliza en encabezados y elementos principales de tus documentos."
                        value={colores.primary}
                        onClick={() => abrirSelector("primary")}
                    />

                    <ColorField
                        title="Color de acento"
                        description="Se utiliza en títulos, bordes y montos destacados."
                        value={colores.accent}
                        onClick={() => abrirSelector("accent")}
                    />

                    <div className="recibo-colores__selection-note">
                        <span className="recibo-colores__selection-note-icon">
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" >
                                <path
                                    d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 0l-7.5-13.1a2 2 0 0 0-3.4 0Z"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>

                        <p> Puedes elegir colores diferentes o utilizar el mismo color para ambos elementos. </p>
                    </div>
                </div>

                <div className="recibo-colores__preview">
                    <div className="recibo-colores__preview-heading">
                        <span>VISTA PREVIA</span>
                        <strong>Ejemplo de recibo</strong>
                    </div>

                    <div className="recibo-colores__document">
                        <div className="recibo-colores__document-header" style={{ backgroundColor: colores.primary,  }} >
                            <div>
                                <strong>MI EMPRESA</strong>
                                <span>RECIBO DE PAGO</span>
                            </div>

                            <small>MF-20261111-XXXXXXXX</small>
                        </div>

                        <div className="recibo-colores__document-body">
                            <div className="recibo-colores__document-title" style={{ borderLeftColor: colores.accent, }}  >
                                CLIENTE Y SERVICIO
                            </div>

                            <div className="recibo-colores__document-lines">
                                <span>Nombre del cliente</span>
                                <span>Origen — Destino</span>
                            </div>

                            <div className="recibo-colores__document-title" style={{ borderLeftColor: colores.accent, }}  >
                                INFORMACIÓN DEL PAGO
                            </div>

                            <div className="recibo-colores__document-amount">
                                <span>MONTO DE ESTE PAGO</span>

                                <strong style={{ color: colores.accent, }} >
                                    $5,000.00 MXN
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="recibo-colores__alert recibo-colores__alert--error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="recibo-colores__alert recibo-colores__alert--success">
                    {mensaje}
                </div>
            )}

            <div className="recibo-colores__actions">
                <button type="button" className="recibo-colores__reset" onClick={restablecer} disabled={guardando || yaPredeterminados} >
                    Restablecer colores
                </button>

                <button type="button"  className="configuracion__btn" onClick={guardar}  disabled={guardando || !hayCambios} >
                    {guardando ? "Guardando..." : "Guardar colores"}
                </button>
            </div>

            <p className="recibo-colores__footnote">
                Los cambios se aplicarán únicamente a los recibos que
                generes después de guardar esta configuración. Tus
                documentos anteriores no se modificarán.
            </p>

            <SelectorColoresModal
                abierto={selectorAbierto}
                destino={colorDestino}
                colores={colores}
                onSeleccionar={seleccionarColor}
                onCerrar={() => setSelectorAbierto(false)}
            />
        </section>
    );
}