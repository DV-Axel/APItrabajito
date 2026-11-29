import {prisma} from "../data/prisma.js";
import {parseIfString} from "../data/helpers.js";
import {envioCorreoRegistroWorker} from "../data/envioCorreoRegistroWorker.js";
import {envioCorreoAvisoSponsorNuevoWorker} from "../data/envioCorreoAvisoSponsorNuevoWorker.js"
import {obtenerUsuarioAutenticado} from "../helpers/obtenerUsuarioAutenticado.js";
import {obtenerServiciosWorkerDisponiblesByWorkerId} from "../helpers/obtenerServiciosWorkerDisponiblesByWorkerId.js";
import { supabase } from "../config/supabase.js";

export const registrarWorker = async (req, res) => {
    let uploadedFilePath = null;

    try {
        const {
            idUser,
            idSponsor,
            subtitulo,
            descripcion,
            provincias,
            diasTrabajo,
            turnos,
            categorias,
            tipoIdentificacion,
            cuitEmpresa,
            nombreEmpresa,
            nombreContacto,
            motivoUnirse,
        } = req.body;

        // Validación si ya existe como worker
        const existeWorker =
            await prisma.worker.findUnique({
                where: {
                    usuarioId: Number(idUser)
                }
            });

        if (existeWorker) {
            return res.status(400).send({
                message: "El usuario ya es un worker"
            });
        }

        // Validación campos obligatorios
        if (
            !idUser ||
            !subtitulo ||
            !descripcion ||
            !provincias ||
            !diasTrabajo ||
            !turnos ||
            !categorias ||
            !tipoIdentificacion ||
            (tipoIdentificacion === "cuit" && !cuitEmpresa) ||
            (tipoIdentificacion === "nombre" && !nombreEmpresa) ||
            !nombreContacto ||
            !motivoUnirse
        ) {
            return res.status(400).send({
                message: "Faltan datos obligatorios"
            });
        }

        // Validación foto
        if (
            !req.files ||
            !req.files.fotoPerfilWorker ||
            req.files.fotoPerfilWorker.length === 0
        ) {
            return res.status(400).send({
                message: "Debe cargar una foto"
            });
        }

        const foto = req.files.fotoPerfilWorker[0];

        const extension = foto.originalname.split(".").pop().toLowerCase();

        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

        uploadedFilePath = `workers/${idUser}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from("profile-images")
            .upload(uploadedFilePath, foto.buffer, {
                contentType: foto.mimetype,
                upsert: false
            });

        if (uploadError) {
            throw uploadError;
        }

        const { data } = supabase.storage
            .from("profile-images")
            .getPublicUrl(uploadedFilePath);

        const fotoPerfilPath = data.publicUrl;

        // Buscar sponsor
        const sponsor =
            await prisma.sponsor.findUnique({
                where: {
                    id: Number(idSponsor)
                },
                include: {
                    sponsorServicios: true
                }
            });

        if (!sponsor) {
            return res.status(404).send({
                message: "Sponsor no encontrado"
            });
        }

        // Validar categorías permitidas
        const serviciosSponsor =
            sponsor.sponsorServicios.map(
                ss => ss.servicioId
            );

        const categoriasArray =
            parseIfString(categorias);

        const categoriasIds =
            categoriasArray.map(Number);

        const categoriasValidas =
            categoriasIds.every(catId =>
                serviciosSponsor.includes(catId)
            );

        if (!categoriasValidas) {
            return res.status(400).send({
                message:
                    "El sponsor no ofrece todos los servicios requeridos por el worker"
            });
        }


        //El insert como transaccion da la posibilidad de hacer rollback si algo falla en el proceso, evitando datos inconsistentes
        const workerRegistrado =
            await prisma.$transaction(
                async (tx) => {

                    // Crear worker
                    const worker =
                        await tx.worker.create({
                            data: {
                                usuario: {
                                    connect: {
                                        id: Number(idUser)
                                    }
                                },

                                tituloProfesional:
                                subtitulo,

                                descripcionProfesional:
                                descripcion,

                                estado: {
                                    connect: {
                                        id: 7
                                    }
                                },

                                fotoPerfilWorker:
                                fotoPerfilPath,

                                zonasTrabajo:
                                    parseIfString(
                                        provincias
                                    ),

                                diasTrabajo:
                                    parseIfString(
                                        diasTrabajo
                                    ),

                                turnosTrabajo:
                                    parseIfString(
                                        turnos
                                    ),

                                datosExtraWorker: {
                                    tipoIdentificacion,
                                    cuitEmpresa,
                                    nombreEmpresa,
                                    nombreContacto,
                                    motivoUnirse
                                }
                            },

                            include: {
                                usuario: true
                            }
                        });

                    // Asociar sponsor-worker
                    await tx.sponsor_worker.create({
                        data: {
                            workerId: worker.id,
                            sponsorId:
                                Number(idSponsor),
                            estadoId: 7
                        }
                    });

                    // Asignar categorías
                    const servicios =
                        await tx.ServicioWorker.createMany({
                            data: categoriasIds.map(
                                catId => ({
                                    workerId:
                                    worker.id,
                                    servicioId:
                                    catId
                                })
                            )
                        });

                    // Si no insertó nada -> rollback
                    if (servicios.count === 0) {
                        throw new Error(
                            "Error al asignar servicios"
                        );
                    }

                    // Esto retorna la transacción
                    return worker;
                }
            );


        //Dejo los emails afuera por que no dependen de la base de datos.
        try {
            await envioCorreoRegistroWorker(
                workerRegistrado.usuario.email,
                workerRegistrado.usuario.nombre,
                workerRegistrado.usuario.apellido
            );

            await envioCorreoAvisoSponsorNuevoWorker(
                sponsor.emailEmpresa,
                sponsor.nombreComercial,
            )
        } catch (emailError) {
            console.error(
                "Error enviando email:",
                emailError
            );
        }

        return res.status(200).send({
            message:
                "¡Solicitud enviada con exito!"
        });

    } catch (error) {
        console.error(error);

        // Si se subió una foto y falló el registro,
        // eliminarla de Supabase Storage.
        if (uploadedFilePath) {
            const { error: deleteError } = await supabase.storage
                .from("profile-images")
                .remove([uploadedFilePath]);

            if (deleteError) {
                console.error("Error eliminando foto de Storage:", deleteError);
            }
        }

        return res.status(500).send({
            message: "Error interno del servidor"
        });
    }
};


export const traerPerfilWorker = async (req, res) => {
    try {

        const usuario = await obtenerUsuarioAutenticado(req);
        const idWorker = usuario?.worker?.id;

        const worker = await prisma.worker.findUnique({
            where: {
                id: Number(idWorker),
            },
            include: {
                usuario: true,
                estado: true,
                serviciosWorker: {
                    include: {
                        servicio: true,
                    },
                },
                sponsorWorkers: true,
            },
        });

        if (!worker) {
            return res.status(404).send({
                message:
                    "Worker no encontrado"
            });
        }

        return res.status(200).send(worker);

    } catch (error) {
        console.error(error);
        return res.status(500).send({
            message:
                "Error interno del servidor"
        });
    }
};

export const actualizarPerfilWorker = async (req, res) => {
    try {
        const {
            tituloProfesional,
            descripcionProfesional,
            zonasTrabajo,
            diasTrabajo,
            turnosTrabajo,
        } = req.body;

        const usuario = await obtenerUsuarioAutenticado(req);
        const workerId = usuario?.worker?.id;

        if (
            !workerId ||
            !tituloProfesional ||
            !descripcionProfesional ||
            !zonasTrabajo ||
            !diasTrabajo ||
            !turnosTrabajo
        ) {
            return res.status(400).send({
                message: "Datos obligatorios faltantes",
            });
        }

        const workerActualizado = await prisma.worker.update({
            where: {
                id: Number(workerId),
            },
            data: {
                tituloProfesional,
                descripcionProfesional,
                zonasTrabajo,
                diasTrabajo,
                turnosTrabajo,
            },
        });

        return res.status(200).send({
            message: "Perfil actualizado con éxito",
            worker: workerActualizado,
        });
    } catch (error) {
        console.error(error);

        return res.status(500).send({
            message: "Ocurrió un error al actualizar el perfil.",
        });
    }
};

export const traerTrabajosDisponibles = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);
        const workerId = usuario.worker.id;
        const serviciosWorkerDisponibles = await obtenerServiciosWorkerDisponiblesByWorkerId(workerId);


        const serviciosIds = serviciosWorkerDisponibles.map(
            servicio => servicio.servicioId
        );

        if (serviciosIds.length === 0) {
            return [];
        }


        // usar workerId para consultar
        const trabajosDisponibles = await prisma.SolicitudServicio.findMany({
            where: {
                estadoId: 1,
                servicioId: {
                    in: serviciosIds
                }
            },
            select: {
                id: true,
                titulo: true,
                descripcion: true,
                servicioId: true,
                esUrgente: true,
                fechaCreacion: true,
                desgloseDireccion: true,
                fotos: true,
                preguntasEspeccificas: true,
                usuario: {
                    select: {
                        id: true,
                        nombre: true,
                        apellido: true,
                    }
                }
            }
        });

        return res.status(200).send(trabajosDisponibles);


    } catch (error) {
        return res.status(401).json({
            message: error.message,
        });
    }
};


export const aplicarSolicitud = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);

        if (!usuario?.worker) {
            return res.status(403).send({
                message: "Solo los trabajadores pueden postularse.",
            });
        }

        const workerId = usuario.worker.id;

        const {
            solicitudServicioId,
            presupuesto,
            tiempoEstimado,
            fechaPropuesta,
            fechaAlternativa,
            incluyeMateriales,
            garantia,
            mensaje,
        } = req.body;

        // Validar datos obligatorios
        if (
            !solicitudServicioId ||
            !presupuesto ||
            Number(presupuesto) <= 0 ||
            !tiempoEstimado ||
            !fechaPropuesta ||
            !mensaje
        ) {
            return res.status(400).send({
                message: "Completa todos los campos obligatorios.",
            });
        }

        // Buscar la solicitud
        const solicitud = await prisma.solicitudServicio.findUnique({
            where: {
                id: Number(solicitudServicioId),
            },
            select: {
                id: true,
                usuarioId: true,
                estadoId: true, // opcional si manejás estados
            },
        });

        const idServicio = solicitud?.servicioId;

        const workerActivoPorSponsor = await prisma.sponsor_worker.findFirst({
            where: {workerId},
            select: {
                estadoId: true,
                sponsor: {
                    select: {
                        nombreComercial: true,
                        razonSocial: true,
                    }
                }
            }
        })

        if (workerActivoPorSponsor.estadoId === 11) {
            return res.status(400).send({
                message: "El worker pausó su sponsoreo, pongase en contacto con él.",
            });
        } else if (workerActivoPorSponsor.estadoId === 10) {
            return res.status(400).send({
                message: "El worker dio de baja su sponsoreo, pongase en contacto con él.",
            });
        }


        if (!solicitud) {
            return res.status(404).send({
                message: "La solicitud no existe.",
            });
        }

        if (solicitud.estadoId !== 1) {
            return res.status(400).send({
                message: "Esta solicitud ya no acepta postulaciones.",
            });
        }

        // No puede postularse a su propia solicitud
        if (solicitud.usuarioId === usuario.id) {
            return res.status(400).send({
                message: "No puedes postularte a tu propia solicitud.",
            });
        }

        // Verificar si ya se postuló
        const postulacionExistente = await prisma.postulacion.findFirst({
            where: {
                workerId,
                solicitudServicioId: Number(solicitudServicioId),
            },
        });

        if (postulacionExistente) {
            return res.status(400).send({
                message: "Ya te postulaste a esta solicitud.",
            });
        }

        // Crear la postulación
        await prisma.postulacion.create({
            data: {
                workerId,
                solicitudServicioId: Number(solicitudServicioId),

                presupuesto: Number(presupuesto),
                tiempoEstimado,

                fechaPropuesta: new Date(fechaPropuesta),
                fechaAlternativa: fechaAlternativa
                    ? new Date(fechaAlternativa)
                    : null,

                incluyeMateriales,
                garantia: garantia || null,
                mensaje,

                fechaPostulacion: new Date(),
            },
        });

        return res.status(200).send({
            message: "Postulación enviada con éxito.",
        });

    } catch (error) {
        console.error("Error al aplicar a la solicitud:", error);

        return res.status(500).send({
            message: "Error interno del servidor.",
        });
    }
};

export const traerTrabajosPostulado = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);

        if (!usuario?.worker) {
            return res.status(403).send({
                message: "Solo los trabajadores pueden ver sus postulaciones.",
            });
        }

        const workerId = usuario.worker.id;

        const postulaciones = await prisma.postulacion.findMany({
            where: {
                workerId,
            },
            include: {
                solicitudServicio: {
                    include: {
                        usuario: true,
                        servicio: true,
                        calificacionesWorker: true,
                        calificacionesSolicitante: true,
                    },
                },
            },
        });

        return res.status(200).send(postulaciones);

    } catch (error) {
        console.error("Error al traer trabajos postulados:", error);
        return res.status(500).send({
            message: "Error interno del servidor.",
        });
    }
};


export const traerDatosDashboardWorker = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario?.id;

        const hoy = new Date();
        const diaSemana = hoy.getDay(); // 0=domingo, 1=lunes, ...
        const diffAlLunes = diaSemana === 0 ? 6 : diaSemana - 1;

        const fechaInicioSemana = new Date(hoy);
        fechaInicioSemana.setDate(hoy.getDate() - diffAlLunes);
        fechaInicioSemana.setHours(0, 0, 0, 0);

        const fechaFinSemana = new Date(fechaInicioSemana);
        fechaFinSemana.setDate(fechaInicioSemana.getDate() + 6);
        fechaFinSemana.setHours(23, 59, 59, 999);


        if (!usuarioId) {
            return res.status(401).send({
                message: "Usuario no autenticado"
            });
        }

        const worker = await prisma.worker.findUnique({
            where: {
                usuarioId: Number(usuarioId)
            },
            select: {
                id: true,
                rating: true
            }
        });

        if (!worker) {
            return res.status(404).send({
                message: "Worker no encontrado"
            });
        }

        const fechaInicioMes = new Date();
        fechaInicioMes.setDate(1);
        fechaInicioMes.setHours(0, 0, 0, 0);

        const fechaFinMes = new Date(
            fechaInicioMes.getFullYear(),
            fechaInicioMes.getMonth() + 1,
            0,
            23,
            59,
            59,
            999
        );

        const [trabajosEsteMes, solicitudesCerradasMes, trabajosActivos, trabajosActivosTop3, nuevosTrabajos, postulacionesSemana,
            trabajosAceptadosSemana,
            trabajosCompletadosSemana,
            solicitudesCompletadasSemana] = await Promise.all([
            prisma.solicitudServicio.count({
                where: {
                    postulacionSeleccionada: {
                        workerId: worker.id
                    },
                    estadoId: {in: [4, 5]},
                    fechaFinalizacion: {
                        gte: fechaInicioMes,
                        lte: fechaFinMes
                    }
                }
            }),

            prisma.solicitudServicio.findMany({
                where: {
                    estadoId: {in: [4, 5]},
                    fechaFinalizacion: {
                        gte: fechaInicioMes,
                        lte: fechaFinMes
                    },
                    postulacionSeleccionada: {
                        workerId: worker.id
                    }
                },
                select: {
                    postulacionSeleccionada: {
                        select: {
                            presupuesto: true
                        }
                    }
                }
            }),

            prisma.solicitudServicio.count({
                where: {
                    postulacionSeleccionada: {
                        workerId: worker.id
                    },
                    estadoId: 3
                }
            }),


            // TOP3 TTRABAJOS ACTIVOS DEL WORKER
            prisma.solicitudServicio.findMany({
                where: {
                    estadoId: {in: [2, 3, 4]}, // estado en contacto. en progreso y esperando calificacion respectivamente"
                    postulacionSeleccionada: {
                        worker: {
                            usuarioId: usuarioId
                        }
                    }
                },
                take: 3,
                orderBy: {
                    fechaCreacion: "desc"
                },
                select: {
                    id: true,
                    titulo: true,
                    estadoId: true,
                    fechaCreacion: true,
                    desgloseDireccion: true,
                    postulacionSeleccionada: {
                        select: {
                            id: true,
                            workerId: true,
                            presupuesto: true
                        }
                    },
                    usuario: {
                        select: {
                            nombre: true,
                            apellido: true
                        }
                    }
                }
            }),


            // NUEVOS TRABAJOS EN LA ZONA
            prisma.solicitudServicio.findMany({
                where: {
                    estadoId: 1, // buscando worker
                    postulacionSeleccionada: null,
                    servicio: {
                        serviciosWorker: {
                            some: {
                                workerId: worker.id
                            }
                        }
                    }
                },
                take: 3,
                orderBy: {
                    fechaCreacion: "desc"
                },
                select: {
                    id: true,
                    titulo: true,
                    desgloseDireccion: true,
                    fechaCreacion: true,
                    esUrgente: true
                }
            }),
            // 1) cantidad postulaciones enviadas (semana actual)
            prisma.postulacion.count({
                where: {
                    workerId: worker.id,
                    fechaPostulacion: {
                        gte: fechaInicioSemana,
                        lte: fechaFinSemana
                    }
                }
            }),

            // 2) cantidad trabajos aceptados (estado 3 + postulacion de este worker en esta semana)
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {
                        in: [3, 4, 5]
                    },
                    postulacionSeleccionada: {
                        workerId: worker.id,
                        fechaPostulacion: {
                            gte: fechaInicioSemana,
                            lte: fechaFinSemana
                        }
                    }
                }
            }),

            // 3) cantidad trabajos completados (estado 4 o 5 + finalizados esta semana)
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {in: [4, 5]},
                    fechaFinalizacion: {
                        gte: fechaInicioSemana,
                        lte: fechaFinSemana
                    },
                    postulacionSeleccionada: {
                        workerId: worker.id
                    }
                }
            }),

            // 4) ganancias semanales (mismas condiciones que completados, sumando presupuesto)
            prisma.solicitudServicio.findMany({
                where: {
                    estadoId: {in: [4, 5]},
                    fechaFinalizacion: {
                        gte: fechaInicioSemana,
                        lte: fechaFinSemana
                    },
                    postulacionSeleccionada: {
                        workerId: worker.id
                    }
                },
                select: {
                    postulacionSeleccionada: {
                        select: {
                            presupuesto: true
                        }
                    }
                }
            })
        ]);

        const datosWorker = {
            nombreUsuario: usuario.nombre,
            trabajosCompletados: usuario.worker.trabajosCompletados,
            titulo: usuario.worker.tituloProfesional
        }


        const ganancias = solicitudesCerradasMes.reduce((total, solicitud) => {
            const presupuesto = solicitud.postulacionSeleccionada?.presupuesto ?? 0;
            return total + Number(presupuesto);
        }, 0);

        const datosStats = {
            rating: Number(worker.rating ?? 0),
            trabajosEsteMes,
            ganancias,
            trabajosActivos
        };

        const gananciasSemana = solicitudesCompletadasSemana.reduce((total, solicitud) => {
            const presupuesto = solicitud.postulacionSeleccionada?.presupuesto ?? 0;
            return total + Number(presupuesto);
        }, 0);

        const resumenSemana = {
            postulacionesEnviadas: postulacionesSemana,
            trabajosAceptados: trabajosAceptadosSemana,
            trabajosCompletados: trabajosCompletadosSemana,
            ganancias: gananciasSemana
        };


        return res.status(200).send({
            datosStats,
            trabajosActivosTop3,
            nuevosTrabajos,
            datosWorker,
            resumenSemana
        });

    } catch (e) {
        console.error("Error al traer datos del dashboard del worker:", e);
        return res.status(500).send({
            message: "Error interno del servidor"
        });
    }
};

export const getCalificacionesEnviadasRecibidasWorker = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);
        const workerId = usuario?.worker?.id;

        if (!workerId || isNaN(workerId)) {
            return res.status(400).json({error: "Worker autenticado inválido"});
        }

        // Enviadas por el worker (calificaciones al solicitante)
        const calificacionesEnviadasH = await prisma.calificacionSolicitante.findMany({
            where: {
                solicitudServicio: {
                    postulacionSeleccionada: {
                        workerId: workerId,
                    },
                },
            },
            orderBy: {
                fechaCalificacion: "desc",
            },
            include: {
                solicitudServicio: {
                    select: {
                        id: true,
                        titulo: true,
                        fechaCreacion: true,
                        servicio: {
                            select: {
                                icono: true,
                            },
                        },
                        usuario: {
                            select: {
                                nombre: true,
                                apellido: true,
                                fotoPerfilUsuario: true
                            },
                        },
                    },
                },
            },
        });

        // Recibidas por el worker (calificaciones del solicitante al worker)
        const calificacionesRecibidasH = await prisma.calificacionWorker.findMany({
            where: {
                workerId: workerId,
            },
            orderBy: {
                fechaCalificacion: "desc",
            },
            include: {
                solicitudServicio: {
                    select: {
                        id: true,
                        titulo: true,
                        fechaCreacion: true,
                        servicio: {
                            select: {
                                icono: true,
                            },
                        },
                        usuario: {
                            select: {
                                nombre: true,
                                apellido: true,
                                fotoPerfilUsuario: true
                            },
                        },
                    },
                },
                worker: {
                    select: {
                        fotoPerfilWorker: true,
                        usuario: {
                            select: {
                                nombre: true,
                                apellido: true,
                            },
                        },
                    },
                },
            },
        });

        return res.status(200).json({calificacionesEnviadasH, calificacionesRecibidasH});
    } catch (error) {
        return res.status(500).json({
            error: "Error al obtener calificaciones",
            details: error.message,
        });
    }
};