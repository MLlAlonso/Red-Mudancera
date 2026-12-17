"use client";

import { useState } from "react";
import SimpleEditor from "@/components/common/SimpleEditor";
import { sanitizarHtml } from "@/utils/sanitizarHtml";

function nuevoId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return `bloque-cotizacion-${crypto.randomUUID()}`;
    }

    return `bloque-cotizacion-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function Campo({ label, children, opcional = false }) {
    return (
        <div className="cotizacion-modal__field">
            <label>
                {label}
                {opcional && (
                    <span className="cotizacion-modal__optional">Opcional</span>
                )}
            </label>
            {children}
        </div>
    );
}

export default function PasoNotas({ form, cambiar, datos }) {
    const [bloqueEditando, setBloqueEditando] = useState(null);
    const [mostrarNuevoBloque, setMostrarNuevoBloque] = useState(false);
    const [nuevoBloque, setNuevoBloque] = useState({ titulo: "", contenido: "", });
    const plantillas = datos?.configuracion?.plantillas_clausulas || [];
    const bloques = form.bloques_clausulas || [];
    const [modalCambiarPlantilla, setModalCambiarPlantilla] = useState(false);
    const [plantillaPendiente, setPlantillaPendiente] = useState(null);

    const seleccionarPlantilla = (plantillaId) => {
        if (plantillaId === form.plantilla_clausulas_id) return;

        if (bloques.length > 0) {
            setPlantillaPendiente(plantillaId);
            setModalCambiarPlantilla(true);
            return;
        }

        aplicarPlantilla(plantillaId);
    };

    const aplicarPlantilla = (plantillaId) => {
        const plantilla = plantillas.find((item) => item.id === plantillaId);

        const nuevosBloques = plantilla ? [...(plantilla.bloques || [])]
            .sort((a, b) => Number(a.orden) - Number(b.orden))
            .map((bloque, index) => ({
                id: nuevoId(),
                titulo: bloque.titulo,
                contenido: bloque.contenido,
                orden: index,
                activo: true,
                origen: "plantilla",
            }))
            : [];

        cambiar("plantilla_clausulas_id", plantillaId);
        cambiar("bloques_clausulas", nuevosBloques);
        setBloqueEditando(null);
        setMostrarNuevoBloque(false);
        setModalCambiarPlantilla(false);
        setPlantillaPendiente(null);
    };

    const cancelarCambioPlantilla = () => {
        setModalCambiarPlantilla(false);
        setPlantillaPendiente(null);
    };

    const actualizarBloque = (id, campo, valor) => {
        cambiar("bloques_clausulas", bloques.map((bloque) => bloque.id === id ? { ...bloque, [campo]: valor } : bloque));
    };

    const moverBloque = (index, direccion) => {
        const destino = index + direccion;
        if (destino < 0 || destino >= bloques.length) return;
        const nuevos = [...bloques];
        [nuevos[index], nuevos[destino]] = [nuevos[destino], nuevos[index],];
        cambiar("bloques_clausulas", nuevos.map((bloque, i) => ({ ...bloque, orden: i, })));
    };

    const eliminarBloque = (id) => {
        cambiar("bloques_clausulas", bloques
            .filter((bloque) => bloque.id !== id)
            .map((bloque, index) => ({ ...bloque, orden: index, }))
        );

        if (bloqueEditando === id) {
            setBloqueEditando(null);
        }
    };

    const agregarBloque = () => {
        const titulo = nuevoBloque.titulo.trim();
        const contenido = nuevoBloque.contenido.trim();
        if (!titulo || !contenido) return;

        cambiar("bloques_clausulas", [
            ...bloques,
            {
                id: nuevoId(),
                titulo,
                contenido,
                orden: bloques.length,
                activo: true,
                origen: "personalizado",
            },
        ]);

        setNuevoBloque({ titulo: "", contenido: "" });
        setMostrarNuevoBloque(false);
    };

    const activos = bloques.filter((bloque) => bloque.activo).length;

    return (
        <section className="cotizacion-modal__section">
            <div className="cotizacion-modal__section-heading">
                <span>01</span>

                <div>
                    <h3>Cláusulas y condiciones</h3>
                    <p> Personaliza la información adicional que recibirá tu cliente. </p>
                </div>
            </div>

            <Campo label="Seleccionar plantilla">
                <select value={form.plantilla_clausulas_id || ""} onChange={(e) => seleccionarPlantilla(e.target.value)}  >
                    <option value="">Sin plantilla</option>

                    {plantillas.map((plantilla) => (
                        <option key={plantilla.id} value={plantilla.id}>
                            {plantilla.nombre}
                        </option>
                    ))}
                </select>
            </Campo>

            <div className="cotizacion-modal__clauses-summary">
                <span> {activos} de {bloques.length} bloques incluidos </span>
                <span> {bloques.length} en total </span>
            </div>

            {bloques.length > 0 ? (
                <div className="cotizacion-modal__clauses">
                    {bloques.map((bloque, index) => (
                        <article
                            key={bloque.id}
                            className={`cotizacion-modal__clause-card ${!bloque.activo ? "is-disabled" : ""}`}
                        >
                            <div className="cotizacion-modal__clause-heading">
                                <div className="cotizacion-modal__clause-title">
                                    <span>{index + 1}</span>
                                    <strong>{bloque.titulo || "Bloque sin título"}</strong>
                                </div>

                                <span className="cotizacion-modal__clause-origin">
                                    {bloque.origen === "personalizado" ? "Solo esta cotización" : "Desde plantilla"}
                                </span>
                            </div>

                            {bloqueEditando === bloque.id ? (
                                <div className="cotizacion-modal__clause-editor">
                                    <Campo label="Título">
                                        <input
                                            maxLength={150}
                                            value={bloque.titulo}
                                            onChange={(e) => actualizarBloque(bloque.id, "titulo", e.target.value)}
                                        />
                                    </Campo>

                                    <Campo label="Contenido">
                                        <SimpleEditor
                                            value={bloque.contenido}
                                            onChange={(contenido) => actualizarBloque(bloque.id, "contenido", contenido)}
                                            placeholder="Escribe las condiciones de esta cotización..."
                                        />
                                    </Campo>

                                    <button type="button" className="cotizacion-modal__clause-action" onClick={() => setBloqueEditando(null)} >
                                        Terminar edición
                                    </button>
                                </div>
                            ) : (
                                <div
                                    className="cotizacion-modal__clause-content"
                                    dangerouslySetInnerHTML={{
                                        __html: sanitizarHtml(bloque.contenido),
                                    }}
                                />
                            )}

                            <div className="cotizacion-modal__clause-actions">
                                <button type="button" disabled={index === 0} onClick={() => moverBloque(index, -1)} title="Mover hacia arriba"  >
                                    ↑ Subir
                                </button>

                                <button type="button" disabled={index === bloques.length - 1} onClick={() => moverBloque(index, 1)} title="Mover hacia abajo"  >
                                    ↓ Bajar
                                </button>

                                <button type="button" onClick={() => setBloqueEditando(bloqueEditando === bloque.id ? null : bloque.id)} >
                                    {bloqueEditando === bloque.id ? "Cerrar edición" : "Editar"}
                                </button>

                                <button type="button" onClick={() => actualizarBloque(bloque.id, "activo", !bloque.activo)}  >
                                    {bloque.activo ? "Omitir" : "Incluir"}
                                </button>

                                <button type="button" className="is-danger" onClick={() => eliminarBloque(bloque.id)}  >
                                    Eliminar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="cotizacion-modal__clauses-empty">
                    No has agregado cláusulas. Puedes seleccionar una plantilla
                    o crear bloques personalizados para esta cotización.
                </div>
            )}

            {mostrarNuevoBloque ? (
                <div className="cotizacion-modal__new-clause">
                    <h4>Nuevo bloque para esta cotización</h4>

                    <Campo label="Título">
                        <input
                            maxLength={150}
                            value={nuevoBloque.titulo}
                            onChange={(e) => setNuevoBloque((actual) => ({ ...actual, titulo: e.target.value, }))}
                            placeholder="Ej. Vigencia del servicio"
                        />
                    </Campo>

                    <Campo label="Contenido">
                        <SimpleEditor
                            value={nuevoBloque.contenido}
                            onChange={(contenido) =>
                                setNuevoBloque((actual) => ({
                                    ...actual,
                                    contenido,
                                }))
                            }
                            placeholder="Escribe las condiciones de esta cotización..."
                        />
                    </Campo>

                    <div className="cotizacion-modal__clause-actions">
                        <button type="button" onClick={() => setMostrarNuevoBloque(false)}  >
                            Cancelar
                        </button>

                        <button type="button" onClick={agregarBloque} disabled={!nuevoBloque.titulo.trim() || !nuevoBloque.contenido.trim()} >
                            Agregar bloque
                        </button>
                    </div>
                </div>
            ) : (
                <button type="button" className="cotizacion-modal__add" onClick={() => setMostrarNuevoBloque(true)} >
                    <span>+</span>
                    Agregar bloque personalizado
                </button>
            )}

            <div className="cotizacion-modal__info">
                <strong>Personaliza las condiciones de esta cotización</strong>
                <p>
                    Puedes modificar, omitir, eliminar y reordenar los bloques.
                    También puedes agregar condiciones nuevas. Ninguno de estos
                    cambios modificará tus plantillas guardadas.
                </p>
            </div>

            {modalCambiarPlantilla && (
                <div className="cotizacion-modal__confirmation-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            cancelarCambioPlantilla();
                        }
                    }}
                >
                    <div className="cotizacion-modal__confirmation" role="dialog" aria-modal="true" aria-labelledby="titulo-cambiar-plantilla" >
                        <div className="cotizacion-modal__confirmation-icon">
                            !
                        </div>

                        <h4 id="titulo-cambiar-plantilla">
                            ¿Cambiar plantilla?
                        </h4>

                        <p>
                            Al seleccionar otra plantilla, se reemplazarán todos los
                            bloques actuales de esta cotización, incluyendo los bloques
                            personalizados que hayas agregado.
                        </p>

                        <p> Esta acción no modificará tus plantillas guardadas. </p>

                        <div className="cotizacion-modal__confirmation-actions">
                            <button type="button" onClick={cancelarCambioPlantilla} >
                                Cancelar
                            </button>

                            <button type="button" onClick={() => aplicarPlantilla(plantillaPendiente)}  >
                                Cambiar plantilla
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}