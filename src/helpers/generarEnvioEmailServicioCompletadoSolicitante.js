import {prisma} from "../data/prisma.js";
import {envioCorreoServicioCompletadoSolicitante} from "../data/envioCorreoServicioCompletadoSolicitante.js";

export const generarEnvioEmailServicioCompletadoSolicitante = async ({solicitudId}) => {
    const solicitudConDatos = await prisma.solicitudServicio.findUnique({
        where: {id: Number(solicitudId)},
        select: {
            id: true,
            titulo: true,
            usuario: {
                select: {
                    nombre: true,
                    email: true,
                },
            },
        },
    });

    const solicitante = solicitudConDatos?.usuario;

    if (!solicitudConDatos || !solicitante) {
        throw new Error("No se pudieron obtener los datos para enviar el correo de servicio completado al solicitante");
    }

    const nombreSolicitante = solicitante.nombre;
    const tituloSolicitud = solicitudConDatos.titulo;
    const trackingUrl = `${process.env.FRONTEND_URL}/tracking/${solicitudConDatos.id}`;

    await envioCorreoServicioCompletadoSolicitante(solicitante.email, {
        datosHTML: {
            nombreSolicitante,
            tituloSolicitud,
            trackingUrl,
        },
    });
};