import { prisma } from "../data/prisma.js";

export const getDatosGraficoTrabajosMensualesWorkersId = async (workersAsociadosId) => {

    if (!workersAsociadosId.length) return [];

    const hoy = new Date();
    const fechaDesde = new Date(hoy.getFullYear(), hoy.getMonth() - 5, 1);

    const postulaciones = await prisma.postulacion.findMany({
        where: {
            workerId: {
                in: workersAsociadosId,
            },
            solicitudServicio: {
                estadoId: { in: [4, 5] },
                fechaFinalizacion: {
                    gte: fechaDesde,
                },
            },
        },
        select: {
            solicitudServicio: {
                select: {
                    fechaFinalizacion: true,
                },
            },
        },
    });

    const nombresMes = {
        0: "Enero",
        1: "Febrero",
        2: "Marzo",
        3: "Abril",
        4: "Mayo",
        5: "Junio",
        6: "Julio",
        7: "Agosto",
        8: "Septiembre",
        9: "Octubre",
        10: "Noviembre",
        11: "Diciembre",
    };

    const meses = [];
    const mapaMeses = new Map();

    for (let i = 0; i < 6; i++) {
        const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - 5 + i, 1);
        const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;

        const item = { mes: nombresMes[fecha.getMonth()], trabajos: 0 };
        meses.push(item);
        mapaMeses.set(key, item);
    }

    for (const p of postulaciones) {
        const fecha = p.solicitudServicio?.fechaFinalizacion;
        if (!fecha) continue;

        const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
        if (mapaMeses.has(key)) {
            mapaMeses.get(key).trabajos += 1;
        }
    }

    return meses;



}