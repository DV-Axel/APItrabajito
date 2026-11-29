import {prisma} from "../data/prisma.js";
import {envioCorreoAcuerdoCompletoSolicitante} from "../data/envioCorreoAcuerdoCompletoSolicitante.js";

export const generarEnvioEmailAcuerdoCompletoSolicitante = async ({solicitudId}) => {
    const solicitudConDatos = await prisma.solicitudServicio.findUnique({
        where: {id: Number(solicitudId)},
        select: {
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
                                    apellido: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!solicitudConDatos?.usuario || !solicitudConDatos?.postulacionSeleccionada?.worker?.usuario) {
        throw new Error("No se pudieron obtener los datos para enviar el correo de acuerdo completo");
    }

    const nombreSolicitante = solicitudConDatos.usuario.nombre;
    const nombreWorker = solicitudConDatos.postulacionSeleccionada.worker.usuario.nombre;
    const apellidoWorker = solicitudConDatos.postulacionSeleccionada.worker.usuario.apellido;
    const tituloSolicitud = solicitudConDatos.titulo;
    const correoSolicitante = solicitudConDatos.usuario.email;
    const trackingUrl = `${process.env.FRONTEND_URL}/tracking/${solicitudId}`;

    await envioCorreoAcuerdoCompletoSolicitante(correoSolicitante, {
        datosHTML: {
            nombreSolicitante,
            nombreWorker,
            apellidoWorker,
            tituloSolicitud,
            trackingUrl,
            correoSolicitante,
        },
    });
};