
"use client";

import "@/styles/components/Configuracion/_selectorColoresModal.scss";

const PALETA_COLORES = [
    { hex: "#1E3A8A", nombre: "Azul profundo" },
    { hex: "#334155", nombre: "Gris pizarra" },
    { hex: "#065F46", nombre: "Verde bosque" },
    { hex: "#18181B", nombre: "Negro carbón" },
    { hex: "#C2410C", nombre: "Naranja quemado" },
    { hex: "#881337", nombre: "Vino" },
    { hex: "#4C1D95", nombre: "Violeta" },
    { hex: "#115E59", nombre: "Verde petróleo" },
    { hex: "#451A03", nombre: "Marrón oscuro" },
    { hex: "#1D4ED8", nombre: "Azul intenso" },
];

export default function SelectorColoresModal({ abierto, destino, colores, onSeleccionar, onCerrar, }) {
    if (!abierto) return null;
    const esPrincipal = destino === "primary";
    const tituloDestino = esPrincipal ? "color principal" : "color de acento";

    return (
        <div
            className="selector-colores-modal__overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onCerrar();
                }
            }}
        >
            <div className="selector-colores-modal" role="dialog" aria-modal="true" aria-labelledby="selector-colores-modal-title" >
                <div className="selector-colores-modal__header">
                    <div>
                        <h3 id="selector-colores-modal-title">
                            Selecciona tu {tituloDestino}
                        </h3>

                        <p> Elige uno de los colores disponibles para tu identidad visual. </p>
                    </div>

                    <button type="button" className="selector-colores-modal__close" onClick={onCerrar} aria-label="Cerrar selector de colores" >
                        ×
                    </button>
                </div>

                <div className="selector-colores-modal__palette">
                    {PALETA_COLORES.map((color) => {
                        const seleccionado = colores[destino] === color.hex;

                        return (
                            <button
                                type="button"
                                key={color.hex}
                                className={`selector-colores-modal__option ${seleccionado ? "is-selected" : ""}`}
                                onClick={() => onSeleccionar(destino, color.hex)}
                                aria-pressed={seleccionado}
                            >
                                <span className="selector-colores-modal__swatch" style={{ backgroundColor: color.hex, }}  >
                                    {seleccionado && (
                                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"  >
                                            <path d="m5 12 4 4L19 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>

                                <span className="selector-colores-modal__info">
                                    <strong>{color.nombre}</strong>
                                    <small>{color.hex}</small>
                                </span>

                                {seleccionado && (
                                    <span className="selector-colores-modal__check">
                                        Seleccionado
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="selector-colores-modal__footer">
                    <span> Puedes utilizar el mismo color en ambos campos. </span>

                    <button type="button" onClick={onCerrar}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}