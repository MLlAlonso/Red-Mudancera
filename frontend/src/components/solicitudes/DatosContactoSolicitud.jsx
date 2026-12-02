import Icon from "./Icon";

export default function DatosContactoSolicitud({ solicitud }) {
    return (
        <section className="detalle-solicitud__card detalle-solicitud__section">
            <div className="detalle-solicitud__section-heading">
                <span className="detalle-solicitud__section-icon">
                    <Icon name="user" size={25} />
                </span>

                <h3>Datos de contacto</h3>
            </div>

            <div className="detalle-solicitud__details-grid">
                <div>
                    <label>Nombre</label>
                    <span>{solicitud.nombre || "—"}</span>
                </div>

                <div>
                    <label>Teléfono</label>
                    <span>{solicitud.telefono || "—"}</span>
                </div>

                <div>
                    <label>Correo electrónico</label>
                    <span>{solicitud.email || "—"}</span>
                </div>
            </div>
        </section>
    );
}