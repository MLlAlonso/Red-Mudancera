export const ESTADOS = [ "activo", "en_proceso", "asignado", "finalizado", "sin_respuesta", "perdido",];

export const ESTADOS_LABELS = {
    activo: "Pendiente",
    en_proceso: "En proceso",
    asignado: "Cotizado",
    finalizado: "Vendido",
    sin_respuesta: "Sin respuesta",
    perdido: "Perdido",
};

export function formatFecha(value) {
    const map = {
        "1-7": "1 a 7 días",
        "8-15": "8 a 15 días",
        "+15": "Más de 15 días",
        "30+": "Más de 30 días",
        lo_antes_posible: "Lo antes posible",
    };

    return map[value] || value || "No especificada";
}

function sumarDias(fecha, dias) {
    const resultado = new Date(fecha);
    resultado.setDate(resultado.getDate() + dias);
    return resultado;
}

function formatearFechaCorta(fecha) {
    return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", }).format(fecha);
}

export function calcularNotaFecha(solicitud) {
    const fechaCreacion = solicitud?.created_at;
    const fechaEstimada = solicitud?.fecha_recoleccion;

    if (!fechaCreacion || !fechaEstimada) {
        return "No se especificó una fecha estimada para la mudanza.";
    }

    if (fechaEstimada === "lo_antes_posible") {
        return "Prefiere realizar la mudanza lo antes posible.";
    }

    const referencia = new Date(fechaCreacion);

    if (Number.isNaN(referencia.getTime())) {
        return "No se pudo determinar el rango de fechas de la mudanza.";
    }

    referencia.setHours(12, 0, 0, 0);

    if (fechaEstimada === "30+") {
        const fechaLimite = sumarDias(referencia, 30);
        return `Prefiere la mudanza después del ${formatearFechaCorta(fechaLimite)}.`;
    }

    const rangos = { "1-7": [1, 8], "8-15": [8, 15], "+15": [16, 30], };
    const rango = rangos[fechaEstimada];

    if (!rango) {
        return "No se pudo determinar el rango de fechas de la mudanza.";
    }

    const inicio = sumarDias(referencia, rango[0]);
    const fin = sumarDias(referencia, rango[1]);
    const mismoMes = inicio.getMonth() === fin.getMonth() && inicio.getFullYear() === fin.getFullYear();
    const mismoAnio = inicio.getFullYear() === fin.getFullYear();
    const fechaInicio = formatearFechaCorta(inicio);
    const fechaFin = formatearFechaCorta(fin);

    if (mismoMes) {
        return `Prefiere mudanza entre el ${inicio.getDate()} y el ${fechaFin}.`;
    }

    if (mismoAnio) {
        return `Prefiere mudanza entre el ${fechaInicio} y el ${fechaFin}.`;
    }

    return `Prefiere mudanza entre el ${fechaInicio} de ${inicio.getFullYear()} y el ${fechaFin} de ${fin.getFullYear()}.`;
}

export function formatTipoServicio(value) {
    const normalized = String(value || "").toLowerCase();
    if (normalized === "local") return "Local";

    if (normalized === "foranea" || normalized === "foránea") {
        return "Foránea";
    }

    return value || "No especificado";
}

export function formatModalidad(value) {
    const normalized = String(value || "").toLowerCase();

    const map = {
        compartida: "Compartida",
        exclusiva: "Exclusiva",
        asesoria: "Asesoría",
        asesoría: "Asesoría",
    };

    return map[normalized] || value || "No especificada";
}

export function formatElevador(value) {
    const normalized = String(value || "").trim().toLowerCase();

    const map = {
        si: "Sí",
        no: "No",
        si_y_se_puede_usar: "Sí, se puede usar",
        si_pero_no_se_puede_usar: "Sí, pero no se puede usar",
        no_hay: "No hay elevador",
    };

    return map[normalized] || value || "—";
}

function valorContacto(dato) {
    return dato !== null && dato !== undefined && dato !== "" ? String(dato).trim() : "—";
}

function obtenerTextoInventario(inventario) {
    if (!inventario) return "Sin detalle";

    if (typeof document === "undefined") {
        return inventario;
    }

    const contenedor = document.createElement("div");
    contenedor.innerHTML = inventario;
    return contenedor.innerText.trim() || "Sin detalle";
}

export function construirTextoContacto({ solicitud, estadoActual, fueExclusivo,}) {
    const inventarioTexto = obtenerTextoInventario(solicitud.inventario);

    return [
        "Información completa de la solicitud de mudanza",
        "",
        "===================================",
        "RESUMEN DE LA SOLICITUD",
        "===================================",
        "Tipo: Contacto",
        `Exclusividad: ${fueExclusivo ? "Exclusivo" : "No exclusivo"}`,
        `Estado: ${ESTADOS_LABELS[estadoActual] || estadoActual || "—"}`,
        `Origen: ${valorContacto(solicitud.origen)}`,
        `Destino: ${valorContacto(solicitud.destino)}`,
        `Tipo de servicio: ${valorContacto(formatTipoServicio(solicitud.tipo_servicio))}`,
        `Modalidad: ${valorContacto(formatModalidad(solicitud.tipo_mudanza))}`,
        `Distancia: ${solicitud.distancia_km !== null && solicitud.distancia_km !== undefined &&
            solicitud.distancia_km !== "" ? `${solicitud.distancia_km} km` : "Distancia no disponible"
        }`,
        `Fecha de recolección: ${valorContacto(formatFecha(solicitud.fecha_recoleccion))}`,
        "",
        "===================================",
        "DETALLES DEL ORIGEN",
        "===================================",
        `Tipo de vivienda: ${valorContacto(solicitud.tipo_vivienda)}`,
        `Pisos: ${valorContacto(solicitud.origen_pisos)}`,
        `Elevador: ${valorContacto(formatElevador(solicitud.origen_elevador))}`,
        `Acarreo: ${valorContacto(solicitud.origen_acarreo)}`,
        "",
        "===================================",
        "DETALLES DEL DESTINO",
        "===================================",
        `Tipo de vivienda: ${valorContacto(solicitud.vivienda_destino)}`,
        `Pisos: ${valorContacto(solicitud.destino_pisos)}`,
        `Elevador: ${valorContacto(formatElevador(solicitud.destino_elevador))}`,
        `Acarreo: ${valorContacto(solicitud.destino_acarreo)}`,
        "",
        "===================================",
        "INVENTARIO",
        "===================================",
        inventarioTexto,
        "",
        "===================================",
        "NOTA SOBRE LA FECHA DE MUDANZA",
        "===================================",
        calcularNotaFecha(solicitud),
        "",
        "===================================",
        "DATOS DE CONTACTO",
        "===================================",
        `Nombre: ${valorContacto(solicitud.nombre)}`,
        `Teléfono: ${valorContacto(solicitud.telefono)}`,
        `Correo electrónico: ${valorContacto(solicitud.email)}`,
    ].join("\n");
}