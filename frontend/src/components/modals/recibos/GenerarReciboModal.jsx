"use client";

import { useCallback, useEffect, useRef, useState, } from "react";
import useClickOutside from "@/hooks/useClickOutside";
import FirmaCanvas from "./FirmaCanvas";
import { uploadToCloudinary } from "@/utils/cloudinaryUpload";
import { dataUrlToFile } from "@/utils/reciboImagen";
import { obtenerDatosRecibo, generarRecibo, descargarRecibo, actualizarFirma, } from "@/services/recibos";
import "@/styles/components/Recibo/_generarReciboModal.scss";

const TIPOS_PAGO = [
    { value: "anticipo", label: "Anticipo" },
    { value: "pago_parcial", label: "Pago parcial" },
    { value: "liquidacion", label: "Liquidación" },
];

const FORMAS_PAGO = [
    { value: "efectivo", label: "Efectivo" },
    { value: "transferencia", label: "Transferencia" },
    { value: "deposito", label: "Depósito" },
    { value: "retiro_sin_tarjeta", label: "Retiro sin tarjeta" },
    { value: "tarjeta", label: "Tarjeta" },
    { value: "cheque", label: "Cheque" },
];

const NOTAS = [
    "Este recibo ampara únicamente el pago descrito en este documento. No es una factura ni un comprobante fiscal.",
    "El saldo pendiente deberá liquidarse antes de la descargar.",
    "Los datos de este recibo se usan solo para el servicio contratado.",
    "Conserva este documento hasta que concluya el servicio.",
];

function fechaHoy() {
    const fecha = new Date();
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, "0");
    const day = String(fecha.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function Campo({ label, children, required }) {
    return (
        <div className="recibo-modal__field">
            <label>
                {label}
                {required && <span>*</span>}
            </label>

            {children}
        </div>
    );
}

export default function GenerarReciboModal({ solicitudId, onClose, onSuccess, }) {
    const modalRef = useRef(null);
    const ciudadRef = useRef(null);
    const [cargando, setCargando] = useState(true);
    const [generando, setGenerando] = useState(false);
    const [error, setError] = useState("");
    const [datos, setDatos] = useState(null);

    const [form, setForm] = useState({
        fecha_recibo: fechaHoy(),
        ciudad: "",
        nombre_cliente: "",
        origen: "",
        destino: "",
        tipo_pago: "anticipo",
        forma_pago: "efectivo",
        monto: "",
        total_acordado: "",
        observaciones: "",
    });

    const [firmaCliente, setFirmaCliente] = useState("");
    const [firmaClienteActiva, setFirmaClienteActiva] = useState(false);
    const [errores, setErrores] = useState({});
    const [googleListo, setGoogleListo] = useState(false);
    const [firmaSeleccionadaId, setFirmaSeleccionadaId] = useState("");

    const cambiar = (campo, valor) => {
        setForm((actual) => ({ ...actual, [campo]: valor, }));
        setErrores((actual) => ({ ...actual, [campo]: null, }));
    };

    const cerrar = useCallback(() => {
        if (!generando) onClose?.();
    }, [generando, onClose]);

    useClickOutside(modalRef, cerrar);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const response = await obtenerDatosRecibo(solicitudId);
                if (!activo) return;
                setDatos(response);
                const solicitud = response?.solicitud ?? {};

                setForm((actual) => ({
                    ...actual,
                    nombre_cliente: solicitud.nombre ?? "",
                    origen: solicitud.origen ?? "",
                    destino: solicitud.destino ?? "",
                    ciudad: solicitud.ciudad ?? "",
                }));
            } catch (e) {
                if (activo) setError(e.message);
            } finally {
                if (activo) setCargando(false);
            }
        };

        cargar();
        return () => { activo = false; };
    }, [solicitudId]);

    useEffect(() => {
        if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
            return;
        }

        if (window.google?.maps?.places) {
            setGoogleListo(true);
            return;
        }

        const existente = document.querySelector('script[data-google-places="recibo"]');

        if (existente) {
            existente.addEventListener("load", () => { setGoogleListo(true); });
            return;
        }

        const script = document.createElement("script");
        script.dataset.googlePlaces = "recibo";
        script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&language=es&region=MX`;
        script.async = true;
        script.onload = () => setGoogleListo(true);

        script.onerror = () => {
            setError("No fue posible cargar Google Places.");
        };

        document.head.appendChild(script);
    }, []);

    useEffect(() => {
        if (!googleListo || !ciudadRef.current) return;

        const autocomplete = new window.google.maps.places.Autocomplete(
            ciudadRef.current,
            {
                types: ["(cities)"],
                componentRestrictions: { country: "mx", },
                fields: ["formatted_address", "name"],
            }
        );

        const listener = autocomplete.addListener(
            "place_changed",
            () => {
                const place = autocomplete.getPlace();
                cambiar("ciudad", place.formatted_address || place.name || "");
            }
        );

        return () => listener.remove();
    }, [googleListo]);

    const finalizar = async (event) => {
        event.preventDefault();
        setError("");
        setErrores({});

        if (!form.nombre_cliente.trim()) {
            setError("El nombre del cliente es obligatorio.");
            return;
        }

        if (!form.origen.trim() || !form.destino.trim()) {
            setError("El origen y destino son obligatorios.");
            return;
        }

        if (!firmaSeleccionadaId) {
            setError("Selecciona una firma de la empresa para continuar.");
            return;
        }

        setGenerando(true);

        try {
            let firmaEmpresaUrl = null;
            let firmaClienteUrl = null;

            if (firmaClienteActiva && firmaCliente) {
                const archivoCliente = dataUrlToFile(firmaCliente, `firma-cliente-${solicitudId}.png`);
                const subidaCliente = await uploadToCloudinary(archivoCliente);
                firmaClienteUrl = subidaCliente.url;
            }

            const response = await generarRecibo(
                solicitudId,
                {
                    ...form,
                    monto: Number(form.monto),
                    total_acordado: form.total_acordado === "" ? null : Number(form.total_acordado),
                    firma_cliente: firmaClienteUrl,
                    firma_empresa_id: Number(firmaSeleccionadaId),
                }
            );

            if (response.data?.id) {
                await descargarRecibo(response.data.id);
            }

            onSuccess?.(response.data);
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

    if (cargando) {
        return (
            <div className="recibo-modal__overlay">
                <div className="recibo-modal__loading">
                    Cargando información...
                </div>
            </div>
        );
    }

    return (
        <div className="recibo-modal__overlay">
            <div className="recibo-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="recibo-modal-title" >
                <header className="recibo-modal__header">
                    <div>
                        <h2 id="recibo-modal-title">
                            Generar recibo
                        </h2>
                        <p>  Registra un pago del servicio contratado. </p>
                    </div>

                    <button type="button" onClick={cerrar} disabled={generando} aria-label="Cerrar" >
                        ×
                    </button>
                </header>

                {error && (
                    <div className="recibo-modal__error">
                        {error}
                    </div>
                )}

                <form onSubmit={finalizar} className="recibo-modal__form" >
                    <section className="recibo-modal__section">
                        <h3>Información del pago</h3>

                        <div className="recibo-modal__grid">
                            <Campo label="Tipo de pago" required>
                                <select value={form.tipo_pago} onChange={(e) => cambiar("tipo_pago", e.target.value)}  >
                                    {TIPOS_PAGO.map((item) => (
                                        <option key={item.value} value={item.value} >
                                            {item.label}
                                        </option>
                                    ))}
                                </select>
                            </Campo>

                            <Campo label="Forma de pago" required>
                                <select value={form.forma_pago} onChange={(e) => cambiar("forma_pago", e.target.value)}  >
                                    {FORMAS_PAGO.map((item) => (
                                        <option key={item.value} value={item.value} >
                                            {item.label}
                                        </option>
                                    ))}
                                </select>
                            </Campo>

                            <Campo label="Importe del pago" required>
                                <div className="recibo-modal__money">
                                    <span>$</span>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={form.monto}
                                        onChange={(e) => cambiar("monto", e.target.value)}
                                        placeholder="0.00"
                                        required
                                    />
                                    <span>MXN</span>
                                </div>
                            </Campo>

                            <Campo label="Importe total del servicio (opcional)">
                                <div className="recibo-modal__money">
                                    <span>$</span>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={form.total_acordado}
                                        onChange={(e) => cambiar("total_acordado", e.target.value)}
                                        placeholder="0.00"
                                    />
                                    <span>MXN</span>
                                </div>
                            </Campo>
                        </div>
                    </section>

                    <section className="recibo-modal__section">
                        <h3>Condiciones del recibo</h3>

                        <div className="recibo-modal__notes">
                            {NOTAS.map((nota, index) => (
                                <p key={index}>
                                    <span>•</span>
                                    {nota}
                                </p>
                            ))}
                        </div>
                    </section>

                    <section className="recibo-modal__section">
                        <h3>Firmas y observaciones</h3>

                        <div className="recibo-modal__signature">
                            <div className="recibo-modal__signature-heading">
                                <p> Selecciona la firma que deseas utilizar en este recibo. </p>
                            </div>

                            {datos?.firmas?.length > 0 ? (
                                <div className="recibo-modal__firma-selector">
                                    <select id="firma_empresa" value={firmaSeleccionadaId} onChange={(e) => setFirmaSeleccionadaId(e.target.value)} required >
                                        <option value="" disabled>
                                            Selecciona una firma
                                        </option>

                                        {datos.firmas.map((firma) => (
                                            <option key={firma.id} value={firma.id}>
                                                {firma.nombre}
                                            </option>
                                        ))}
                                    </select>

                                    {firmaSeleccionadaId && (() => {
                                        const firmaSeleccionada = datos.firmas.find((firma) => String(firma.id) === String(firmaSeleccionadaId));
                                        if (!firmaSeleccionada) return null;

                                        return (
                                            <div className="recibo-modal__firma-preview">
                                                <div className="recibo-modal__firma-preview-header">
                                                    <div>
                                                        <strong>
                                                            {firmaSeleccionada.nombre}
                                                        </strong>
                                                        <span> Firma seleccionada para el recibo </span>
                                                    </div>

                                                    <span className="recibo-modal__firma-status">
                                                        Seleccionada
                                                    </span>
                                                </div>

                                                <div className="recibo-modal__firma-preview-image">
                                                    <img src={firmaSeleccionada.imagen_url} alt={`Firma ${firmaSeleccionada.nombre}`} />
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            ) : (
                                <div className="recibo-modal__no-firmas">
                                    <p>
                                        Todavía no tienes firmas registradas.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    <footer className="recibo-modal__footer">
                        <button type="button" onClick={cerrar} disabled={generando} >
                            Cancelar
                        </button>

                        <button type="submit" disabled={generando} >
                            {generando ? "Generando documento..." : "Finalizar y generar recibo"}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
}