"use client";

import { useEffect, useState } from "react";
import FirmaCanvas from "@/components/modals/recibos/FirmaCanvas";
import { uploadToCloudinary } from "@/utils/cloudinaryUpload";
import { dataUrlToFile } from "@/utils/reciboImagen";
import { listarFirmasRecibo, crearFirmaRecibo, actualizarFirmaRecibo, eliminarFirmaRecibo, } from "@/services/recibos";

import "@/styles/components/Recibo/_firmasReciboManager.scss";

export default function FirmasReciboManager() {
    const [firmas, setFirmas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [firmaEditando, setFirmaEditando] = useState(null);
    const [nombre, setNombre] = useState("");
    const [firmaImagen, setFirmaImagen] = useState("");
    const [mostrarCanvas, setMostrarCanvas] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const cargarFirmas = async () => {
        try {
            const response = await listarFirmasRecibo();
            setFirmas(response.data || []);
        } catch (e) {
            setError(e.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => { cargarFirmas(); }, []);

    const limpiarFormulario = () => {
        setFirmaEditando(null);
        setNombre("");
        setFirmaImagen("");
        setMostrarCanvas(false);
    };

    const nuevaFirma = () => {
        limpiarFormulario();
        setError("");
        setMensaje("");
        setMostrarCanvas(true);
    };

    const editarFirma = (firma) => {
        setFirmaEditando(firma);
        setNombre(firma.nombre);
        setFirmaImagen("");
        setMostrarCanvas(false);
        setError("");
        setMensaje("");
    };

    const guardar = async (event) => {
        event.preventDefault();
        if (guardando) return;

        setError("");
        setMensaje("");

        if (!nombre.trim()) {
            setError("Ingresa un nombre para identificar esta firma.");
            return;
        }

        if (!firmaEditando && !firmaImagen) {
            setError("Debes dibujar o cargar una firma.");
            return;
        }

        if (mostrarCanvas && !firmaImagen) {
            setError("Dibuja o carga la nueva firma, o conserva el diseño actual.");
            return;
        }

        setGuardando(true);

        try {
            let imagenUrl = firmaEditando?.imagen_url || null;

            if (firmaImagen) {
                const archivo = dataUrlToFile(firmaImagen, `firma-recibo-${Date.now()}.png`);
                const subida = await uploadToCloudinary(archivo);
                imagenUrl = subida.url;
            }

            const payload = { nombre: nombre.trim(), ...(firmaImagen ? { imagen_url: imagenUrl } : {}), };

            let response;

            if (firmaEditando) {
                response = await actualizarFirmaRecibo(firmaEditando.id, payload);
            } else {
                response = await crearFirmaRecibo({ ...payload, imagen_url: imagenUrl, });
            }

            await cargarFirmas();
            limpiarFormulario();
            setMensaje(response.message || "Firma guardada correctamente.");
        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    const eliminar = async (firma) => {
        const confirmar = window.confirm(`¿Deseas eliminar la firma "${firma.nombre}" del catálogo?`);
        if (!confirmar) return;

        setError("");
        setMensaje("");

        try {
            const response = await eliminarFirmaRecibo(firma.id);
            setFirmas((actuales) => actuales.filter((item) => item.id !== firma.id));

            if (firmaEditando?.id === firma.id) {
                limpiarFormulario();
            }

            setMensaje(response.message || "Firma eliminada correctamente.");
        } catch (e) {
            setError(e.message);
        }
    };

    if (cargando) {
        return (
            <section className="firmas-recibo">
                <p>Cargando firmas...</p>
            </section>
        );
    }

    return (
        <section className="firmas-recibo">
            <div className="firmas-recibo__header">
                <div>
                    <h3>Firmas para recibos</h3>
                    <p>
                        Guarda diferentes firmas para utilizarlas al generar tus recibos.
                        Cada una puede tener un nombre y diseño diferente.
                    </p>
                </div>

                {!firmaEditando && (
                    <button type="button" onClick={nuevaFirma} disabled={guardando} >
                        + Agregar firma
                    </button>
                )}
            </div>

            {error && (
                <div className="firmas-recibo__alert firmas-recibo__alert--error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="firmas-recibo__alert firmas-recibo__alert--success">
                    {mensaje}
                </div>
            )}

            <div className="firmas-recibo__list">
                {firmas.length === 0 ? (
                    <div className="firmas-recibo__empty">
                        <p>Aún no tienes firmas guardadas.</p>
                        <span> Agrega tu primera firma para poder utilizarla en tus recibos. </span>
                    </div>
                ) : (
                    firmas.map((firma) => (
                        <article className="firmas-recibo__card" key={firma.id} >
                            <div className="firmas-recibo__card-preview">
                                <img src={firma.imagen_url} alt={`Firma ${firma.nombre}`} />
                            </div>

                            <div className="firmas-recibo__card-info">
                                <strong>{firma.nombre}</strong>

                                <div>
                                    <button type="button" onClick={() => editarFirma(firma)} disabled={guardando} >
                                        Editar
                                    </button>

                                    <button type="button" onClick={() => eliminar(firma)} disabled={guardando} >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))
                )}
            </div>

            {(mostrarCanvas || firmaEditando) && (
                <form className="firmas-recibo__form" onSubmit={guardar} >
                    <div className="firmas-recibo__form-header">
                        <h4>
                            {firmaEditando ? "Editar firma" : "Nueva firma"}
                        </h4>

                        <button type="button" onClick={limpiarFormulario} disabled={guardando} aria-label="Cerrar formulario" >
                            ×
                        </button>
                    </div>

                    <div className="firmas-recibo__field">
                        <label htmlFor="firma-recibo-nombre">
                            Nombre de la firma
                        </label>

                        <input
                            id="firma-recibo-nombre"
                            type="text"
                            maxLength={100}
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            placeholder="Ej. Firma de dirección"
                            required
                        />
                    </div>

                    {firmaEditando && !mostrarCanvas && (
                        <div className="firmas-recibo__current">
                            <span>Diseño actual</span>

                            <img src={firmaEditando.imagen_url} alt="Diseño actual de la firma" />

                            <button type="button" onClick={() => { setFirmaImagen(""); setMostrarCanvas(true); }} >
                                Cambiar diseño
                            </button>
                        </div>
                    )}

                    {mostrarCanvas && (
                        <div className="firmas-recibo__canvas">
                            <label>
                                {firmaEditando ? "Dibuja o carga el nuevo diseño" : "Dibuja o carga tu firma"}
                            </label>

                            <FirmaCanvas onChange={setFirmaImagen} />

                            {firmaEditando && (
                                <button type="button" onClick={() => { setFirmaImagen(""); setMostrarCanvas(false); }}  >
                                    Conservar diseño actual
                                </button>
                            )}
                        </div>
                    )}

                    <div className="firmas-recibo__actions">
                        <button type="button" onClick={limpiarFormulario} disabled={guardando} >
                            Cancelar
                        </button>

                        <button type="submit" disabled={guardando}>
                            {guardando ? "Guardando..." : firmaEditando ? "Guardar cambios" : "Guardar firma"}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}