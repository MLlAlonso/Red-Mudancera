"use client";

import { useState } from "react";

function Campo({ label, children, opcional = false }) {
    return (
        <div className="cotizacion-modal__field">
            <label>
                {label}
                {opcional && (
                    <span className="cotizacion-modal__optional">
                        Opcional
                    </span>
                )}
            </label>
            {children}
        </div>
    );
}

export default function PasoDatosCliente({ form, cambiar }) {
    const [mostrarDatosCliente, setMostrarDatosCliente] = useState(false);

    return (
        <section className="cotizacion-modal__section">
            <div className="cotizacion-modal__section-heading">
                <span>01</span>
                <div>
                    <h3>Datos del cliente</h3>
                    <p>Información del contacto y características del servicio.</p>
                </div>
            </div>

            <div className="cotizacion-modal__client-collapse">
                <button
                    type="button"
                    className={`cotizacion-modal__client-collapse-trigger ${mostrarDatosCliente ? "is-open" : ""}`}
                    onClick={() => setMostrarDatosCliente((actual) => !actual)}
                    aria-expanded={mostrarDatosCliente}
                >
                    <div className="cotizacion-modal__client-collapse-resume">
                        <strong>Datos de contacto del cliente</strong>
                        <span>
                            {form.nombre_cliente || "Sin nombre"}
                            {form.telefono ? ` · ${form.telefono}` : ""}
                            {form.correo ? ` · ${form.correo}` : ""}
                        </span>
                    </div>

                    <span className={`cotizacion-modal__client-collapse-icon ${mostrarDatosCliente ? "is-open" : ""}`}>
                        ↓
                    </span>
                </button>

                {mostrarDatosCliente && (
                    <div className="cotizacion-modal__grid cotizacion-modal__client-collapse-content">
                        <Campo label="Nombre del cliente">
                            <input value={form.nombre_cliente} onChange={(e) => cambiar("nombre_cliente", e.target.value)} required />
                        </Campo>

                        <Campo label="Teléfono">
                            <input value={form.telefono} onChange={(e) => cambiar("telefono", e.target.value)} required />
                        </Campo>

                        <Campo label="Correo" opcional>
                            <input type="email" value={form.correo} onChange={(e) => cambiar("correo", e.target.value)} />
                        </Campo>
                    </div>
                )}
            </div>

            <div className="cotizacion-modal__subheading">
                Detalles del origen
            </div>

            <div className="cotizacion-modal__grid cotizacion-modal__grid--three">
                <Campo label="Origen">
                    <input value={form.origen} onChange={(e) => cambiar("origen", e.target.value)} required />
                </Campo>

                <Campo label="Tipo de vivienda" opcional>
                    <input value={form.tipo_vivienda_origen} onChange={(e) => cambiar("tipo_vivienda_origen", e.target.value)} />
                </Campo>

                <Campo label="Pisos" opcional>
                    <input value={form.pisos_origen} onChange={(e) => cambiar("pisos_origen", e.target.value)} />
                </Campo>

                <Campo label="Elevador" opcional>
                    <input value={form.elevador_origen} onChange={(e) => cambiar("elevador_origen", e.target.value)} />
                </Campo>

                <Campo label="Acarreo" opcional>
                    <input value={form.acarreo_origen} onChange={(e) => cambiar("acarreo_origen", e.target.value)} />
                </Campo>
            </div>

            <div className="cotizacion-modal__subheading">
                Detalles del destino
            </div>

            <div className="cotizacion-modal__grid cotizacion-modal__grid--three">
                <Campo label="Destino">
                    <input value={form.destino} onChange={(e) => cambiar("destino", e.target.value)} required />
                </Campo>

                <Campo label="Tipo de vivienda" opcional>
                    <input value={form.tipo_vivienda_destino} onChange={(e) => cambiar("tipo_vivienda_destino", e.target.value)} />
                </Campo>

                <Campo label="Pisos" opcional>
                    <input value={form.pisos_destino} onChange={(e) => cambiar("pisos_destino", e.target.value)} />
                </Campo>

                <Campo label="Elevador" opcional>
                    <input value={form.elevador_destino} onChange={(e) => cambiar("elevador_destino", e.target.value)} />
                </Campo>

                <Campo label="Acarreo" opcional>
                    <input value={form.acarreo_destino} onChange={(e) => cambiar("acarreo_destino", e.target.value)} />
                </Campo>
            </div>

            <div className="cotizacion-modal__grid">

            </div>

            <Campo label="Tipo de mudanza">
                <div className="cotizacion-modal__segmented">
                    <button type="button" className={form.tipo_mudanza === "compartida" ? "is-active" : ""} onClick={() => cambiar("tipo_mudanza", "compartida")} >
                        Compartida
                    </button>

                    <button type="button" className={form.tipo_mudanza === "exclusiva" ? "is-active" : ""} onClick={() => cambiar("tipo_mudanza", "exclusiva")} >
                        Exclusiva
                    </button>
                </div>
            </Campo>

            <Campo label="Inventario" opcional>
                <textarea rows={6} value={form.inventario} onChange={(e) => cambiar("inventario", e.target.value)}
                    placeholder="Describe los muebles, cajas y artículos que se van a trasladar..." />
            </Campo>

            <div className="cotizacion-modal__inventory-update">
                <label className="cotizacion-modal__checkbox">
                    <input
                        type="checkbox"
                        checked={form.inventario_actualizacion === "actualizar"}
                        onChange={(e) => cambiar("inventario_actualizacion", e.target.checked ? "actualizar" : "mantener")
                        }
                    />

                    <span className="cotizacion-modal__checkbox-custom">
                        <span />
                    </span>

                    <span className="cotizacion-modal__checkbox-content">
                        <strong>Actualizar inventario del contacto</strong>
                        <small>
                            Al activarlo, el inventario de esta cotización reemplazará al actual y se guardará para futuras consultas y cotizaciones.
                        </small>
                    </span>
                </label>
            </div>
        </section>
    );
}