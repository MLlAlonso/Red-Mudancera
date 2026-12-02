import Icon from "./Icon";

export default function InventarioSolicitud({ inventario }) {
    return (
        <section className="detalle-solicitud__card detalle-solicitud__section">
            <div className="detalle-solicitud__section-heading">
                <span className="detalle-solicitud__section-icon">
                    <Icon name="notes" size={25} />
                </span>

                <h3>Inventario</h3>
            </div>

            <div className="detalle-solicitud__inventory">
                <div className="nota-html" dangerouslySetInnerHTML={{ __html: inventario || "<p>Sin detalle</p>", }} />
            </div>
        </section>
    );
}