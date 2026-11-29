import {prisma} from "../data/prisma.js";
import {envioCorreoTrabajoFinalizadoSolicitante} from "../data/envioCorreoTrabajoFinalizadoSolicitante.js";

export const generarEnvioEmailTrabajoFinalizadoSolicitante = async ({solicitudId}) => {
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
            postulacionSeleccionada: {
                select: {
                    worker: {
                        select: {
                            usuario: {
                                select: {
                                    nombre: true,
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
        throw new Error("No se pudieron obtener los datos para enviar el correo de trabajo finalizado al solicitante");
    }

    const nombreSolicitante = solicitante.nombre;
    const nombreWorker = workerUsuario.nombre;
    const tituloSolicitud = solicitudConDatos.titulo;
    const trackingUrl = `${process.env.FRONTEND_URL}/tracking/${solicitudConDatos.id}`;

    await envioCorreoTrabajoFinalizadoSolicitante(solicitante.email, {
        datosHTML: {
            nombreSolicitante,
            nombreWorker,
            tituloSolicitud,
            trackingUrl,
        },
    });
};