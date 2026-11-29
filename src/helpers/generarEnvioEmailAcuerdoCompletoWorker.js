import {prisma} from "../data/prisma.js";
import {envioCorreoAcuerdoCompletoWorker} from "../data/envioCorreoAcuerdoCompletoWorker.js";

export const generarEnvioEmailAcuerdoCompletoWorker = async ({solicitudId}) => {
    const solicitudConDatos = await prisma.solicitudServicio.findUnique({
        where: {id: Number(solicitudId)},
        select: {
            id: true,
            titulo: true,
            usuario: {
                select: {
                    nombre: true,
                },
            },
            postulacionSeleccionada: {
                select: {
                    worker: {
                        select: {
                            usuario: {
                                select: {
                                    nombre: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    const workerUsuario = solicitudConDatos?.postulacionSeleccionada?.worker?.usuario;
    const solicitante = solicitudConDatos?.usuario;

    if (!solicitudConDatos || !workerUsuario || !solicitante) {
        throw new Error("No se pudieron obtener los datos para enviar el correo de acuerdo completo al worker");
    }

    const nombreWorker = workerUsuario.nombre;
    const nombreSolicitante = solicitante.nombre;
    const tituloSolicitud = solicitudConDatos.titulo;
    const trackingUrl = `${process.env.FRONTEND_URL}/tracking/${solicitudConDatos.id}`;

    await envioCorreoAcuerdoCompletoWorker(workerUsuario.email, {
        datosHTML: {
            nombreWorker,
            nombreSolicitante,
            tituloSolicitud,
            trackingUrl,
        },
    });
};