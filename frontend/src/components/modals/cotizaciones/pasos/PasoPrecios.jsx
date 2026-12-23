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

export default function PasoPrecios({ form, cambiar, calculos, moneda, }) {
    const agregarManiobra = () => {
        cambiar("maniobras", [...form.maniobras, { descripcion: "", precio: "" },]);
    };

    const cambiarManiobra = (index, campo, valor) => {
        cambiar(
            "maniobras",
            form.maniobras.map((item, i) => i === index ? { ...item, [campo]: valor } : item)
        );
    };

    const eliminarManiobra = (index) => {
        cambiar("maniobras", form.maniobras.filter((_, i) => i !== index));
    };

    return (
        <section className="cotizacion-modal__section">
            <div className="cotizacion-modal__section-heading">
                <span>03</span>
                <div>
                    <h3>Precio y cargos</h3>
                    <p>Define el precio y los conceptos adicionales.</p>
                </div>
            </div>

            <Campo label="Precio de la mudanza (MXN)">
                <div className="cotizacion-modal__money">
                    <span>$</span>
                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.precio_mudanza}
                        onChange={(e) => cambiar("precio_mudanza", e.target.value)}
                        placeholder="0.00"
                    />
                    <span>MXN</span>
                </div>
            </Campo>

            <div className="cotizacion-modal__subheading">Seguro</div>

            <p className="cotizacion-modal__helper">
                Puedes cobrar el seguro por separado o incluirlo sin costo como cortesía para tu cliente.
            </p>

            <div className="cotizacion-modal__segmented cotizacion-modal__segmented--three">
                {[
                    { value: "no_incluir", label: "No incluir" },
                    { value: "cobrar", label: "Cobrar seguro" },
                    { value: "incluir_sin_costo", label: "Sin costo" },
                ].map((item) => (
                    <button
                        type="button"
                        key={item.value}
                        className={form.seguro_tipo === item.value ? "is-active" : ""}
                        onClick={() => cambiar("seguro_tipo", item.value)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {["cobrar", "incluir_sin_costo"].includes(form.seguro_tipo) && (
                <div className="cotizacion-modal__insurance">
                    <Campo label={form.seguro_tipo === "cobrar" ? "Valor declarado por el cliente (MXN)" : "Cantidad asegurada (MXN)"}  >
                        <div className="cotizacion-modal__money">
                            <span>$</span>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={form.seguro_valor_declarado}
                                onChange={(e) => cambiar("seguro_valor_declarado", e.target.value)}
                                placeholder="0.00"
                            />

                            <span>MXN</span>
                        </div>
                    </Campo>

                    {form.seguro_tipo === "cobrar" && (
                        <>
                            <Campo label="Porcentaje cobrado">
                                <div className="cotizacion-modal__money">
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={form.seguro_porcentaje}
                                        onChange={(e) => cambiar("seguro_porcentaje", e.target.value)}
                                        placeholder="2"
                                    />

                                    <span>%</span>
                                </div>
                            </Campo>

                            <div className="cotizacion-modal__calculated">
                                <span>Importe del seguro</span>
                                <strong>{moneda(calculos.seguroCalculado)}</strong>
                            </div>
                        </>
                    )}

                    {form.seguro_tipo === "incluir_sin_costo" && (
                        <div className="cotizacion-modal__insurance-note">
                            <strong>Seguro incluido como cortesía</strong>
                            <p> La cantidad asegurada aparecerá en el documento, pero no generará ningún cargo adicional. </p>
                        </div>
                    )}
                </div>
            )}

            <div className="cotizacion-modal__subheading">
                Maniobras especiales
            </div>

            <p className="cotizacion-modal__helper">
                Acarreos, voladora, escaleras, etc. Agrega los conceptos adicionales que necesites.
            </p>

            {form.maniobras.map((maniobra, index) => (
                <div className="cotizacion-modal__maneuver" key={index}>
                    <input placeholder="Descripción del servicio extra" value={maniobra.descripcion} onChange={(e) => cambiarManiobra(index, "descripcion", e.target.value)} />

                    <div className="cotizacion-modal__money">
                        <span>$</span>
                        <input type="number" min="0" step="0.01" placeholder="0.00" value={maniobra.precio} onChange={(e) => cambiarManiobra(index, "precio", e.target.value)} />
                    </div>

                    <button type="button" onClick={() => eliminarManiobra(index)} aria-label="Eliminar maniobra" >
                        ×
                    </button>
                </div>
            ))}

            <button type="button" className="cotizacion-modal__add" onClick={agregarManiobra} >
                <span>+</span> Agregar maniobra
            </button>

            <Campo label="Costo adicional por m³" opcional>
                <div className="cotizacion-modal__money">
                    <span>$</span>

                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.precio_adicional_m3}
                        onChange={(e) => cambiar("precio_adicional_m3", e.target.value)}
                        placeholder="0.00"
                    />

                    <span>MXN</span>
                </div>
                <small className="cotizacion-modal__helper">
                    Tarifa por cada m³ excedente del volumen contratado,
                    se cobrará únicamente si existe excedente y no forma parte del total de la cotización.
                </small>
            </Campo>

            <div className="cotizacion-modal__iva">
                <div>
                    <strong>IVA (16%)</strong>
                    <p> Se calcula sobre mudanza, seguro cobrado y maniobras. </p>
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-checked={form.aplicar_iva}
                    className={`cotizacion-modal__switch ${form.aplicar_iva ? "is-active" : ""}`}
                    onClick={() => cambiar("aplicar_iva", !form.aplicar_iva)}
                >
                    <span />
                </button>
            </div>

            <div className="cotizacion-modal__summary">
                <div>
                    <span>Servicio de mudanza</span>
                    <strong>{moneda(calculos.mudanza)}</strong>
                </div>

                {form.seguro_tipo === "cobrar" && (
                    <div>
                        <span>Seguro cobrado</span>
                        <strong>{moneda(calculos.seguroCobrado)}</strong>
                    </div>
                )}

                {form.seguro_tipo === "incluir_sin_costo" && (
                    <div>
                        <span>Seguro incluido como cortesía</span>
                        <strong>Sin costo</strong>
                    </div>
                )}

                {calculos.totalManiobras > 0 && (
                    <div>
                        <span>Maniobras especiales</span>
                        <strong>{moneda(calculos.totalManiobras)}</strong>
                    </div>
                )}

                <div>
                    <span>Subtotal</span>
                    <strong>{moneda(calculos.subtotal)}</strong>
                </div>

                {calculos.iva > 0 && (
                    <div>
                        <span>IVA (16%)</span>
                        <strong>{moneda(calculos.iva)}</strong>
                    </div>
                )}

                <div className="cotizacion-modal__total">
                    <span>Total</span>
                    <strong>{moneda(calculos.total)}</strong>
                </div>
            </div>
        </section>
    );
}