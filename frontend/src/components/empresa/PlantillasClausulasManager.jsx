"use client";

import { useEffect, useState } from "react";
import { empresaConfiguracionDocumentos } from "@/services/empresaConfiguracionDocumentos";
import "@/styles/components/Empresa/_plantillasClausulasManager.scss";

function nuevoId(prefijo) {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return `${prefijo}-${crypto.randomUUID()}`;
    }

    return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizarPlantillas(plantillas) {
    if (!Array.isArray(plantillas)) return [];

    return plantillas.map((plantilla) => ({
        id: plantilla.id,
        nombre: plantilla.nombre,
        bloques: [...(plantilla.bloques || [])]
            .sort((a, b) => Number(a.orden) - Number(b.orden))
            .map((bloque, index) => ({ ...bloque, orden: index, })),
    }));
}

export default function PlantillasClausulasManager() {
    const [plantillas, setPlantillas] = useState([]);
    const [plantillaSeleccionada, setPlantillaSeleccionada] = useState("");
    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [modalBloque, setModalBloque] = useState(false);
    const [bloqueEditando, setBloqueEditando] = useState(null);
    const [formBloque, setFormBloque] = useState({ titulo: "", contenido: "", });
    const plantillaActual = plantillas.find((item) => item.id === plantillaSeleccionada);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const data = await empresaConfiguracionDocumentos.obtener();
                if (!activo) return;

                setPlantillas(normalizarPlantillas(data.configuracion?.plantillas_clausulas || []));
            } catch (e) {
                if (activo) setError(e.message);
            } finally {
                if (activo) setLoading(false);
            }
        };

        cargar();

        return () => { activo = false; };
    }, []);

    const cambiarPlantillas = (actualizar) => {
        setPlantillas((actual) => typeof actualizar === "function" ? actualizar(actual) : actualizar);
        setMensaje("");
        setError("");
    };

    const guardarPlantillas = async (nuevasPlantillas = plantillas) => {
        if (guardando) return;

        setGuardando(true);
        setError("");
        setMensaje("");

        try {
            const normalizadas = normalizarPlantillas(nuevasPlantillas);
            const data = await empresaConfiguracionDocumentos.actualizarPlantillas(normalizadas);
            setPlantillas(normalizarPlantillas(data.plantillas || normalizadas));
            setMensaje(data.message || "Plantillas guardadas correctamente.");
        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    const crearPlantilla = () => {
        const nombre = window.prompt("Nombre de la nueva plantilla:");
        if (nombre === null) return;

        const nombreLimpio = nombre.trim();

        if (!nombreLimpio) {
            setError("Escribe un nombre para la plantilla.");
            return;
        }

        if (plantillas.some((item) => item.nombre.toLowerCase() === nombreLimpio.toLowerCase())) {
            setError("Ya existe una plantilla con ese nombre.");
            return;
        }

        const nueva = {
            id: nuevoId("plantilla"),
            nombre: nombreLimpio,
            bloques: [],
        };

        const siguientes = [...plantillas, nueva];
        cambiarPlantillas(siguientes);
        setPlantillaSeleccionada(nueva.id);
        guardarPlantillas(siguientes);
    };

    const renombrarPlantilla = () => {
        if (!plantillaActual) return;
        const nombre = window.prompt("Nuevo nombre de la plantilla:", plantillaActual.nombre);

        if (nombre === null) return;
        const nombreLimpio = nombre.trim();

        if (!nombreLimpio) {
            setError("El nombre de la plantilla no puede estar vacío.");
            return;
        }

        const duplicada = plantillas.some((item) => item.id !== plantillaActual.id && item.nombre.toLowerCase() === nombreLimpio.toLowerCase());

        if (duplicada) {
            setError("Ya existe otra plantilla con ese nombre.");
            return;
        }

        const siguientes = plantillas.map((item) => item.id === plantillaActual.id ? { ...item, nombre: nombreLimpio } : item);
        cambiarPlantillas(siguientes);
        guardarPlantillas(siguientes);
    };

    const eliminarPlantilla = () => {
        if (!plantillaActual) return;
        const confirmar = window.confirm(`¿Eliminar la plantilla "${plantillaActual.nombre}" y todos sus bloques?`);

        if (!confirmar) return;

        const siguientes = plantillas.filter((item) => item.id !== plantillaActual.id);
        cambiarPlantillas(siguientes);
        setPlantillaSeleccionada("");
        guardarPlantillas(siguientes);
    };

    const abrirNuevoBloque = () => {
        setBloqueEditando(null);
        setFormBloque({ titulo: "", contenido: "" });
        setModalBloque(true);
    };

    const abrirEditarBloque = (bloque) => {
        setBloqueEditando(bloque.id);
        setFormBloque({ titulo: bloque.titulo, contenido: bloque.contenido, });
        setModalBloque(true);
    };

    const guardarBloque = () => {
        if (!plantillaActual) return;

        const titulo = formBloque.titulo.trim();
        const contenido = formBloque.contenido.trim();

        if (!titulo || !contenido) {
            setError("Completa el título y el contenido del bloque.");
            return;
        }

        const bloquesActuales = [...plantillaActual.bloques];

        let nuevosBloques;

        if (bloqueEditando) {
            nuevosBloques = bloquesActuales.map((bloque) => bloque.id === bloqueEditando ? { ...bloque, titulo, contenido } : bloque);
        } else {
            nuevosBloques = [
                ...bloquesActuales,
                {
                    id: nuevoId("bloque"),
                    titulo,
                    contenido,
                    orden: bloquesActuales.length,
                },
            ];
        }

        const siguientes = plantillas.map((item) => item.id === plantillaActual.id ? { ...item, bloques: nuevosBloques } : item);
        cambiarPlantillas(siguientes);
        setModalBloque(false);
        guardarPlantillas(siguientes);
    };

    const eliminarBloque = (bloqueId) => {
        if (!plantillaActual) return;

        const siguientes = plantillas.map((item) => {
            if (item.id !== plantillaActual.id) return item;

            return {
                ...item,
                bloques: item.bloques
                    .filter((bloque) => bloque.id !== bloqueId)
                    .map((bloque, index) => ({ ...bloque, orden: index, })),
            };
        });

        cambiarPlantillas(siguientes);
        guardarPlantillas(siguientes);
    };

    const moverBloque = (bloqueId, direccion) => {
        if (!plantillaActual) return;
        const bloques = [...plantillaActual.bloques];
        const index = bloques.findIndex((item) => item.id === bloqueId);
        const nuevoIndex = index + direccion;

        if (index < 0 || nuevoIndex < 0 || nuevoIndex >= bloques.length) return;

        [bloques[index], bloques[nuevoIndex]] = [bloques[nuevoIndex], bloques[index],];
        const ordenados = bloques.map((bloque, i) => ({ ...bloque, orden: i, }));
        const siguientes = plantillas.map((item) => item.id === plantillaActual.id ? { ...item, bloques: ordenados } : item);
        cambiarPlantillas(siguientes);
        guardarPlantillas(siguientes);
    };

    if (loading) {
        return <p className="plantillas-clausulas__muted">Cargando plantillas...</p>;
    }

    return (
        <section className="plantillas-clausulas">
            <div className="plantillas-clausulas__heading">
                <div>
                    <h3>Plantillas de cláusulas y condiciones</h3>
                    <p> Crea conjuntos de condiciones que podrás reutilizar en tus cotizaciones. </p>
                </div>

                <button type="button" className="plantillas-clausulas__primary" onClick={crearPlantilla} disabled={guardando} >
                    + Crear plantilla
                </button>
            </div>

            <div className="plantillas-clausulas__selector">
                <label htmlFor="plantilla-clausulas-select">
                    Seleccionar plantilla
                </label>

                <select id="plantilla-clausulas-select" value={plantillaSeleccionada} onChange={(e) => setPlantillaSeleccionada(e.target.value)} >
                    <option value="">Selecciona una plantilla</option>

                    {plantillas.map((plantilla) => (
                        <option key={plantilla.id} value={plantilla.id}>
                            {plantilla.nombre}
                        </option>
                    ))}
                </select>
            </div>

            {plantillaActual ? (
                <>
                    <div className="plantillas-clausulas__template-heading">
                        <div>
                            <h4>{plantillaActual.nombre}</h4>
                            <span> {plantillaActual.bloques.length} bloques </span>
                        </div>

                        <div className="plantillas-clausulas__actions">
                            <button type="button" onClick={renombrarPlantilla}>
                                Renombrar
                            </button>

                            <button type="button" className="is-danger" onClick={eliminarPlantilla} >
                                Eliminar plantilla
                            </button>
                        </div>
                    </div>

                    {plantillaActual.bloques.length ? (
                        <div className="plantillas-clausulas__blocks">
                            {plantillaActual.bloques.map((bloque, index) => (
                                <article className="plantillas-clausulas__block" key={bloque.id} >
                                    <div className="plantillas-clausulas__block-heading">
                                        <span className="plantillas-clausulas__number">
                                            {index + 1}
                                        </span>

                                        <strong>{bloque.titulo}</strong>
                                    </div>

                                    <p>{bloque.contenido}</p>

                                    <div className="plantillas-clausulas__block-actions">
                                        <button type="button" disabled={index === 0} onClick={() => moverBloque(bloque.id, -1)} >
                                            ↑ Subir
                                        </button>

                                        <button type="button" disabled={index === plantillaActual.bloques.length - 1} onClick={() => moverBloque(bloque.id, 1)} >
                                            ↓ Bajar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setBloqueEditando(bloque.id);
                                                const destinoId = window.prompt("Nombre de la plantilla de destino:", "");

                                                if (destinoId === null) return;
                                                const destino = plantillas.find((item) => item.nombre.toLowerCase() === destinoId.trim().toLowerCase());

                                                if (!destino) {
                                                    setError("No se encontró una plantilla con ese nombre.");
                                                    return;
                                                }

                                                if (destino.id === plantillaActual.id) {
                                                    setError("Selecciona otra plantilla.");
                                                    return;
                                                }

                                                const siguientes = plantillas.map((item) =>
                                                    item.id === destino.id ? {
                                                        ...item, bloques: [...item.bloques,
                                                        {
                                                            ...bloque,
                                                            id: nuevoId("bloque"),
                                                            orden: item.bloques.length,
                                                        },],
                                                    } : item
                                                );

                                                cambiarPlantillas(siguientes);
                                                guardarPlantillas(siguientes);
                                            }}
                                        >
                                            Copiar a otra
                                        </button>

                                        <button type="button" onClick={() => abrirEditarBloque(bloque)} >
                                            Editar
                                        </button>

                                        <button type="button" className="is-danger" onClick={() => eliminarBloque(bloque.id)} >
                                            Eliminar
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="plantillas-clausulas__empty">
                            Esta plantilla todavía no tiene bloques.
                        </div>
                    )}

                    <button type="button" className="plantillas-clausulas__add" onClick={abrirNuevoBloque}  >
                        + Agregar bloque
                    </button>
                </>
            ) : (
                <div className="plantillas-clausulas__empty">
                    {plantillas.length ? "Selecciona una plantilla para administrar sus bloques." : "Todavía no tienes plantillas. Crea la primera para comenzar."}
                </div>
            )}

            {error && (
                <div className="plantillas-clausulas__alert plantillas-clausulas__alert--error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="plantillas-clausulas__alert plantillas-clausulas__alert--success">
                    {mensaje}
                </div>
            )}

            {guardando && (
                <p className="plantillas-clausulas__muted">Guardando cambios...</p>
            )}

            {modalBloque && (
                <div className="plantillas-clausulas__modal-overlay">
                    <div className="plantillas-clausulas__modal">
                        <h4>
                            {bloqueEditando ? "Editar bloque" : "Nuevo bloque"}
                        </h4>

                        <label>Título / Nombre</label>
                        <input
                            type="text"
                            maxLength={150}
                            value={formBloque.titulo}
                            onChange={(e) => setFormBloque((actual) => ({ ...actual, titulo: e.target.value, }))}
                            placeholder="Ej. Condiciones de pago"
                        />

                        <label>Contenido</label>
                        <textarea
                            rows={7}
                            maxLength={5000}
                            value={formBloque.contenido}
                            onChange={(e) => setFormBloque((actual) => ({ ...actual, contenido: e.target.value, }))}
                            placeholder="Escribe las condiciones..."
                        />

                        <div className="plantillas-clausulas__modal-actions">
                            <button type="button" onClick={() => setModalBloque(false)} >
                                Cancelar
                            </button>

                            <button type="button" onClick={guardarBloque} >
                                Guardar bloque
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}