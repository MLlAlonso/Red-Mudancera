"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useClickOutside from "@/hooks/useClickOutside";
import { obtenerDatosCotizacion, generarCotizacion, } from "@/services/cotizacion";
import PasoDatosCliente from "./pasos/PasoDatosCliente";
import PasoPrecios from "./pasos/PasoPrecios";
import PasoNotas from "./pasos/PasoNotas";
import PasoClausulas from "./pasos/PasoClausulas";
import "@/styles/components/_generarCotizacionModal.scss";

const FORM_INICIAL = {
    nombre_cliente: "",
    telefono: "",
    correo: "",
    origen: "",
    destino: "",
    tipo_vivienda_origen: "",
    tipo_vivienda_destino: "",
    pisos_origen: "",
    elevador_origen: "",
    acarreo_origen: "",
    pisos_destino: "",
    elevador_destino: "",
    acarreo_destino: "",
    tipo_servicio: "",
    distancia: "",
    tipo_mudanza: "exclusiva",
    inventario: "",
    inventario_actualizacion: "mantener",
    precio_mudanza: "",
    seguro_tipo: "no_incluir",
    seguro_porcentaje: "2",
    maniobras: [],
    aplicar_iva: true,
    nota_titulo: "",
    nota_texto: "",
    politica_seguro: "",
    incluye_servicio: "",
    condiciones_pago_cancelacion: "",
};

const PASOS = [
    {
        titulo: "Datos del cliente",
        descripcion: "Información del cliente y características del servicio.",
    },
    {
        titulo: "Precio y cargos",
        descripcion: "Define el precio y los conceptos adicionales.",
    },
    {
        titulo: "Notas",
        descripcion: "Agrega información particular para esta cotización.",
    },
    {
        titulo: "Políticas y condiciones",
        descripcion: "Revisa las condiciones que aparecerán en el documento.",
    },
];

function numero(valor) {
    return Math.round((Number(valor || 0) + Number.EPSILON) * 100) / 100;
}

function moneda(valor) {
    return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", }).format(Number(valor || 0));
}

function limpiarInventario(valor) {
    if (!valor || typeof document === "undefined") {
        return valor || "";
    }

    const contenedor = document.createElement("div");
    contenedor.innerHTML = valor;
    return contenedor.innerText.trim();
}

export default function GenerarCotizacionModal({ solicitudId, onClose, onSuccess, }) {
    const modalRef = useRef(null);
    const contenidoRef = useRef(null);
    const [pasoActual, setPasoActual] = useState(0);
    const [cargando, setCargando] = useState(true);
    const [generando, setGenerando] = useState(false);
    const [error, setError] = useState("");
    const [errores, setErrores] = useState({});
    const [datos, setDatos] = useState(null);
    const [form, setForm] = useState(FORM_INICIAL);

    const cambiar = (campo, valor) => {
        setForm((actual) => ({ ...actual, [campo]: valor, }));

        setErrores((actual) => {
            const nuevosErrores = { ...actual };
            delete nuevosErrores[campo];
            return nuevosErrores;
        });

        setError("");
    };

    const cerrar = useCallback(() => {
        if (!generando) {
            onClose?.();
        }
    }, [generando, onClose]);

    useClickOutside(modalRef, cerrar);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const response = await obtenerDatosCotizacion(solicitudId);
                if (!activo) return;
                setDatos(response);
                const solicitud = response.solicitud || {};
                const configuracion = response.configuracion || {};

                setForm((actual) => ({
                    ...actual,
                    nombre_cliente: solicitud.nombre || "",
                    telefono: solicitud.telefono || "",
                    correo: solicitud.email || "",
                    origen: solicitud.origen || "",
                    destino: solicitud.destino || "",
                    tipo_vivienda_origen: solicitud.tipo_vivienda_origen || "",
                    tipo_vivienda_destino: solicitud.tipo_vivienda_destino || "",
                    pisos_origen: solicitud.pisos_origen || "",
                    elevador_origen: solicitud.elevador_origen || "",
                    acarreo_origen: solicitud.acarreo_origen || "",
                    pisos_destino: solicitud.pisos_destino || "",
                    elevador_destino: solicitud.elevador_destino || "",
                    acarreo_destino: solicitud.acarreo_destino || "",
                    tipo_servicio: solicitud.tipo_servicio || "",
                    distancia: solicitud.distancia ?? "",
                    tipo_mudanza: solicitud.tipo_mudanza === "compartida" ? "compartida" : "exclusiva",
                    inventario: limpiarInventario(solicitud.inventario),
                    seguro_porcentaje: String(configuracion.seguro_porcentaje ?? 2),
                    politica_seguro: configuracion.politica_seguro || "",
                    incluye_servicio: configuracion.incluye_servicio || "",
                    condiciones_pago_cancelacion: configuracion.condiciones_pago_cancelacion || "",
                }));
            } catch (e) {
                if (activo) setError(e.message);
            } finally {
                if (activo) setCargando(false);
            }
        };

        cargar();

        return () => {
            activo = false;
        };
    }, [solicitudId]);

    const calculos = useMemo(() => {
        const mudanza = numero(form.precio_mudanza);
        const porcentaje = form.seguro_tipo === "cobrar" ? numero(form.seguro_porcentaje) : 0;
        const seguroCalculado = numero(mudanza * (porcentaje / 100));
        const seguroCobrado = form.seguro_tipo === "cobrar" ? seguroCalculado : 0;
        const totalManiobras = numero(form.maniobras.reduce((total, maniobra) => total + numero(maniobra.precio), 0));
        const subtotal = numero(mudanza + seguroCobrado + totalManiobras);
        const iva = form.aplicar_iva ? numero(subtotal * 0.16) : 0;

        return {
            mudanza,
            porcentaje,
            seguroCalculado,
            seguroCobrado,
            totalManiobras,
            subtotal,
            iva,
            total: numero(subtotal + iva),
        };
    }, [form]);

    const validarPaso = () => {
        setError("");
        setErrores({});

        if (pasoActual === 0) {
            if (!form.nombre_cliente.trim()) {
                setError("Ingresa el nombre del cliente.");
                return false;
            }

            if (!form.telefono.trim()) {
                setError("Ingresa el teléfono del cliente.");
                return false;
            }

            if (!form.origen.trim() || !form.destino.trim()) {
                setError("Completa el origen y destino.");
                return false;
            }
        }

        if (pasoActual === 1) {
            if (form.precio_mudanza === "" || Number(form.precio_mudanza) <= 0) {
                setError("El precio de la mudanza debe ser mayor a cero.");
                return false;
            }

            if (form.seguro_tipo === "cobrar" && (form.seguro_porcentaje === "" || Number(form.seguro_porcentaje) < 0 || Number(form.seguro_porcentaje) > 100)) {
                setError("Ingresa un porcentaje de seguro válido.");
                return false;
            }

            for (const maniobra of form.maniobras) {
                if (!maniobra.descripcion.trim()) {
                    setError("Completa la descripción de todas las maniobras.");
                    return false;
                }

                if (
                    maniobra.precio === "" ||
                    Number(maniobra.precio) < 0
                ) {
                    setError("Ingresa un precio válido para cada maniobra.");
                    return false;
                }
            }
        }

        return true;
    };

    const siguiente = () => {
        if (!validarPaso()) return;
        setPasoActual((actual) => Math.min(actual + 1, PASOS.length - 1));
        contenidoRef.current?.scrollTo({ top: 0, behavior: "smooth", });
    };

    const anterior = () => {
        setError("");
        setErrores({});
        setPasoActual((actual) => Math.max(actual - 1, 0));
        contenidoRef.current?.scrollTo({ top: 0, behavior: "smooth", });
    };

    const finalizar = async () => {
        if (pasoActual !== 3 || generando) return;
        if (!validarPaso()) return;
        setGenerando(true);

        try {
            await generarCotizacion(solicitudId, {
                ...form,
                precio_mudanza: Number(form.precio_mudanza),
                distancia: form.distancia === "" ? null : Number(form.distancia),
                seguro_porcentaje: form.seguro_tipo === "cobrar" ? Number(form.seguro_porcentaje) : null,

                maniobras: form.maniobras.map((item) => ({
                    descripcion: item.descripcion.trim(),
                    precio: Number(item.precio),
                })),

                aplicar_iva: Boolean(form.aplicar_iva),
            });

            onSuccess?.();
            onClose?.();
        } catch (e) {
            setError(e.message);

            if (e.errors) {
                setErrores(e.errors);
            }
        } finally {
            setGenerando(false);
        }
    };

    // ==========================================
    // CONTENIDO DEL PASO
    // ==========================================
    const propsPaso = { form, cambiar, errores, datos, calculos, moneda, };

    const renderPaso = () => {
        switch (pasoActual) {
            case 0:
                return <PasoDatosCliente {...propsPaso} />;

            case 1:
                return <PasoPrecios {...propsPaso} />;

            case 2:
                return <PasoNotas {...propsPaso} />;

            case 3:
                return <PasoClausulas {...propsPaso} />;

            default:
                return null;
        }
    };

    if (cargando) {
        return (
            <div className="cotizacion-modal__overlay">
                <div className="cotizacion-modal__loading">
                    Cargando información...
                </div>
            </div>
        );
    }

    return (
        <div className="cotizacion-modal__overlay">
            <div className="cotizacion-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="cotizacion-modal-title"  >
                <header className="cotizacion-modal__header">
                    <div>
                        <h2 id="cotizacion-modal-title">
                            Cotizador
                        </h2>

                        <p>
                            Prepara una propuesta personalizada para tu cliente.
                        </p>
                    </div>

                    <button type="button" onClick={cerrar} disabled={generando} aria-label="Cerrar"  >
                        ×
                    </button>
                </header>

                <div className="cotizacion-modal__progress">
                    <div className="cotizacion-modal__progress-info">
                        <span>
                            Paso {pasoActual + 1} de {PASOS.length}
                        </span>

                        <strong>{PASOS[pasoActual].titulo}</strong>
                    </div>

                    <div className="cotizacion-modal__progress-track">
                        {PASOS.map((paso, index) => (
                            <div key={paso.titulo} className={`cotizacion-modal__progress-step ${index <= pasoActual ? "is-active" : ""}`} />
                        ))}
                    </div>

                    <p>{PASOS[pasoActual].descripcion}</p>
                </div>

                {error && (
                    <div className="cotizacion-modal__error">
                        {error}
                    </div>
                )}

                {Object.values(errores).flat().filter(Boolean).length > 0 && (
                    <div className="cotizacion-modal__error">
                        {Object.values(errores).flat().filter(Boolean).join(" ")}
                    </div>
                )}

                <div className="cotizacion-modal__form">
                    <div className="cotizacion-modal__content" ref={contenidoRef} >
                        {renderPaso()}

                        {pasoActual === 0 && (
                            <div className="cotizacion-modal__brand">
                                <div>
                                    <strong>
                                        {datos?.empresa?.nombre_comercial || "Tu empresa"}
                                    </strong>

                                    <p>
                                        El PDF utilizará tu logo y los colores configurados en tu perfil.
                                        <br />
                                        <a href="/empresa/configuracion#recibo-colores" target="_blank" rel="noopener noreferrer"  >
                                            Configurar documento
                                        </a>
                                    </p>
                                </div>

                                {datos?.empresa?.logo && (
                                    <img src={datos.empresa.logo} alt="Logo de la empresa" />
                                )}
                            </div>
                        )}
                    </div>

                    <footer className="cotizacion-modal__footer">
                        <button
                            type="button"
                            className="cotizacion-modal__button cotizacion-modal__button--secondary"
                            onClick={pasoActual === 0 ? cerrar : anterior}
                            disabled={generando}
                        >
                            {pasoActual === 0 ? "Cancelar" : "Anterior"}
                        </button>

                        {pasoActual < PASOS.length - 1 ? (
                            <button type="button" className="cotizacion-modal__button cotizacion-modal__button--primary" onClick={siguiente} disabled={generando}  >
                                Siguiente
                                <span>→</span>
                            </button>
                        ) : (
                            <button type="button" className="cotizacion-modal__button cotizacion-modal__button--primary" onClick={finalizar} disabled={generando} >
                                {generando ? "Generando PDF..." : "Generar y descargar cotización"}
                            </button>
                        )}
                    </footer>
                </div>
            </div>
        </div>
    );
}