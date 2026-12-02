"use client";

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

export default function PasoNotas({ form, cambiar }) {
    return (
        <section className="cotizacion-modal__section">
            <div className="cotizacion-modal__section-heading">
                <span>03</span>
                <div>
                    <h3>Notas de esta cotización</h3>
                    <p> Agrega información particular para este cliente. No se guarda en tu perfil ni en el contacto. </p>
                </div>
            </div>

            <Campo label="Título del bloque" opcional>
                <input value={form.nota_titulo} onChange={(e) => cambiar("nota_titulo", e.target.value)} placeholder="Ej. Vigencia de la cotización" />
            </Campo>

            <Campo label="Texto" opcional>
                <textarea rows={6} value={form.nota_texto} onChange={(e) => cambiar("nota_texto", e.target.value)} placeholder="Ej. Precio vigente por 15 días." />
            </Campo>

            <div className="cotizacion-modal__info">
                <strong>Información adicional</strong>
                <p>
                    Estos datos aparecerán únicamente en el PDF que estás preparando.
                    No modificarán la información general de tu empresa.
                </p>
            </div>
        </section>
    );
}