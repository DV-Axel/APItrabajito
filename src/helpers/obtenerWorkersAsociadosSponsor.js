import {prisma} from "../data/prisma.js";

export const obtenerWorkersAsociadosSponsor = async (sponsorId) => {
    if(!sponsorId) {
        throw new Error("No se proporcionó un ID de sponsor.");
    }

    const relaciones = await prisma.sponsor_worker.findMany({
        where: { sponsorId },
        select: { workerId: true },
    });

    const workersId = relaciones.map(r => r.workerId);

    return workersId;
}