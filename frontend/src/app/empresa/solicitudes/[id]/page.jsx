"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getEmpresaToken } from "@/utils/auth";
import { construirTextoContacto, ESTADOS, ESTADOS_LABELS, } from "@/utils/solicitudes/detalleSolicitud";
import { buildLeadWhatsappVariables, openWhatsappTemplate, } from "@/utils/whatsapp";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Loading from "@/components/ui/Loading";
import ErrorState from "@/components/ui/ErrorState";
import Button_cta from "@/components/common/Button_cta";
import LiveViewToast from "@/components/common/LiveViewToast";
import ComprarLeadModal from "@/components/modals/ComprarLeadModal";
import EmpresaNotesModal from "@/components/modals/EmpresaNotesModal";
import WhatsappMensajeSelectorModal from "@/components/modals/WhatsappMensajeSelectorModal";
import GenerarReciboModal from "@/components/modals/recibos/GenerarReciboModal";
import GenerarCotizacionModal from "@/components/modals/cotizaciones/GenerarCotizacionModal";
import DetalleSolicitudHeader from "@/components/solicitudes/DetalleSolicitudHeader";
import ResumenSolicitud from "@/components/solicitudes/ResumenSolicitud";
import DetallesRuta from "@/components/solicitudes/DetallesRuta";
import InventarioSolicitud from "@/components/solicitudes/InventarioSolicitud";
import NotaFechaMudanza from "@/components/solicitudes/NotaFechaMudanza";
import DatosContactoSolicitud from "@/components/solicitudes/DatosContactoSolicitud";

import "@/styles/pages/solicitudes/_detalleSolicitud.scss";

export default function DetalleSolicitudPage() {
    const params = useParams();
    const id = params?.id;
    const [empresa, setEmpresa] = useState(null);
    const [solicitud, setSolicitud] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [haComprado, setHaComprado] = useState(false);
    const [fueExclusivo, setFueExclusivo] = useState(false);
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [showWhatsappSelector, setShowWhatsappSelector] = useState(false);
    const [showReciboModal, setShowReciboModal] = useState(false);
    const [showCotizacionModal, setShowCotizacionModal] = useState(false);
    const [actualizandoEstado, setActualizandoEstado] = useState(false);
    const [contactoCopiado, setContactoCopiado] = useState(false);
    const [mostrarErrorPreview, setMostrarErrorPreview] = useState(false);
    const [intentoCarga, setIntentoCarga] = useState(0);
    const router = useRouter();

    useEffect(() => {
        if (!id || mostrarErrorPreview) return;
        let cancelado = false;

        const cargarDatos = async () => {
            setCargando(true);
            setErrorCarga("");
            const token = getEmpresaToken();

            const headers = {
                Accept: "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            };

            try {
                const [solicitudResponse, empresaResponse] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/solicitudes-mudanza/${id}`, { headers }),
                    token ? fetch(`${process.env.NEXT_PUBLIC_API_URL}/empresa/me`, { headers }) : Promise.resolve(null),
                ]);

                if (!solicitudResponse.ok) {
                    throw new Error("No fue posible cargar la solicitud.");
                }

                const data = await solicitudResponse.json();

                if (!data?.data) {
                    throw new Error("La solicitud no está disponible.");
                }

                if (!cancelado) {
                    setSolicitud(data.data);
                    setHaComprado(Boolean(data.ha_comprado));
                    setFueExclusivo(Boolean(data.fue_exclusivo));
                }

                if (empresaResponse?.ok) {
                    const empresaData = await empresaResponse.json();

                    if (!cancelado) {
                        setEmpresa(empresaData);
                    }
                }
            } catch (error) {
                console.error("Error al cargar detalle de solicitud:", error);

                if (!cancelado) {
                    setErrorCarga(error.message || "Ocurrió un error al cargar la solicitud.");
                }
            } finally {
                if (!cancelado) {
                    setCargando(false);
                }
            }
        };

        cargarDatos();

        return () => {
            cancelado = true;
        };
    }, [id, intentoCarga, mostrarErrorPreview]);

    const contactarCliente = useCallback(() => {
        if (!haComprado) {
            setShowModal(true);
            return;
        }

        if (!solicitud?.telefono) {
            alert("Este contacto no tiene teléfono disponible.");
            return;
        }

        setShowWhatsappSelector(true);
    }, [haComprado, solicitud]);

    const cambiarEstado = useCallback(
        async (nuevoEstado) => {
            if (!haComprado || !solicitud?.id || actualizandoEstado) {
                return;
            }

            if (!ESTADOS.includes(nuevoEstado)) return;

            const token = getEmpresaToken();

            if (!token) {
                alert("Tu sesión ha expirado. Inicia sesión nuevamente.");
                return;
            }

            const estadoAnterior = solicitud.estado_operacion || solicitud.estado || "activo";
            if (nuevoEstado === estadoAnterior) return;
            setActualizandoEstado(true);
            setSolicitud((actual) => ({ ...actual, estado_operacion: nuevoEstado, estado: nuevoEstado, }));

            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/solicitudes-mudanza/leads/${solicitud.id}/estado`,
                    {
                        method: "PATCH",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: "application/json",
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ estado: nuevoEstado, }),
                    }
                );

                if (!response.ok) {
                    const errorData = await response.json().catch(() => null);
                    throw new Error(errorData?.message || "No fue posible actualizar el estado.");
                }
            } catch (error) {
                console.error("Error al actualizar estado del lead:", error);
                setSolicitud((actual) => ({ ...actual, estado_operacion: estadoAnterior, estado: estadoAnterior, }));
                alert(error.message || "Error al actualizar el estado.");
            } finally {
                setActualizandoEstado(false);
            }
        },
        [haComprado, solicitud, actualizandoEstado]
    );

    const copiarContacto = useCallback(async () => {
        if (!haComprado || !solicitud) return;
        const estadoActual = solicitud.estado_operacion || solicitud.estado || "activo";
        const texto = construirTextoContacto({ solicitud, estadoActual, fueExclusivo, });

        try {
            await navigator.clipboard.writeText(texto);
            setContactoCopiado(true);
            window.setTimeout(() => { setContactoCopiado(false); }, 2000);
        } catch (error) {
            console.error("Error al copiar los datos de la solicitud:", error);
            alert("No fue posible copiar la información. Verifica los permisos del navegador.");
        }
    }, [haComprado, solicitud, fueExclusivo]);

    const reintentarCarga = useCallback(() => {
        setErrorCarga("");
        setCargando(true);
        setMostrarErrorPreview(false);
        setIntentoCarga((actual) => actual + 1);
    }, []);

    if (mostrarErrorPreview) {
        return (
            <>
                <Header />

                <main>
                    <ErrorState
                        title="No pudimos encontrar esta solicitud"
                        message="Parece que hubo un problema al consultar la información. Puedes intentarlo nuevamente o regresar al panel de tu empresa."
                        retryLabel="Volver a intentar"
                        backLabel="Regresar al dashboard"
                        onRetry={reintentarCarga}
                        onBack={() => router.push("/empresa/dashboard")}
                    />
                </main>

                <Footer />
            </>
        );
    }

    if (cargando) {
        return (
            <>
                <Header />
                <Loading show={true} message="Preparando tu solicitud..." />
                <Footer />
            </>
        );
    }

    if (errorCarga || !solicitud) {
        return (
            <>
                <Header />

                <main>
                    <ErrorState
                        title="No se pudo mostrar la solicitud"
                        message={errorCarga || "La solicitud no está disponible o ya no existe."}
                        retryLabel="Intentar nuevamente"
                        backLabel="Regresar al dashboard"
                        onRetry={reintentarCarga}
                        onBack={() => router.push("/empresa/dashboard")}
                    />
                </main>

                <Footer />
            </>
        );
    }

    const estadoActual = solicitud.estado_operacion || solicitud.estado || "activo";

    const variablesWhatsapp = buildLeadWhatsappVariables({
        telefono: solicitud.telefono,
        empresaNombre: empresa?.empresa || "Mi empresa",
        empresaId: empresa?.id,
        nombreCliente: solicitud.nombre,
        emailCliente: solicitud.email,
        origen: solicitud.origen,
        destino: solicitud.destino,
        tipoVivienda: solicitud.tipo_vivienda,
        viviendaDestino: solicitud.vivienda_destino,
        origenPisos: solicitud.origen_pisos,
        origenElevador: solicitud.origen_elevador,
        origenAcarreo: solicitud.origen_acarreo,
        destinoPisos: solicitud.destino_pisos,
        destinoElevador: solicitud.destino_elevador,
        destinoAcarreo: solicitud.destino_acarreo,
        inventario: solicitud.inventario,
        fechaRecoleccion: solicitud.fecha_recoleccion,
        tipoServicio: solicitud.tipo_servicio,
        tipoMudanza: solicitud.tipo_mudanza,
    });

    return (
        <>
            <Header />

            <main className="detalle-solicitud">
                <DetalleSolicitudHeader />

                <div className="detalle-solicitud__content">
                    <ResumenSolicitud
                        solicitud={solicitud}
                        haComprado={haComprado}
                        fueExclusivo={fueExclusivo}
                        estadoActual={estadoActual}
                        actualizandoEstado={actualizandoEstado}
                        onCambiarEstado={cambiarEstado}
                        onContactar={contactarCliente}
                        onCotizar={() => setShowCotizacionModal(true)}
                        onNotas={() => setShowNotesModal(true)}
                        onRecibo={() => setShowReciboModal(true)}
                        onComprar={() => setShowModal(true)}
                        onCopiarContacto={copiarContacto}
                        contactoCopiado={contactoCopiado}
                        
                        correoUsuario={empresa?.email}
                    />

                    <DetallesRuta solicitud={solicitud} />
                    <InventarioSolicitud inventario={solicitud.inventario} />
                    <NotaFechaMudanza solicitud={solicitud} />

                    {haComprado && (
                        <DatosContactoSolicitud solicitud={solicitud} />
                    )}
                </div>
            </main>

            <LiveViewToast tipo="contacto" registroId={solicitud.id} />

            <Footer />

            {!haComprado && showModal && (
                <ComprarLeadModal solicitudId={id} onClose={() => setShowModal(false)} onSuccess={() => window.location.reload()} />
            )}

            {haComprado && (
                <EmpresaNotesModal open={showNotesModal} leadId={solicitud.id} onClose={() => setShowNotesModal(false)} />
            )}

            <WhatsappMensajeSelectorModal
                open={haComprado && showWhatsappSelector}
                onClose={() => setShowWhatsappSelector(false)}
                tipoContacto="empresa_cliente"
                telefono={solicitud.telefono}
                variables={variablesWhatsapp}
                onContactar={({ telefono, mensaje, conMensaje }) => {
                    setShowWhatsappSelector(false);
                    openWhatsappTemplate({ telefono, mensaje, conMensaje, });
                }}
            />

            {haComprado && showReciboModal && (
                <GenerarReciboModal solicitudId={solicitud.id} onClose={() => setShowReciboModal(false)} onSuccess={(recibo) => { console.log("Recibo generado:", recibo?.folio); }} />
            )}

            {haComprado && showCotizacionModal && (
                <GenerarCotizacionModal solicitudId={solicitud.id} onClose={() => setShowCotizacionModal(false)} onSuccess={() => { console.log("Cotización generada correctamente."); }} />
            )}
        </>
    );
}