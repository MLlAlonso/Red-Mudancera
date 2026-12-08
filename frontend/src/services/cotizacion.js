import { getEmpresaToken } from "@/utils/auth";

const API = process.env.NEXT_PUBLIC_API_URL;
const BASE = "/solicitudes-mudanza/empresa/solicitudes";

async function request(url, options = {}) {
    const token = getEmpresaToken();

    if (!token) {
        throw new Error("Tu sesión ha expirado.");
    }

    const { responseType, ...fetchOptions } = options;

    const response = await fetch(`${API}${url}`, {
        ...fetchOptions,
        headers: {
            Accept: "application/json",
            ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
            "X-Requested-With": "XMLHttpRequest",
            Authorization: `Bearer ${token}`,
            ...fetchOptions.headers,
        },
    });

    if (!response.ok) {
        const data = await response.json().catch(() => null);

        if (response.status === 401) {
            throw new Error("Tu sesión ha expirado o no tienes autorización para generar esta cotización.");
        }

        if (response.status === 422 && data?.errors) {
            const error = new Error( data.message || "Revisa los campos del formulario." );
            error.errors = data.errors;
            throw error;
        }

        throw new Error( data?.message || `No fue posible procesar la solicitud (${response.status}).` );
    }

    return response;
}

export async function obtenerDatosCotizacion(solicitudId) {
    const response = await request(  `${BASE}/${solicitudId}/cotizacion/datos` );
    return response.json();
}

export async function generarCotizacion(solicitudId, data) {
    const response = await request(
        `${BASE}/${solicitudId}/cotizacion`,
        {
            method: "POST",
            body: JSON.stringify(data),
            responseType: "blob",
        }
    );

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") || "";
    const nombreMatch = disposition.match(/filename="?([^"]+)"?/i);
    const nombreArchivo = nombreMatch?.[1] || "cotizacion.pdf";
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}