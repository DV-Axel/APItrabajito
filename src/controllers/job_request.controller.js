import {prisma} from "../data/prisma.js";
import {parseIfString} from "../data/helpers.js";
import {obtenerUsuarioAutenticado} from "../helpers/obtenerUsuarioAutenticado.js";
import {calificarTrabajo} from "../services/job_request.service.js";
import {getCorreoAcuerdoCompletoSolicitante} from "../utils/emailTemplates.js";
import {generarEnvioEmailAcuerdoCompletoSolicitante} from "../helpers/generarEnvioEmailAcuerdoCompletoSolicitante.js";
import {generarEnvioEmailAcuerdoCompletoWorker} from "../helpers/generarEnvioEmailAcuerdoCompletoWorker.js";
import { supabase } from "../config/supabase.js";
import {
    generarEnvioEmailTrabajoFinalizadoSolicitante
} from "../helpers/generarEnvioEmailTrabajoFinalizadoSolicitante.js";
import {
    generarEnvioEmailServicioCompletadoSolicitante
} from "../helpers/generarEnvioEmailServicioCompletadoSolicitante.js";
import {
    generarEnvioEmailSolicitanteConfirmoServicioWorker
} from "../helpers/generarEnvioEmailServicioConfirmadoWorker.js";

//CONTROLADORES NUEVOS
export const getServicios = async (req, res) => {
    try {
        const servicios = await prisma.servicio.findMany({})
        res.status(200).json(servicios);
    } catch (error) {
        console.error("Error al obtener servicios:", error);
        res.status(500).json({error: "Imposible obtener servicios"});
    }
}

export const getPreguntasSerivicio = async (req, res) => {
    try {
        const {id} = req.params;
        if (!id) {
            return res.status(400).json({error: "Falta el parámetro id"});
        }

        const preguntas = await prisma.preguntaServicio.findMany({
            where: {servicioId: Number(id)},
            include: {opciones: true},
            orderBy: {id: "asc"},
        });

        const resultado = preguntas.map((p) => {
            const options = p.opciones?.map((o) => o.valor) ?? [];

            return {
                id: p.id,
                name: p.id,
                label: p.pregunta,
                type: p.tipoInput,
                placeholder: p.ayuda ?? null,
                required: p.esObligatoria, // <- aquí lo exponés al front
                options: options.length > 0 ? options : null,
            };
        });

        return res.status(200).json(resultado);
    } catch (error) {
        console.error("Error al obtener preguntas del servicio:", error);
        return res.status(500).json({error: "Imposible obtener preguntas del servicio"});
    }
};



export const setPublicarServicio = async (req, res) => {
    const uploadedFilePaths = [];

    try {
        console.log("body:", req.body);
        console.log("files:", req.files);

        let {
            servicio,
            titulo,
            descripcion,
            esUrgente,
            preguntasEspecificas,
            desgloseDireccion,
        } = req.body;

        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario?.id;

        // Validaciones básicas
        if (!titulo || !descripcion || !desgloseDireccion || !usuarioId) {
            return res.status(400).json({
                error: "Faltan campos obligatorios (servicio, titulo, descripcion, desgloseDireccion, usuarioId)"
            });
        }

        // Parseos
        const servicioId = Number(servicio);
        const usuarioIdNum = Number(usuarioId);
        const esUrgenteBool = esUrgente === "true" || esUrgente === true;

        try {
            preguntasEspecificas = preguntasEspecificas
                ? JSON.parse(preguntasEspecificas)
                : null;
        } catch {
            return res.status(400).json({
                error: "preguntasEspecificas no es un JSON válido"
            });
        }

        try {
            desgloseDireccion = JSON.parse(desgloseDireccion);
        } catch {
            return res.status(400).json({
                error: "desgloseDireccion no es un JSON válido"
            });
        }

        // Subir fotografías a Supabase Storage
        const fotos = [];

        for (const file of (req.files || [])) {
            const extension = file.originalname
                .split(".")
                .pop()
                .toLowerCase();

            const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

            const filePath = `solicitudes/${usuarioIdNum}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from("job-images")
                .upload(filePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false
                });

            if (uploadError) {
                throw uploadError;
            }

            uploadedFilePaths.push(filePath);

            const { data } = supabase.storage
                .from("job-images")
                .getPublicUrl(filePath);

            fotos.push(data.publicUrl);
        }

        // Crear solicitud e incrementar contador en una transacción
        const solicitud = await prisma.$transaction(async (tx) => {

            const nuevaSolicitud = await tx.solicitudServicio.create({
                data: {
                    titulo,
                    descripcion,
                    esUrgente: esUrgenteBool,
                    preguntasEspeccificas: preguntasEspecificas,
                    fotos,
                    desgloseDireccion,
                    usuario: {
                        connect: { id: usuarioIdNum }
                    },
                    servicio: {
                        connect: { id: servicioId }
                    }
                }
            });

            await tx.usuario.update({
                where: { id: usuarioIdNum },
                data: {
                    trabajosSolicitados: {
                        increment: 1
                    }
                }
            });

            return nuevaSolicitud;
        });

        return res.status(201).json(solicitud);

    } catch (error) {
        console.error("Error al publicar servicio:", error);

        // Eliminar las imágenes subidas si falla la operación
        if (uploadedFilePaths.length > 0) {
            const { error: deleteError } = await supabase.storage
                .from("job-images")
                .remove(uploadedFilePaths);

            if (deleteError) {
                console.error(
                    "Error eliminando imágenes de Storage:",
                    deleteError
                );
            }
        }

        return res.status(500).json({
            error: "Imposible publicar servicio"
        });
    }
};



export const getSolcitudesByUsuarioId = async (req, res) => {
    try {

        const usuarioAutenticado = await obtenerUsuarioAutenticado(req)
        const id = usuarioAutenticado?.id;

        if (!id) {
            return res.status(400).json({error: "Falta el parámetro id"});
        }

        const solicitudes = await prisma.solicitudServicio.findMany({
            where: {usuarioId: Number(id)},
            include: {
                servicio: true,
                estado: true
            },
            orderBy: {fechaCreacion: "desc"}
        });

        return res.status(200).json(solicitudes);
    } catch (error) {
        console.error("Error al obtener solicitudes por usuarioId:", error);
        return res.status(500).json({error: "Imposible obtener solicitudes por usuarioId"});
    }
}

export const getSolicitudBySolcitudId = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({
                error: "Falta el parámetro id",
            });
        }

        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario.id;
        const workerId = usuario?.worker?.id;

        const [solicitud,
            top3Postulaciones] = await Promise.all([

            prisma.solicitudServicio.findUnique({
                where: {
                    id: Number(id),
                },
                include: {
                    servicio: true,
                    estado: true,
                    usuario: true,
                    calificacionesWorker: true,
                    calificacionesSolicitante: true,
                    postulacionSeleccionada: {
                        include: {
                            worker: {
                                include: {
                                    usuario: true
                                }
                            }
                        }
                    }
                },
            }),

            prisma.postulacion.findMany({
                where: {
                    solicitudServicioId: Number(id),
                },
                orderBy: {
                    presupuesto: "asc",
                },
                take: 3,
                include: {
                    worker: {
                        include: {
                            usuario: true,
                        },
                    },
                },
            })


        ])


        if (!solicitud) {
            return res.status(404).json({
                error: "Solicitud no encontrada",
            });
        }

        const esPropietario = solicitud.usuarioId === usuarioId;

        let yaPostulado = false;

        if (workerId) {
            const postulacion = await prisma.postulacion.findFirst({
                where: {
                    workerId,
                    solicitudServicioId: Number(id),
                },
            });

            yaPostulado = !!postulacion;
        }

        return res.status(200).json({
            ...solicitud,
            yaPostulado,
            esPropietario,
            top3Postulaciones
        });
    } catch (error) {
        console.error("Error al obtener solicitud por id:", error);

        return res.status(500).json({
            error: "Error interno del servidor",
        });
    }
};

export const setCancelarSolicitud = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({error: "Falta el parámetro id"});
        }

        const solicitud = await prisma.solicitudServicio.findUnique({
            where: {id: Number(id)}
        });

        if (!solicitud) {
            return res.status(404).json({error: "Solicitud no encontrada"});
        }

        const updatedSolicitud = await prisma.solicitudServicio.update({
            where: {id: Number(id)},
            data: {
                estadoId: 6 // id del estado "cancelada"
            }
        });

        return res.status(200).json({
            message: "Solicitud cancelada correctamente",
            solicitud: updatedSolicitud
        });
    } catch (error) {
        console.error("Error al cancelar solicitud:", error);
        return res.status(500).json({error: "Imposible cancelar solicitud"});
    }
}


export const setActualizarSolicitud = async (req, res) => {
    const uploadedFilePaths = [];

    try {
        const { id } = req.params;

        let {
            servicio,
            titulo,
            descripcion,
            esUrgente,
            preguntasEspeccificas,
            desgloseDireccion,
            servicioId,
            fotosExistentes,
        } = req.body;

        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario?.id;

        if (!id || !Number.isInteger(Number(id))) {
            return res.status(400).json({
                error: "Falta un ID válido en la URL"
            });
        }

        const solicitud = await prisma.solicitudServicio.findUnique({
            where: { id: Number(id) },
        });

        if (!solicitud) {
            return res.status(404).json({
                error: "Solicitud no encontrada"
            });
        }

        // Normalizar esUrgente
        if (typeof esUrgente === "string") {
            esUrgente = esUrgente === "true";
        }

        // Parsear preguntas específicas
        try {
            if (typeof preguntasEspeccificas === "string") {
                preguntasEspeccificas = JSON.parse(preguntasEspeccificas);
            }
        } catch {
            return res.status(400).json({
                error: "preguntasEspeccificas no es un JSON válido"
            });
        }

        // Parsear dirección
        try {
            if (desgloseDireccion && typeof desgloseDireccion === "string") {
                desgloseDireccion = JSON.parse(desgloseDireccion);
            }
        } catch {
            return res.status(400).json({
                error: "desgloseDireccion no es un JSON válido"
            });
        }

        // Determinar qué fotos se conservan
        let fotosConservar;

        if (fotosExistentes === undefined || fotosExistentes === null) {
            fotosConservar = solicitud.fotos || [];
        } else {
            try {
                fotosConservar = typeof fotosExistentes === "string"
                    ? JSON.parse(fotosExistentes)
                    : fotosExistentes;
            } catch {
                return res.status(400).json({
                    error: "fotosExistentes no es un JSON válido"
                });
            }

            if (!Array.isArray(fotosConservar) ||
                !fotosConservar.every(foto => typeof foto === "string")) {
                return res.status(400).json({
                    error: "fotosExistentes debe ser un array de strings"
                });
            }

            // Solo permitir conservar fotos que ya pertenecen a esta solicitud
            if (!fotosConservar.every(foto =>
                (solicitud.fotos || []).includes(foto)
            )) {
                return res.status(400).json({
                    error: "Se intentó conservar una foto que no pertenece a la solicitud"
                });
            }
        }

        // Subir nuevas fotos a Supabase
        const nuevasFotos = [];

        for (const file of (req.files || [])) {
            const extension = file.originalname
                .split(".")
                .pop()
                .toLowerCase();

            const fileName = `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}.${extension}`;

            const filePath = `solicitudes/${id}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from("job-images")
                .upload(filePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false,
                });

            if (uploadError) {
                throw uploadError;
            }

            uploadedFilePaths.push(filePath);

            const { data } = supabase.storage
                .from("job-images")
                .getPublicUrl(filePath);

            nuevasFotos.push(data.publicUrl);
        }

        const todasLasFotos = [
            ...fotosConservar,
            ...nuevasFotos
        ];

        // Preparar actualización
        const data = {
            titulo,
            descripcion,
            esUrgente,
            preguntasEspeccificas,
            desgloseDireccion,
            fotos: todasLasFotos,
        };

        if (usuarioId) {
            data.usuario = {
                connect: { id: Number(usuarioId) }
            };
        }

        const servicioIdFinal = servicioId || servicio;

        if (servicioIdFinal) {
            data.servicio = {
                connect: { id: Number(servicioIdFinal) }
            };
        }

        // Actualizar solicitud
        const updatedSolicitud = await prisma.solicitudServicio.update({
            where: { id: Number(id) },
            data,
        });

        // Identificar fotos eliminadas de la solicitud
        const fotosEliminadas = (solicitud.fotos || []).filter(
            foto => !todasLasFotos.includes(foto)
        );

        // Obtener las rutas de Storage correspondientes
        const storagePrefix =
            "/storage/v1/object/public/job-images/";

        const pathsToDelete = fotosEliminadas
            .filter(foto => {
                try {
                    return new URL(foto).pathname.includes(storagePrefix);
                } catch {
                    return false;
                }
            })
            .map(foto => {
                const pathname = new URL(foto).pathname;
                return decodeURIComponent(
                    pathname.split(storagePrefix)[1]
                );
            })
            .filter(Boolean);

        // Eliminar fotos antiguas de Storage
        if (pathsToDelete.length > 0) {
            const { error: deleteError } = await supabase.storage
                .from("job-images")
                .remove(pathsToDelete);

            if (deleteError) {
                console.error(
                    "Error eliminando fotos antiguas de Supabase:",
                    deleteError
                );
            }
        }

        return res.status(200).json({
            message: "Solicitud actualizada correctamente",
            solicitud: updatedSolicitud,
        });

    } catch (error) {
        console.error("Error al actualizar solicitud:", error);

        // Si falla la actualización, eliminar las fotos nuevas subidas
        if (uploadedFilePaths.length > 0) {
            const { error: deleteError } = await supabase.storage
                .from("job-images")
                .remove(uploadedFilePaths);

            if (deleteError) {
                console.error(
                    "Error eliminando fotos nuevas de Supabase:",
                    deleteError
                );
            }
        }

        return res.status(500).json({
            error: "Imposible actualizar solicitud"
        });
    }
};


// CONTROLADORES VIEJOS
// javascript
export const createJobRequest = async (req, res) => {

    try {
        const {
            serviceKey,
            form,
            address,
            propertyType,
            floor,
            aparmentNumber,
            position,
            userId,
            paymentMethodId
        } = req.body;

        if (!serviceKey || !userId || !paymentMethodId) {
            return res.status(400).json({error: 'Faltan serviceKey, userId o paymentMethodId'});
        }

        // Parsear si vienen como string (form-data)
        const parsedForm = parseIfString(form);
        const parsedAddress = parseIfString(address);
        const parsedPosition = parseIfString(position);

        // Procesar fotos subidas (si llegan como archivos)
        let photos = [];
        if (req.files && req.files.length > 0) {
            let notes = req.body.notes || [];
            if (!Array.isArray(notes)) notes = [notes];

            photos = req.files.map((file, index) => ({
                name: file.originalname,
                url: `/images/jobRequests/${file.filename}`,
                note: notes[index] || ''
            }));
        } else if (req.body.photos) {
            photos = parseIfString(req.body.photos);
        }

        const extraData = {...parsedForm};
        delete extraData.titulo;
        delete extraData.urgencia;
        delete extraData.fecha;
        delete extraData.descripcion;

        const jobRequest = await prisma.jobRequest.create({
            data: {
                // Campos escalares
                title: parsedForm.titulo,
                urgency: parsedForm.urgencia === "si" || parsedForm.urgencia === true,
                jobCreationDate: new Date(),
                date: new Date(parsedForm.fecha),
                description: parsedForm.descripcion,
                address: parsedAddress,
                propertyType: propertyType || req.body.tipoPropiedad,
                floor: floor || req.body.piso,
                aparmentNumber: aparmentNumber || req.body.numeroDepto,
                position: parsedPosition,
                extraData,
                photos,
                // Relaciones requeridas: usar connect
                user: {connect: {id: Number(userId)}},
                status: {connect: {id: 1}}, // si siempre es 1 al crear
                service: {connect: {id: Number(serviceKey)}},
                paymentMethod: {connect: {id: Number(paymentMethodId)}}
            }
        });

        res.status(200).json(jobRequest);
    } catch (error) {
        console.error("Error al crear JobRequest:", error);
        res.status(500).json({error: "Imposible crear JobRequest"});
    }
};


// Obtener todos los JobRequests
export const getAllJobRequests = async (req, res) => {
    try {
        const jobRequests = await prisma.jobRequest.findMany({
            include: {user: true}
        });
        res.json(jobRequests);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


// javascript
export const setMutualAgreement = async (req, res) => {
    try {
        const {id} = req.params;
        const {entidad} = req.body;

        if (!id || !entidad) {
            return res.status(400).json({error: "Faltan parámetros obligatorios"});
        }

        if (entidad !== "user" && entidad !== "worker") {
            return res.status(400).json({error: "Entidad inválida"});
        }

        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)},
            select: {agreementUser: true, agreementWorker: true}
        });

        if (!jobRequest) {
            return res.status(404).json({error: "JobRequest no encontrado"});
        }

        // Calcular nuevos valores según la entidad
        const newAgreementUser = entidad === "user" ? true : jobRequest.agreementUser;
        const newAgreementWorker = entidad === "worker" ? true : jobRequest.agreementWorker;

        const updateData = {
            agreementUser: newAgreementUser,
            agreementWorker: newAgreementWorker
        };

        // Si ambos acuerdos son true, poner statusId a 3 (en progreso)
        if (newAgreementUser && newAgreementWorker) {
            updateData.statusId = 3;
        }

        const updatedJobRequest = await prisma.jobRequest.update({
            where: {id: Number(id)},
            data: updateData
        });

        return res.status(200).json({
            message: 'Acuerdo mutuo registrado correctamente',
            jobRequest: updatedJobRequest
        });
    } catch (error) {
        console.error("Error en setMutualAgreement:", error);
        return res.status(500).json({error: error.message});
    }
};

export const setCancelMutualAgreement = async (req, res) => {
    try {
        const {id} = req.params;
        const {entidad} = req.body;

        if (!id || !entidad) {
            return res.status(400).json({error: "Faltan parámetros obligatorios"});
        }

        let updateData = {};
        if (entidad === "user") {
            updateData.agreementUser = false;
        } else if (entidad === "worker") {
            updateData.agreementWorker = false;
        } else {
            return res.status(400).json({error: "Entidad inválida"});
        }

        const jobRequest = await prisma.jobRequest.update({
            where: {id: Number(id)},
            data: updateData
        });

        res.status(200).json({message: 'Acuerdo mutuo cancelado correctamente', jobRequest});
    } catch (error) {
        res.status(500).json({error: error.message});
    }
}

// javascript
export const setChangeMethodPayment = async (req, res) => {
    try {
        const {id} = req.params;
        const {paymentMethodId} = req.body;

        if (!id || !paymentMethodId) {
            return res.status(400).json({error: "Faltan parámetros obligatorios (id o paymentMethodId)"});
        }

        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)}
        });
        if (!jobRequest) {
            return res.status(404).json({error: "JobRequest no encontrado"});
        }

        const paymentMethod = await prisma.paymentMethod.findUnique({
            where: {id: Number(paymentMethodId)}
        });
        if (!paymentMethod) {
            return res.status(404).json({error: "PaymentMethod no encontrado"});
        }

        const updatedJobRequest = await prisma.jobRequest.update({
            where: {id: Number(id)},
            data: {
                paymentMethod: {connect: {id: Number(paymentMethodId)}}
            },
            include: {paymentMethod: true}
        });

        return res.status(200).json({message: "Método de pago actualizado", jobRequest: updatedJobRequest});
    } catch (error) {
        console.error("Error en setChangeMethodPayment:", error);
        return res.status(500).json({error: error.message});
    }
};


// Obtener un JobRequest por ID
export const getJobRequestById = async (req, res) => {
    try {
        const {id} = req.params;
        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)},
            include: {user: true, service: true, paymentMethod: true}
        });
        if (!jobRequest) {
            return res.status(404).json({error: 'JobRequest no encontrado'});
        }
        res.json(jobRequest);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


// Obtener un JobRequest por el Id del usuario
export const getJobRequestsByUserId = async (req, res) => {
    try {
        const {id} = req.params;

        if (isNaN(id)) {
            return res.status(400).json({message: "El id debe ser un número válido"});
        }

        const jobRequests = await prisma.jobRequest.findMany({
            where: {userId: Number(id)},
            // include: { user: true }
        });
        // if (jobRequests.length <= 0) {
        //     return res.status(404).json({ error: 'JobRequests no encontrados para el usuario'})
        // }
        // res.json(jobRequests);
        return res.status(200).json(jobRequests);
    } catch (error) {
        res.status(500).json({error: error.message});
        //console.log(error);
    }
}

export const setPostulation = async (req, res) => {
    const {idJobRequest, presupuesto, presentacion, requiereVisita, idUser} = req.body;

    try {

        if (!idJobRequest || !presupuesto || !presentacion || !idUser) {
            return res.status(400).json({error: 'Faltan datos obligatorios'});
        }

        // Busca el worker por el idUser
        const worker = await prisma.worker.findUnique({
            where: {userId: Number(idUser)}
        });

        if (!worker) {
            return res.status(404).json({error: 'No se encontró un trabajador para el usuario indicado'});
        }

        // Crea la postulación
        const application = await prisma.application.create({
            data: {
                jobRequestId: Number(idJobRequest),
                workerId: worker.id,
                budget: Number(presupuesto),
                description: presentacion,
                requireVisit: Boolean(requiereVisita)
            }
        });


        res.status(200).json('Postulación recibida');
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


export const checkPostulation = async (req, res) => {
    try {
        const {idUser, idJobRequest} = req.query;

        if (!idUser || !idJobRequest) {
            return res.status(400).json({error: "Faltan parámetros"});
        }

        // Buscar el workerId correspondiente al idUser
        const worker = await prisma.worker.findUnique({
            where: {userId: Number(idUser)}
        });

        if (!worker) {
            return res.status(404).json({error: "El usuario no es un worker"});
        }

        // Buscar si existe una postulación (Application)
        const postulado = await prisma.application.findFirst({
            where: {
                workerId: worker.id,
                jobRequestId: Number(idJobRequest)
            }
        });

        // Devuelve true si existe, false si no
        res.status(200).json({yaPostulado: !!postulado});
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


export const getAplicationsByJobRequestId = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({error: "Falta el parámetro id"});
        }

        const applications = await prisma.application.findMany({
            where: {jobRequestId: Number(id)},
            include: {
                worker: {
                    include: {
                        user: true
                    }
                }
            }
        });

        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


export const getAplicationById = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({error: "Falta el parámetro id"});
        }

        const application = await prisma.application.findUnique({
            where: {id: Number(id)},
            include: {
                worker: {
                    include: {
                        user: true
                    }
                }
            }
        });

        if (!application) {
            return res.status(404).json({error: "Postulación no encontrada"});
        }

        res.status(200).json(application);
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};


export const updateApplicationBudget = async (req, res) => {
    try {
        const {id} = req.params; // id de la Application en la URL
        const {budget} = req.body;

        if (!id || budget === undefined) {
            return res.status(400).json({error: "Faltan parámetros obligatorios (id o budget)"});
        }

        const application = await prisma.application.findUnique({
            where: {id: Number(id)}
        });

        if (!application) {
            return res.status(404).json({error: "Application no encontrada"});
        }

        const finalBudgetValue = Number(budget);
        if (Number.isNaN(finalBudgetValue)) {
            return res.status(400).json({error: "Budget inválido"});
        }

        const updatedApplication = await prisma.application.update({
            where: {id: application.id},
            data: {
                budget: finalBudgetValue
            }
        });

        return res.status(200).json({
            message: "Budget de la aplicación actualizado",
            application: updatedApplication
        });
    } catch (error) {
        console.error("Error en setPresupuestoFinal:", error);
        return res.status(500).json({error: error.message});
    }
};


export const setRateService = async (req, res) => {
    const {id} = req.params;
    let {rating, comment} = req.body;

    try {
        if (!id) return res.status(400).json({error: "Falta el parámetro id"});

        // Normalizar y validar rating
        rating = Number(rating);
        if (Number.isNaN(rating) || rating < 0 || rating > 5) {
            return res.status(400).json({error: "Rating inválido (debe ser número entre 0 y 5)"});
        }

        // Obtener applicationSelectedId desde JobRequest
        const jr = await prisma.jobRequest.findUnique({
            where: {id: Number(id)},
            select: {applicationSelectedId: true}
        });
        if (!jr) return res.status(404).json({error: "JobRequest no encontrado"});
        if (!jr.applicationSelectedId) return res.status(400).json({error: "JobRequest no tiene una aplicación seleccionada"});

        // Obtener workerId desde Application
        const application = await prisma.application.findUnique({
            where: {id: jr.applicationSelectedId},
            select: {workerId: true}
        });
        if (!application) return res.status(404).json({error: "Application seleccionada no encontrada"});

        const workerId = application.workerId;

        // Obtener datos actuales del worker
        const worker = await prisma.worker.findUnique({
            where: {id: workerId},
            select: {rating: true, jobsCompleted: true}
        });
        if (!worker) return res.status(404).json({error: "Worker no encontrado"});

        // Extraer valor numérico seguro del rating (Prisma Decimal)
        const currentRating = worker.rating != null
            ? (typeof worker.rating === 'object' && typeof worker.rating.toNumber === 'function'
                ? worker.rating.toNumber()
                : Number(worker.rating))
            : 0;
        const currentJobs = Number(worker.jobsCompleted || 0);
        const newJobs = currentJobs + 1;
        const newRating = ((currentRating * currentJobs) + rating) / newJobs;

        // Ejecutar actualizaciones en transacción (incluye statusId = 5)
        const [updatedJobRequest, updatedWorker] = await prisma.$transaction([
            prisma.jobRequest.update({
                where: {id: Number(id)},
                data: {
                    userRatingForWorker: rating,
                    userCommentForWorker: comment ?? null,
                    statusId: 5
                }
            }),
            prisma.worker.update({
                where: {id: workerId},
                data: {
                    jobsCompleted: {increment: 1},
                    rating: newRating
                }
            })
        ]);

        return res.status(200).json({
            message: "Calificación registrada",
            jobRequest: updatedJobRequest,
            worker: updatedWorker
        });
    } catch (error) {
        console.error("Error en setRateService:", error);
        return res.status(500).json({error: error.message});
    }
};


export const updateDateJobRequest = async (req, res) => {
    try {
        const {id} = req.params;
        let {date} = req.body;

        if (!id || date === undefined) {
            return res.status(400).json({error: "Faltan parámetros obligatorios (id o date)"});
        }

        // Si el body trae la fecha como stringified JSON, parsearla
        date = parseIfString(date);

        const newDate = new Date(date);
        if (Number.isNaN(newDate.getTime())) {
            return res.status(400).json({error: "Fecha inválida"});
        }

        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)}
        });

        if (!jobRequest) {
            return res.status(404).json({error: "JobRequest no encontrado"});
        }

        const updatedJobRequest = await prisma.jobRequest.update({
            where: {id: jobRequest.id},
            data: {date: newDate}
        });

        return res.status(200).json({message: "Fecha actualizada correctamente", jobRequest: updatedJobRequest});
    } catch (error) {
        console.error("Error en updateDateJobRequest:", error);
        return res.status(500).json({error: error.message});
    }
};

// javascript
export const setFinalBudget = async (req, res) => {
    try {
        const {id} = req.params;
        let {finalBudget} = req.body;

        if (!id || finalBudget === undefined) {
            return res.status(400).json({error: "Faltan parámetros obligatorios (id o finalBudget)"});
        }

        // Manejar casos donde venga como stringified JSON u otros formatos
        finalBudget = parseIfString(finalBudget);

        const finalBudgetValue = Number(finalBudget);
        if (Number.isNaN(finalBudgetValue)) {
            return res.status(400).json({error: "finalBudget inválido"});
        }

        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)}
        });

        if (!jobRequest) {
            return res.status(404).json({error: "JobRequest no encontrado"});
        }

        const updatedJobRequest = await prisma.jobRequest.update({
            where: {id: jobRequest.id},
            data: {
                finalBudget: finalBudgetValue
            }
        });

        return res.status(200).json({message: "FinalBudget actualizado", jobRequest: updatedJobRequest});
    } catch (error) {
        console.error("Error en setFinalBudget:", error);
        return res.status(500).json({error: error.message});
    }
};


// javascript
export const setConfirmJobRequestFinalized = async (req, res) => {
    try {
        const {id} = req.params;
        const {entidad} = req.body;

        if (!id || !entidad) {
            return res.status(400).json({error: "Faltan parámetros obligatorios"});
        }

        if (entidad !== "user" && entidad !== "worker") {
            return res.status(400).json({error: "Entidad inválida"});
        }

        const jobRequest = await prisma.jobRequest.findUnique({
            where: {id: Number(id)},
            select: {workFinishedUser: true, workFinishedWorker: true}
        });

        if (!jobRequest) {
            return res.status(404).json({error: "JobRequest no encontrado"});
        }

        const newWorkFinishedUser = entidad === "user" ? true : jobRequest.workFinishedUser;
        const newWorkFinishedWorker = entidad === "worker" ? true : jobRequest.workFinishedWorker;

        const updateData = {
            workFinishedUser: newWorkFinishedUser,
            workFinishedWorker: newWorkFinishedWorker
        };

        if (newWorkFinishedUser && newWorkFinishedWorker) {
            updateData.statusId = 4;
        }

        const updatedJobRequest = await prisma.jobRequest.update({
            where: {id: Number(id)},
            data: updateData
        });

        return res.status(200).json({
            message: "Confirmación registrada correctamente",
            jobRequest: updatedJobRequest
        });
    } catch (error) {
        console.error("Error en setConfirmJobRequestFinalized:", error);
        return res.status(500).json({error: error.message});
    }
}

export const getTop3Postulaciones = async (req, res) => {
    try {
        const {id} = req.params;

        const solicitudId = Number(id);

        if (!Number.isInteger(solicitudId)) {
            return res.status(400).json({
                error: "El id de la solicitud no es válido",
            });
        }

        const top3Postulaciones = await prisma.postulacion.findMany({
            where: {
                solicitudServicioId: solicitudId,
            },
            orderBy: {
                presupuesto: "asc",
            },
            take: 3,
            include: {
                worker: {
                    include: {
                        usuario: true,
                    },
                },
            },
        });

        return res.status(200).json(top3Postulaciones);
    } catch (error) {
        console.error("Error al obtener top 3 postulaciones:", error);

        return res.status(500).json({
            error: "Imposible obtener top 3 postulaciones",
        });
    }
};

export const getPostulacionesBySolicitudId = async (req, res) => {
    try {
        const {idSolicitud} = req.params;

        console.log("req.params:", req.params);
        console.log("idSolicitud:", idSolicitud);

        if (!idSolicitud) {
            return res.status(400).json({
                message: "Falta el parámetro idSolicitud",
            });
        }

        const solicitud = await prisma.solicitudServicio.findUnique({
            where: {
                id: Number(idSolicitud),
            },
            select: {
                id: true,
                titulo: true,
                descripcion: true,
                servicio: {
                    select: {
                        id: true,
                        nombre: true,
                    },
                },
                postulaciones: {
                    orderBy: {
                        fechaPostulacion: "desc",
                    },
                    include: {
                        worker: {
                            include: {
                                usuario: true,
                            },
                        },
                        estado: true,
                    },
                },
            },
        });

        if (!solicitud) {
            return res.status(404).json({
                message: "Solicitud no encontrada",
            });
        }

        return res.status(200).json({
            solicitud: {
                id: solicitud.id,
                titulo: solicitud.titulo,
                descripcion: solicitud.descripcion,
                servicio: solicitud.servicio,
            },
            postulaciones: solicitud.postulaciones,
        });

    } catch (error) {
        console.error("Error al obtener postulaciones:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
};


export const getPostulacionById = async (req, res) => {
    try {
        const {idSolicitud, idPostulacion} = req.params;

        if (!idSolicitud || !idPostulacion) {
            return res.status(400).json({
                message: "Faltan los parámetros idSolicitud o idPostulacion",
            });
        }

        const postulacion = await prisma.postulacion.findUnique({
            where: {
                id: Number(idPostulacion),
                solicitudServicioId: Number(idSolicitud)
            },
            include: {
                worker: {
                    include: {
                        usuario: true,
                    },
                },
                estado: true,
                solicitudServicio: {
                    include: {
                        servicio: true
                    }
                }
            },
        });

        if (!postulacion) {
            return res.status(404).json({
                message: "Postulación no encontrada",
            });
        }

        return res.status(200).json(postulacion)
    } catch (error) {
        console.error("Error al obtener postulacion por id:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
};

export const setSeleccionarPostulacion = async (req, res) => {
    try {
        const {idSolicitud, idPostulacion} = req.body;
        const usuario = await obtenerUsuarioAutenticado(req);

        if (!idSolicitud || !idPostulacion) {
            return res.status(400).json({
                message: "Faltan datos obligatorios",
            });
        }

        const solicitud = await prisma.solicitudServicio.findFirst({
            where: {
                id: Number(idSolicitud),
                usuarioId: usuario.id,
            },
        });

        if (!solicitud) {
            return res.status(404).json({
                message: "Solicitud no encontrada",
            });
        }

        const postulacion = await prisma.postulacion.findFirst({
            where: {
                id: Number(idPostulacion),
                solicitudServicioId: Number(idSolicitud),
            },
        });

        if (!postulacion) {
            return res.status(404).json({
                message: "Postulación no encontrada",
            });
        }

        const postulacionSeleccionada = await prisma.postulacion.update({
            where: {
                id: Number(idPostulacion),
            },
            data: {
                estadoId: 13,
            },
        });

        // TODO: HACER LA LOGICA DE ENVIO DE EMAIL

        const cambiarEstadoSolicitud = await prisma.solicitudServicio.update({
            where: {
                id: Number(idSolicitud)
            },
            data: {
                estadoId: 2,
                postulacionSeleccionadaId: Number(idPostulacion),
            }
        })

        return res.status(200).json({
            message: "Profesional seleccionado correctamente",
            postulacion: postulacionSeleccionada,
        });
    } catch (error) {
        console.error("Error al seleccionar postulación:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
};


export const setConfirmacionRequester = async (req, res) => {
    try {
        const {idSolicitud, idPostulacion} = req.body;

        if (!idSolicitud || !idPostulacion) {
            return res.status(400).json({
                message: "Falta idSolicitud o idPostulacion",
            });
        }

        const usuario = await obtenerUsuarioAutenticado(req);

        if (!usuario) {
            return res.status(401).json({
                message: "Usuario no autenticado",
            });
        }

        const solicitud = await prisma.solicitudServicio.findFirst({
            where: {
                id: Number(idSolicitud),
                usuarioId: usuario.id,
                postulacionSeleccionadaId: Number(idPostulacion),
            },
            select: {
                id: true,
                acuerdoRequester: true,
                acuerdoWorker: true,
                postulacionSeleccionadaId: true,
            },
        });

        if (!solicitud) {
            return res.status(404).json({
                message:
                    "Solicitud no encontrada, no pertenece al usuario o la postulación no es la seleccionada",
            });
        }

        if (solicitud.acuerdoRequester) {
            return res.status(200).json({
                message: "El requester ya había confirmado el acuerdo",
                acuerdoRequester: true,
                acuerdoWorker: solicitud.acuerdoWorker,
                acuerdoCompleto: solicitud.acuerdoWorker,
            });
        }

        const solicitudActualizada =
            await prisma.solicitudServicio.update({
                where: {
                    id: solicitud.id,
                },
                data: {
                    acuerdoRequester: true,
                },
                select: {
                    id: true,
                    acuerdoRequester: true,
                    acuerdoWorker: true,
                },
            });

        const acuerdoCompleto =
            solicitudActualizada.acuerdoRequester &&
            solicitudActualizada.acuerdoWorker;

        if (acuerdoCompleto) {
            await prisma.solicitudServicio.update({
                where: {id: solicitud.id},
                data: {estadoId: 3},
            });
            await generarEnvioEmailAcuerdoCompletoSolicitante({solicitudId: solicitud.id});
            await generarEnvioEmailAcuerdoCompletoWorker({solicitudId: solicitud.id});

        }

        return res.status(200).json({
            message: acuerdoCompleto
                ? "Acuerdo confirmado por ambas partes"
                : "Acuerdo del requester confirmado",
            solicitud: solicitudActualizada,
            acuerdoCompleto,
        });
    } catch (error) {
        console.error("Error al confirmar acuerdo requester:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
};

export const setConfirmacionWorker = async (req, res) => {
    try {
        console.log(req.body)
        const {idSolicitud, idPostulacion} = req.body;

        if (!idSolicitud || !idPostulacion) {
            return res.status(400).json({message: "Falta idSolicitud o idPostulacion"});
        }

        const usuario = await obtenerUsuarioAutenticado(req);

        if (!usuario) {
            return res.status(401).json({message: "Usuario no autenticado"});
        }

        const postulacion = await prisma.postulacion.findFirst({
            where: {
                id: Number(idPostulacion),
                workerId: Number(usuario.worker.id),
                solicitudServicioId: Number(idSolicitud)
            }
        })

        if (!postulacion) {
            return res.status(404).json({message: "Postulación no encontrada o no pertenece al worker"});
        }

        const solicitud = await prisma.solicitudServicio.findFirst({
            where: {
                id: Number(idSolicitud),
                postulacionSeleccionadaId: Number(idPostulacion),
            },
            select: {
                id: true,
                acuerdoRequester: true,
                acuerdoWorker: true,
                postulacionSeleccionadaId: true,
            },
        });

        if (!solicitud) {
            return res.status(404).json({
                message:
                    "Solicitud no encontrada, no pertenece al usuario o la postulación no es la seleccionada",
            });
        }

        if (solicitud.acuerdoWorker) {
            return res.status(200).json({
                message: "El worker ya había confirmado el acuerdo"
            });
        }

        const solicitudActualizada =
            await prisma.solicitudServicio.update({
                where: {
                    id: solicitud.id,
                },
                data: {
                    acuerdoWorker: true,
                },
                select: {
                    id: true,
                    acuerdoRequester: true,
                    acuerdoWorker: true,
                },
            });


        const acuerdoCompleto =
            solicitudActualizada.acuerdoRequester &&
            solicitudActualizada.acuerdoWorker;

        if (acuerdoCompleto) {
            await prisma.solicitudServicio.update({
                where: {
                    id: solicitud.id
                },
                data: {
                    estadoId: 3
                }
            });

            await generarEnvioEmailAcuerdoCompletoSolicitante({solicitudId: solicitud.id});
            await generarEnvioEmailAcuerdoCompletoWorker({solicitudId: solicitud.id});
        }

        return res.status(200).json({
            message: acuerdoCompleto
                ? "Acuerdo confirmado por ambas partes"
                : "Acuerdo del worker confirmado",
            solicitud: solicitudActualizada,
            acuerdoCompleto,
        });

    } catch (error) {
        console.error("Error al confirmar acuerdo worker:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
}

export const setConfirmacionTrabajoFinalizado = async (req, res) => {
    try {
        const {solicitudId, entidad} = req.body;

        if (!solicitudId || !entidad) {
            return res.status(400).json({
                message: "Faltan parámetros obligatorios",
            });
        }

        if (entidad !== "requester" && entidad !== "worker") {
            return res.status(400).json({
                message: "Entidad inválida",
            });
        }

        const solicitud = await prisma.solicitudServicio.findUnique({
            where: {
                id: Number(solicitudId)
            },
            select: {
                id: true,
                usuarioId: true,
                finalizadoRequester: true,
                finalizadoWorker: true,
                postulacionSeleccionada: {
                    select: {
                        worker: {
                            select: {
                                id: true
                            }
                        }
                    }
                }
            }
        });

        if (!solicitud) {
            return res.status(404).json({
                message: "Solicitud no encontrada",
            });
        }

        const alreadyCompletedByBoth = solicitud.finalizadoRequester && solicitud.finalizadoWorker;
        const newFinalizadoRequester = entidad === "requester" ? true : solicitud.finalizadoRequester;
        const newFinalizadoWorker = entidad === "worker" ? true : solicitud.finalizadoWorker;
        const nowCompletedByBoth = newFinalizadoRequester && newFinalizadoWorker;

        const updateData = {
            finalizadoRequester: newFinalizadoRequester,
            finalizadoWorker: newFinalizadoWorker
        };

        if (updateData.finalizadoWorker) {
            //envio correo al solicitante para que confirme que el worker realizo el trabajo.
            await generarEnvioEmailTrabajoFinalizadoSolicitante({solicitudId: solicitud.id});
        }

        if (nowCompletedByBoth) {
            updateData.estadoId = 5;
            updateData.fechaFinalizacion = new Date();

            if (!alreadyCompletedByBoth && solicitud.postulacionSeleccionada?.worker?.id) {
                await prisma.worker.update({
                    where: {id: solicitud.postulacionSeleccionada.worker.id},
                    data: {
                        trabajosCompletados: {increment: 1}
                    }
                });

                await prisma.usuario.update({
                    where: {id: solicitud.usuarioId},
                    data: {
                        trabajosSolicitados: {increment: 1}
                    }
                });
            }

            await generarEnvioEmailSolicitanteConfirmoServicioWorker({solicitudId: solicitud.id});
            await generarEnvioEmailServicioCompletadoSolicitante({solicitudId: solicitud.id});


        }

        const solicitudActualizada = await prisma.solicitudServicio.update({
            where: {
                id: Number(solicitudId)
            },
            data: updateData
        });

        return res.status(200).json({
            message: "Confirmación de trabajo finalizado registrada correctamente",
            solicitud: solicitudActualizada
        });

    } catch (error) {
        console.error("Error al confirmar trabajo finalizado:", error);

        return res.status(500).json({
            message: "Error interno del servidor",
        });
    }
};

export const setCalificacionTrabajo = async (req, res) => {
    try {
        const {
            solicitudId,
            entidad,
            postulacionSeleccionadaId,
            calificacion,
            descripcion,
        } = req.body;

        if (
            !solicitudId ||
            !entidad ||
            !postulacionSeleccionadaId ||
            calificacion === undefined
        ) {
            return res.status(400).json({
                message: "Faltan parámetros obligatorios",
            });
        }

        if (entidad !== "requester" && entidad !== "worker") {
            return res.status(400).json({
                message: "Entidad inválida",
            });
        }

        const resultado = await calificarTrabajo({
            solicitudId: Number(solicitudId),
            entidad,
            postulacionSeleccionadaId: Number(postulacionSeleccionadaId),
            calificacion: Number(calificacion),
            descripcion,
            usuario: req.user,
        });

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al calificar trabajo:", error);

        return res.status(500).json({
            message: error.message || "Error interno del servidor",
        });
    }
};