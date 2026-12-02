import Icon from "./Icon";
import { formatElevador } from "@/utils/solicitudes/detalleSolicitud";

export default function DetallesRuta({ solicitud }) {
    return (
        <section className="detalle-solicitud__locations">
            <div className="detalle-solicitud__card detalle-solicitud__locations-card">
                <div className="detalle-solicitud__section-heading">
                    <span className="detalle-solicitud__section-icon">
                        <Icon name="truck" size={25} />
                    </span>

                    <h3>Detalles de la ruta</h3>
                </div>

                <div className="detalle-solicitud__locations-table-wrapper">
                    <table className="detalle-solicitud__locations-table">
                        <thead>
                            <tr>
                                <th scope="col">Característica</th>

                                <th scope="col">
                                    <span className="detalle-solicitud__location-heading">
                                        <Icon name="home" size={18} />
                                        Origen
                                    </span>
                                </th>

                                <th scope="col">
                                    <span className="detalle-solicitud__location-heading">
                                        <Icon name="home" size={18} />
                                        Destino
                                    </span>
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <th scope="row">Tipo de vivienda</th>
                                <td>{solicitud.tipo_vivienda || "—"}</td>
                                <td>{solicitud.vivienda_destino || "—"}</td>
                            </tr>

                            <tr>
                                <th scope="row">Pisos</th>
                                <td>{solicitud.origen_pisos || "—"}</td>
                                <td>{solicitud.destino_pisos || "—"}</td>
                            </tr>

                            <tr>
                                <th scope="row">Elevador</th>
                                <td>{formatElevador(solicitud.origen_elevador)}</td>
                                <td>{formatElevador(solicitud.destino_elevador)}</td>
                            </tr>

                            <tr>
                                <th scope="row">Acarreo</th>
                                <td>{solicitud.origen_acarreo || "—"}</td>
                                <td>{solicitud.destino_acarreo || "—"}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}