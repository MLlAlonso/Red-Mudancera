"use client";

import Icon from "./Icon";
import ServiceStatusDropdown from "@/components/common/ServiceStatusDropdown";
import Button_cta from "@/components/common/Button_cta";
import { ESTADOS, ESTADOS_LABELS, formatFecha, formatModalidad, formatTipoServicio, } from "@/utils/solicitudes/detalleSolicitud";

export default function ResumenSolicitud({
    solicitud,
    haComprado,
    fueExclusivo,
    estadoActual,
    actualizandoEstado,
    onCambiarEstado,
    onContactar,
    onCotizar,
    onNotas,
    onRecibo,
    onComprar,
    onCopiarContacto,
    contactoCopiado,

    correoUsuario
}) {

    const ejecutarAccion = (callback) => (event) => {
        event.currentTarget.closest("details")?.removeAttribute("open");
        callback?.();
    };

    return (
        <section className="detalle-solicitud__card detalle-solicitud__summary">
            <div className="detalle-solicitud__top-row">
                <div className="detalle-solicitud__badges">
                    <span className="detalle-solicitud__badge detalle-solicitud__badge--contacto">
                        <span className="detalle-solicitud__badge-dot" />
                        Contacto
                    </span>

                    {haComprado && fueExclusivo && (
                        <span className="detalle-solicitud__badge detalle-solicitud__badge--exclusivo">
                            Exclusivo
                        </span>
                    )}
                </div>

                {haComprado && (
                    <div className="detalle-solicitud__status-actions">
                        <ServiceStatusDropdown estado={estadoActual} options={ESTADOS} labels={ESTADOS_LABELS} onSelect={onCambiarEstado} disabled={actualizandoEstado} />

                        <button
                            type="button"
                            className={`detalle-solicitud__copy-contact ${contactoCopiado ? "detalle-solicitud__copy-contact--copied" : ""}`}
                            onClick={onCopiarContacto}
                            aria-label="Copiar contacto"
                            title="Copiar contacto"
                        >
                            <img src="/icons/copy.png" alt="" width={20} height={20} aria-hidden="true" />

                            <span className="detalle-solicitud__copy-tooltip">
                                {contactoCopiado ? "¡Copiado!" : "Copiar contacto"}
                            </span>
                        </button>
                    </div>
                )}
            </div>

            <div className="detalle-solicitud__route">
                <h2 className="detalle-solicitud__route-title">
                    <span>{solicitud.origen || "Origen no especificado"}</span>

                    <span className="detalle-solicitud__route-arrow" aria-hidden="true" >
                        →
                    </span>

                    <span>{solicitud.destino || "Destino no especificado"}</span>
                </h2>
            </div>

            <div className="detalle-solicitud__quick-info">
                <div className="detalle-solicitud__info-badge">
                    <Icon name="truck" />
                    <span>{formatTipoServicio(solicitud.tipo_servicio)}</span>
                </div>

                <div className="detalle-solicitud__info-badge">
                    <Icon name="home" />
                    <span>{formatModalidad(solicitud.tipo_mudanza)}</span>
                </div>

                <div className="detalle-solicitud__info-badge">
                    <Icon name="map" />
                    <span>
                        {solicitud.distancia_km !== null && solicitud.distancia_km !== undefined &&
                            solicitud.distancia_km !== "" ? `${solicitud.distancia_km} km` : "Distancia no disponible"}
                    </span>
                </div>

                <div className="detalle-solicitud__info-badge">
                    <Icon name="calendar" />
                    <span>{formatFecha(solicitud.fecha_recoleccion)}</span>
                </div>
            </div>

            <div className="detalle-solicitud__actions">
                {haComprado ? (
                    <>
                        <button type="button" className="detalle-solicitud__action detalle-solicitud__action--contact" onClick={onContactar} >
                            <Icon name="whatsapp" />
                            <span>Contactar</span>
                        </button>

                        <details className="detalle-solicitud__actions-menu">
                            <summary className="detalle-solicitud__action detalle-solicitud__action--trigger">
                                <span>Acciones</span>
                                <span className="detalle-solicitud__action-chevron" aria-hidden="true" />
                            </summary>

                            <div className="detalle-solicitud__actions-dropdown">
                                {["intermudanza@gmail.com", "mikkel_03@outlook.com", "Empresa01@pruebas.com"].includes(correoUsuario) && (
                                    <button type="button" className="detalle-solicitud__actions-option" onClick={ejecutarAccion(onCotizar)} >
                                        <Icon name="quote" />
                                        <span>Cotizar</span>
                                    </button>
                                )}

                                <button type="button" className="detalle-solicitud__actions-option" onClick={ejecutarAccion(onNotas)} >
                                    <Icon name="notes" />
                                    <span>Notas</span>
                                </button>

                                <button type="button" className="detalle-solicitud__actions-option" onClick={ejecutarAccion(onRecibo)} >
                                    <Icon name="receipt" />
                                    <span>Generar recibo</span>
                                </button>
                            </div>
                        </details>
                    </>
                ) : (
                    <Button_cta value="Comprar contacto" onClick={onComprar} />
                )}
            </div>
        </section>
    );
}