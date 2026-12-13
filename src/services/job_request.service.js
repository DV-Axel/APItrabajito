import {prisma} from "../data/prisma.js";


export const calificarTrabajo = async ({
                                           solicitudId,
                                           entidad,
                                           postulacionSeleccionadaId,
                                           calificacion,
                                           descripcion,
                                           usuario,
                                       }) => {

    if (entidad === "requester") {
        return await calificarWorker({
            solicitudId,
            postulacionSeleccionadaId,
            calificacion,
            descripcion,
            usuario,
        });
    }

    if (entidad === "worker") {
        return await calificarRequester({
            solicitudId,
            postulacionSeleccionadaId,
            calificacion,
            descripcion,
            usuario,
        });
    }

    throw new Error("Entidad inválida");
};


const calificarWorker = async ({
                                   solicitudId,
                                   postulacionSeleccionadaId,
                                   calificacion,
                                   descripcion,
                               }) => {

    const postulacion = await prisma.postulacion.findUnique({
        where: {
            id: postulacionSeleccionadaId,
        },
        select: {
            workerId: true,
            worker: {
                select: {
                    id: true,
                    rating: true,
                    trabajosCompletados: true,
                },
            },
        },
    });

    if (!postulacion) {
        throw new Error("Postulación no encontrada");
    }

    const worker = postulacion.worker;
    const ratingActual = worker.rating ?? 0;

    const cantidadCalificaciones =
        await prisma.calificacionWorker.count({
            where: { workerId: postulacion.workerId },
        });

    const nuevoRating =
        cantidadCalificaciones > 0
            ? (ratingActual * cantidadCalificaciones + calificacion) /
            (cantidadCalificaciones + 1)
            : calificacion;

    const resultado = await prisma.$transaction(async (tx) => {
        const existente = await tx.calificacionWorker.findUnique({
            where: {
                solicitudServicioId_workerId: {
                    solicitudServicioId: solicitudId,
                    workerId: postulacion.workerId,
                },
            },
        });

        if (existente) {
            throw new Error("El worker ya fue calificado");
        }

        const calificado = await tx.calificacionWorker.create({
            data: {
                solicitudServicioId: solicitudId,
                workerId: postulacion.workerId,
                puntuacion: calificacion,
                comentario: descripcion || null,
                fechaCalificacion: new Date(),
            },
        });

        await tx.worker.update({
            where: {
                id: postulacion.workerId,
            },
            data: {
                rating: nuevoRating,
            },
        });

        await tx.solicitudServicio.update({
            where: {
                id: solicitudId,
            },
            data: {
                workerCalificado: true,
            },
        });

        return calificado;
    });

    return {
        message: "Calificación al worker registrada correctamente",
        calificacion: resultado,
    };
};


const calificarRequester = async ({
                                      solicitudId,
                                      postulacionSeleccionadaId,
                                      calificacion,
                                      descripcion,
                                  }) => {

    const postulacion = await prisma.postulacion.findUnique({
        where: { id: postulacionSeleccionadaId },
        select: {
            solicitudServicio: {
                select: {
                    usuarioId: true,
                    usuario: {
                        select: {
                            id: true,
                            rating: true,
                        },
                    },
                },
            },
        },
    });

    if (!postulacion) {
        throw new Error("Postulación no encontrada");
    }

    const usuario = postulacion.solicitudServicio.usuario;

    const ratingActual = usuario.rating ?? 0;

    // Acá necesitás conocer cuántas calificaciones
    // recibió el requester.

    const cantidadCalificaciones =
        await prisma.calificacionSolicitante.count({
            where: {
                usuarioId: usuario.id,
            },
        });

    const nuevoRating =
        cantidadCalificaciones > 0
            ? (ratingActual * cantidadCalificaciones + calificacion) /
            (cantidadCalificaciones + 1)
            : calificacion;

    const resultado = await prisma.$transaction(async (tx) => {

        const existente = await tx.calificacionSolicitante.findFirst({
            where: {
                solicitudServicioId: solicitudId,
                usuarioId: usuario.id,
            },
        });

        if (existente) {
            throw new Error("El solicitante ya fue calificado");
        }

        const calificado = await tx.calificacionSolicitante.create({
            data: {
                solicitudServicioId: solicitudId,
                usuarioId: usuario.id,
                puntuacion: calificacion,
                comentario: descripcion || null,
                fechaCalificacion: new Date(),
            },
        });

        await tx.usuario.update({
            where: {
                id: usuario.id,
            },
            data: {
                rating: nuevoRating,
            },
        });

        await tx.solicitudServicio.update({
            where: {
                id: solicitudId,
            },
            data: {
                requesterCalificado: true,
            },
        });

        return calificado;
    });

    return {
        message: "Calificación al solicitante registrada correctamente",
        calificacion: resultado,
    };
};