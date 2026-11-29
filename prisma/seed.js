import { prisma } from "../src/data/prisma.js";

async function main() {

    const estados = [
        { id: 1, nombre: "BUSCANDO_WORKER" },
        { id: 2, nombre: "EN_CONTACTO" },
        { id: 3, nombre: "EN_PROGRESO" },
        { id: 4, nombre: "ESPERANDO_CALIFICACION" },
        { id: 5, nombre: "FINALIZADO" },
        { id: 6, nombre: "CANCELADO" },
        { id: 7, nombre: "ESPERANDO_CONFIRMACION_SPONSOR" },
        { id: 8, nombre: "WORKER_ACTIVO" },
        { id: 9, nombre: "WORKER_RECHAZADO" },
        { id: 10, nombre: "WORKER_DADO_DE_BAJA" },
        { id: 11, nombre: "WORKER_PAUSADO" },
        { id: 12, nombre: "POSTULACION_APLICADA" },
        { id: 13, nombre: "POSTULACION_SELECCIONADA" },
        { id: 14, nombre: "POSTULACION_RECHAZADA" }
    ];

    for(const estado of estados) {
        await prisma.estado.upsert({
            where: { nombre: estado.nombre },
            update: {},
            create: estado
        });
    }

    const servicios = [
        { id: 1, icono: "Hammer", color: "bg-amber-500", nombre: "Albanileria" },
        { id: 2, icono: "Key", color: "bg-slate-500", nombre: "Cerrajeria" },
        { id: 3, icono: "Zap", color: "bg-yellow-500", nombre: "Electricidad" },
        { id: 4, icono: "Flame", color: "bg-orange-500", nombre: "Gasista" },
        { id: 5, icono: "Wrench", color: "bg-zinc-600", nombre: "Herreria" },
        { id: 6, icono: "Paintbrush", color: "bg-blue-500", nombre: "Pintura" },
        { id: 7, icono: "Droplets", color: "bg-cyan-500", nombre: "Plomeria" },
        { id: 8, icono: "Hammer", color: "bg-amber-700", nombre: "Carpinteria" },
        { id: 9, icono: "Package", color: "bg-indigo-500", nombre: "Mudanzas y Fletes" },
        { id: 10, icono: "Heart", color: "bg-rose-500", nombre: "Cuidado de Adultos" },
        { id: 11, icono: "Baby", color: "bg-pink-500", nombre: "Cuidado de Ninos" },
        { id: 12, icono: "Sparkles", color: "bg-emerald-500", nombre: "Limpieza" },
        { id: 13, icono: "Trees", color: "bg-green-500", nombre: "Jardineria" },
    ];

    for (const servicio of servicios) {
        await prisma.servicio.upsert({
            where: { nombre: servicio.nombre },
            update: {},
            create: servicio,
        });
    }


    const preguntas = [
        { id: 1, pregunta: "Tipo de trabajo", servicioId: 1, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 2, pregunta: "Metros cuadrados aproximados", servicioId: 1, tipoInput: "text", esObligatoria: false, ayuda: "Ej: 20m2" },
        { id: 3, pregunta: "¿Cuentas con los materiales necesarios?", servicioId: 1, tipoInput: "checkbox", esObligatoria: true, ayuda: null },
        { id: 4, pregunta: "¿Requiere retiro de escombros o residuos?", servicioId: 1, tipoInput: "checkbox", esObligatoria: false, ayuda: null },
        { id: 5, pregunta: "¿El trabajo debe realizarse en altura?", servicioId: 1, tipoInput: "checkbox", esObligatoria: false, ayuda: null },
        { id: 6, pregunta: "¿Qué tipo de propiedad es?", servicioId: 1, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 8, pregunta: "¿Qué tipo de cerradura es?", servicioId: 2, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 9, pregunta: "¿La cerradura presenta daño visible?", servicioId: 2, tipoInput: "checkbox", esObligatoria: false, ayuda: null },
        { id: 10, pregunta: "¿Necesitás reemplazo de la cerradura completa?", servicioId: 2, tipoInput: "checkbox", esObligatoria: false, ayuda: null },

        { id: 11, pregunta: "¿Qué tipo de trabajo necesitas?", servicioId: 3, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 12, pregunta: "¿El trabajo requiere corte general de energía?", servicioId: 3, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 13, pregunta: "¿El trabajo es en interior o exterior?", servicioId: 3, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 14, pregunta: "¿Se requiere certificación o informe eléctrico?", servicioId: 3, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 15, pregunta: "¿Qué tipo de trabajo necesitas realizar?", servicioId: 4, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 16, pregunta: "¿Qué tipo de instalación de gas está involucrada?", servicioId: 4, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 17, pregunta: "¿El trabajo es en interior o exterior?", servicioId: 4, tipoInput: "checkbox", esObligatoria: false, ayuda: null },

        { id: 18, pregunta: "¿Qué tipo de trabajo necesitas?", servicioId: 5, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 19, pregunta: "¿Qué material prefieres?", servicioId: 5, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 20, pregunta: "¿Qué tipo de trabajo de pintura necesitas?", servicioId: 6, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 21, pregunta: "¿Cuál es la superficie aproximada a pintar (en m²)?", servicioId: 6, tipoInput: "number", esObligatoria: false, ayuda: null },
        { id: 22, pregunta: "¿Qué tipo de pintura prefieres?", servicioId: 6, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 23, pregunta: "¿Cuentas con los materiales y pintura necesarios?", servicioId: 6, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 24, pregunta: "¿Qué color o colores deseas?", servicioId: 6, tipoInput: "text", esObligatoria: false, ayuda: null },

        { id: 25, pregunta: "¿Qué tipo de trabajo de plomería necesitas?", servicioId: 7, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 26, pregunta: "¿En qué ambiente se encuentra el problema (baño, cocina, lavadero, etc.)?", servicioId: 7, tipoInput: "text", esObligatoria: false, ayuda: null },
        { id: 27, pregunta: "¿Qué elemento está afectado (caño, grifería, inodoro, bidet, etc.)?", servicioId: 7, tipoInput: "text", esObligatoria: false, ayuda: null },
        { id: 28, pregunta: "¿Se requiere corte general de agua para el trabajo?", servicioId: 7, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 29, pregunta: "¿El lugar es de fácil acceso?", servicioId: 7, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 30, pregunta: "¿Qué tipo de trabajo necesitas?", servicioId: 8, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 31, pregunta: "¿Qué tipo de material prefieres?", servicioId: 8, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 32, pregunta: "¿Requieres un diseño personalizado?", servicioId: 8, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 33, pregunta: "¿Qué tipo de mudanza necesitas?", servicioId: 9, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 34, pregunta: "¿Cuál es el volumen o peso aproximado de la mudanza?", servicioId: 9, tipoInput: "text", esObligatoria: true, ayuda: null },
        { id: 35, pregunta: "¿Cuál es el lugar de origen?", servicioId: 9, tipoInput: "text", esObligatoria: true, ayuda: null },
        { id: 36, pregunta: "¿Cuál es el destino?", servicioId: 9, tipoInput: "text", esObligatoria: true, ayuda: null },
        { id: 37, pregunta: "¿Requieres servicio de embalaje?", servicioId: 9, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 38, pregunta: "¿Hay objetos frágiles o de valor?", servicioId: 9, tipoInput: "select", esObligatoria: false, ayuda: null },

        { id: 39, pregunta: "¿Qué tipo de cuidado necesitas?", servicioId: 10, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 40, pregunta: "¿Qué horario necesitas?", servicioId: 10, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 41, pregunta: "¿La persona requiere atención especial (movilidad reducida, medicación, etc.)?", servicioId: 10, tipoInput: "textarea", esObligatoria: false, ayuda: null },
        { id: 42, pregunta: "¿Requiere experiencia o formación específica?", servicioId: 10, tipoInput: "checkbox", esObligatoria: false, ayuda: null },

        { id: 43, pregunta: "¿Cuántos niños necesitan cuidado?", servicioId: 11, tipoInput: "number", esObligatoria: true, ayuda: null },
        { id: 44, pregunta: "¿Qué edades tienen los niños?", servicioId: 11, tipoInput: "text", esObligatoria: true, ayuda: null },
        { id: 45, pregunta: "¿Qué tareas debe realizar la niñera?", servicioId: 11, tipoInput: "checkbox", esObligatoria: false, ayuda: null },

        { id: 46, pregunta: "¿Qué tipo de limpieza necesitas?", servicioId: 12, tipoInput: "select", esObligatoria: true, ayuda: null },
        { id: 47, pregunta: "¿Con qué frecuencia necesitas el servicio?", servicioId: 12, tipoInput: "select", esObligatoria: true, ayuda: null },

        { id: 48, pregunta: "¿Qué tipo de trabajo necesitas?", servicioId: 13, tipoInput: "select", esObligatoria: false, ayuda: null },
        { id: 49, pregunta: "¿Cuál es la superficie aproximada (en m²)?", servicioId: 13, tipoInput: "number", esObligatoria: false, ayuda: null },
        { id: 50, pregunta: "¿Con qué frecuencia necesitas el servicio?", servicioId: 13, tipoInput: "select", esObligatoria: false, ayuda: null },
    ];

    const opciones = [
        { preguntaId: 1, valor: "Construccion nueva" }, { preguntaId: 1, valor: "Reparacion" }, { preguntaId: 1, valor: "Ampliacion" }, { preguntaId: 1, valor: "Remodelacion" }, { preguntaId: 1, valor: "Otro" },
        { preguntaId: 3, valor: "Sí" }, { preguntaId: 3, valor: "No" },
        { preguntaId: 4, valor: "Sí" }, { preguntaId: 4, valor: "No" },
        { preguntaId: 5, valor: "Sí" }, { preguntaId: 5, valor: "No" },
        { preguntaId: 6, valor: "Casa" }, { preguntaId: 6, valor: "Departamento" }, { preguntaId: 6, valor: "Local comercial" }, { preguntaId: 6, valor: "Oficina" }, { preguntaId: 6, valor: "Galpón" },

        { preguntaId: 8, valor: "Puerta" }, { preguntaId: 8, valor: "Auto" }, { preguntaId: 8, valor: "Caja fuerte" }, { preguntaId: 8, valor: "Otro" },
        { preguntaId: 9, valor: "Sí" }, { preguntaId: 9, valor: "No" },
        { preguntaId: 10, valor: "Sí" }, { preguntaId: 10, valor: "No" },

        { preguntaId: 11, valor: "Instalación" }, { preguntaId: 11, valor: "Reparación" }, { preguntaId: 11, valor: "Mantenimiento" },
        { preguntaId: 12, valor: "Sí" }, { preguntaId: 12, valor: "No" },
        { preguntaId: 13, valor: "Interior" }, { preguntaId: 13, valor: "Exterior" },
        { preguntaId: 14, valor: "Sí" }, { preguntaId: 14, valor: "No" },

        { preguntaId: 15, valor: "Instalación" }, { preguntaId: 15, valor: "Reparación" }, { preguntaId: 15, valor: "Mantenimiento" },
        { preguntaId: 16, valor: "Cocina" }, { preguntaId: 16, valor: "Calefón" }, { preguntaId: 16, valor: "Caldera" }, { preguntaId: 16, valor: "Estufa" }, { preguntaId: 16, valor: "Caños" }, { preguntaId: 16, valor: "Otro" },
        { preguntaId: 17, valor: "Interior" }, { preguntaId: 17, valor: "Exterior" },

        { preguntaId: 18, valor: "Rejas" }, { preguntaId: 18, valor: "Puertas" }, { preguntaId: 18, valor: "Portones" }, { preguntaId: 18, valor: "Estructuras metálicas" }, { preguntaId: 18, valor: "Otro" },
        { preguntaId: 19, valor: "Hierro" }, { preguntaId: 19, valor: "Acero" }, { preguntaId: 19, valor: "Aluminio" }, { preguntaId: 19, valor: "Otro" },

        { preguntaId: 20, valor: "Interior" }, { preguntaId: 20, valor: "Exterior" }, { preguntaId: 20, valor: "Rejas/Metales" }, { preguntaId: 20, valor: "Madera" }, { preguntaId: 20, valor: "Otro" },
        { preguntaId: 22, valor: "Látex" }, { preguntaId: 22, valor: "Sintético" }, { preguntaId: 22, valor: "Esmalte" }, { preguntaId: 22, valor: "Impermeabilizante" }, { preguntaId: 22, valor: "Otro" },
        { preguntaId: 23, valor: "Sí" }, { preguntaId: 23, valor: "No" },

        { preguntaId: 25, valor: "Reparación" }, { preguntaId: 25, valor: "Instalación" }, { preguntaId: 25, valor: "Destape de cañerías" }, { preguntaId: 25, valor: "Fuga de agua/gas" }, { preguntaId: 25, valor: "Otro" },
        { preguntaId: 28, valor: "Sí" }, { preguntaId: 28, valor: "No" }, { preguntaId: 28, valor: "No sabe" },

        { preguntaId: 30, valor: "Fabricación de muebles" }, { preguntaId: 30, valor: "Instalación o reparación de puertas" }, { preguntaId: 30, valor: "Instalación o reparación de ventanas" }, { preguntaId: 30, valor: "Colocación o reparación de pisos" }, { preguntaId: 30, valor: "Otro" },
        { preguntaId: 31, valor: "Madera maciza" }, { preguntaId: 31, valor: "MDF" }, { preguntaId: 31, valor: "Melamina" }, { preguntaId: 31, valor: "Otro" },
        { preguntaId: 32, valor: "Sí" }, { preguntaId: 32, valor: "No" },

        { preguntaId: 33, valor: "Mudanza de hogar" }, { preguntaId: 33, valor: "Mudanza de oficina" }, { preguntaId: 33, valor: "Mudanza de local comercial" }, { preguntaId: 33, valor: "Otro" },
        { preguntaId: 37, valor: "Sí" }, { preguntaId: 37, valor: "No" },
        { preguntaId: 38, valor: "Sí" }, { preguntaId: 38, valor: "No" },

        { preguntaId: 39, valor: "Compañía" }, { preguntaId: 39, valor: "Asistencia personal (higiene, alimentación, etc.)" }, { preguntaId: 39, valor: "Cuidados de enfermería" }, { preguntaId: 39, valor: "Otro" },
        { preguntaId: 40, valor: "Diurno" }, { preguntaId: 40, valor: "Nocturno" }, { preguntaId: 40, valor: "24 horas" }, { preguntaId: 40, valor: "Por horas" },
        { preguntaId: 42, valor: "Sí" }, { preguntaId: 42, valor: "No" },

        { preguntaId: 45, valor: "Alimentación" }, { preguntaId: 45, valor: "Higiene y cambio de pañales" }, { preguntaId: 45, valor: "Juegos y entretenimiento" }, { preguntaId: 45, valor: "Ayuda con tareas escolares" }, { preguntaId: 45, valor: "Otro" },

        { preguntaId: 46, valor: "Limpieza de hogar" }, { preguntaId: 46, valor: "Limpieza de oficina" }, { preguntaId: 46, valor: "Limpieza profunda" }, { preguntaId: 46, valor: "Limpieza post-obra" }, { preguntaId: 46, valor: "Otro" },
        { preguntaId: 47, valor: "Una vez" }, { preguntaId: 47, valor: "Semanal" }, { preguntaId: 47, valor: "Quincenal" }, { preguntaId: 47, valor: "Mensual" },

        { preguntaId: 48, valor: "Mantenimiento" }, { preguntaId: 48, valor: "Poda" }, { preguntaId: 48, valor: "Corte de césped" }, { preguntaId: 48, valor: "Diseño de jardín" }, { preguntaId: 48, valor: "Instalación o reparación de riego" }, { preguntaId: 48, valor: "Otro" },
        { preguntaId: 50, valor: "Una vez" }, { preguntaId: 50, valor: "Semanal" }, { preguntaId: 50, valor: "Quincenal" }, { preguntaId: 50, valor: "Mensual" },
    ];

    for (const p of preguntas) {
        await prisma.preguntaServicio.upsert({
            where: { id: p.id },
            update: {
                pregunta: p.pregunta,
                servicioId: p.servicioId,
                tipoInput: p.tipoInput,
                esObligatoria: p.esObligatoria,
                ayuda: p.ayuda,
            },
            create: p,
        });
    }

    for (const o of opciones) {
        const existe = await prisma.opcionPreguntaServicio.findFirst({
            where: { preguntaId: o.preguntaId, valor: o.valor },
            select: { id: true },
        });

        if (!existe) {
            await prisma.opcionPreguntaServicio.create({ data: o });
        }
    }



}

(async () => {
    try {
        await main();
        console.log('Seed ejecutado correctamente');
    } catch (error) {
        console.error(error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
})();