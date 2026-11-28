// src/helpers/generarEnvioEmailSolicitanteConfirmoServicioWorker.js
import {prisma} from "../data/prisma.js";
import {envioCorreoSolicitanteConfirmoServicioWorker} from "../data/envioCorreoSolicitanteConfirmoServicioWorker.js";

export const generarEnvioEmailSolicitanteConfirmoServicioWorker = async ({solicitudId}) => {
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

    const solicitante = solicitudConDatos?.usuario;
    const workerUsuario = solicitudConDatos?.postulacionSeleccionada?.worker?.usuario;

    if (!solicitante || !workerUsuario || !solicitudConDatos) {
        throw new Error("No se pudieron obtener los datos para enviar el correo al worker");
    }

    const nombreWorker = workerUsuario.nombre;
    const nombreSolicitante = solicitante.nombre;
    const tituloSolicitud = solicitudConDatos.titulo;
    const trackingUrl = `${process.env.FRONTEND_URL}/tracking/${solicitudConDatos.id}`;

    await envioCorreoSolicitanteConfirmoServicioWorker(workerUsuario.email, {
        datosHTML: {
            nombreWorker,
            nombreSolicitante,
            tituloSolicitud,
            trackingUrl,
        },
    });
};