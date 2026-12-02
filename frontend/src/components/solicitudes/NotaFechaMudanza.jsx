import Icon from "./Icon";
import { calcularNotaFecha } from "@/utils/solicitudes/detalleSolicitud";

export default function NotaFechaMudanza({ solicitud }) {
    return (
        <section className="detalle-solicitud__card detalle-solicitud__note">
            <div className="detalle-solicitud__section-heading">
                <span className="detalle-solicitud__section-icon">
                    <Icon name="calendar" size={25} />
                </span>

                <h3>Nota sobre la fecha de mudanza</h3>
            </div>

            <p className="detalle-solicitud__note-text">
                {calcularNotaFecha(solicitud)}
            </p>
        </section>
    );
}