"use client";

function Campo({ label, children, descripcion }) {
    return (
        <div className="cotizacion-modal__field">
            <label>{label}</label>

            {descripcion && (
                <p className="cotizacion-modal__field-description">
                    {descripcion}
                </p>
            )}

            {children}
        </div>
    );
}

export default function PasoClausulas({ form, cambiar }) {
    return (
        <section className="cotizacion-modal__section">
            <div className="cotizacion-modal__section-heading">
                <span>04</span>

                <div>
                    <h3>Políticas y condiciones</h3>
                    <p> Personaliza los textos y revisa las condiciones que recibirá tu cliente en la cotización. </p>
                </div>
            </div>

            <div className="cotizacion-modal__info">
                <strong>Revisión final del documento</strong>
                <p>
                    Los textos se cargan inicialmente con la configuración
                    de tu empresa, pero puedes modificarlos libremente para esta cotización.
                    Los cambios no actualizarán tu configuración general.
                </p>
            </div>

            <Campo label="Política de seguro" descripcion="Explica las condiciones de cobertura y protección." >
                <textarea
                    rows={5}
                    value={form.politica_seguro}
                    onChange={(e) => cambiar("politica_seguro", e.target.value)}
                    placeholder="Escribe la política de seguro..."
                />
            </Campo>

            <Campo label="Qué incluye y excluye el servicio" descripcion="Detalla los conceptos contemplados y aquellos que no forman parte del servicio."  >
                <textarea
                    rows={5}
                    value={form.incluye_servicio}
                    onChange={(e) => cambiar("incluye_servicio", e.target.value)}
                    placeholder="Describe qué incluye y excluye el servicio..."
                />
            </Campo>

            <Campo label="Condiciones de pago y cancelación" descripcion="Establece anticipos, fechas de pago y condiciones de cancelación." >
                <textarea
                    rows={5}
                    value={form.condiciones_pago_cancelacion}
                    onChange={(e) => cambiar("condiciones_pago_cancelacion", e.target.value)}
                    placeholder="Escribe las condiciones de pago y cancelación..."
                />
            </Campo>
        </section>
    );
}