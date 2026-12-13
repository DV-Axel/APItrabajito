import {prisma} from "../data/prisma.js";
import {parseIfString} from "../data/helpers.js";
import {envioCorreoTokenSponsor} from "../data/envioCorreoTokenSponsor.js";
import bcrypt from "bcrypt";
import {verifyToken, generateToken} from "../utils/jwt.js";
import {envioCorreoResetPasswordSponsor} from "../data/envioCorreoResetPasswordSponsor.js";
import {obtenerSponsorAutenticado} from "../helpers/obtenerSponsorAutenticado.js";
import {obtenerWorkersAsociadosSponsor} from "../helpers/obtenerWorkersAsociadosSponsor.js";
import {getDatosGraficoTrabajosMensualesWorkersId} from "../helpers/getDatosGraficoTrabajosMensualesWorkersId.js";
import { supabase } from "../config/supabase.js";


export const registrarSponsor = async (req, res) => {
    let uploadedFilePath = null;
    let sponsorCreadoEnDB = false;

    try {
        const {
            razonSocial,
            nombreComercial,
            tipoDocumento,
            numeroDocumento,
            rubros,
            sitioWeb,
            emailEmpresa,
            telefonoEmpresa,
            calleEmpresa,
            numeroCalleEmpresa,
            pisoEmpresa,
            oficinaEmpresa,
            codigoPostalEmpresa,
            localidadEmpresa,
            partidoEmpresa,
            provinciaEmpresa,
            representante,
            password,
        } = req.body;

        // Validaciones mínimas
        if (!emailEmpresa || !password || !razonSocial || !nombreComercial) {
            return res.status(400).json({
                code: "FALTAN_CAMPOS_OBLIGATORIOS",
                message: "Faltan campos obligatorios (emailEmpresa, password, razonSocial, nombreComercial).",
            });
        }

        if (!sitioWeb || !telefonoEmpresa || !calleEmpresa || !codigoPostalEmpresa || !localidadEmpresa || !partidoEmpresa || !provinciaEmpresa) {
            return res.status(400).json({
                code: "FALTAN_CAMPOS_OBLIGATORIOS",
                message: "Faltan campos obligatorios del domicilio o contacto.",
            });
        }

        // Validar sponsor existente
        const existeSponsor = await prisma.sponsor.findUnique({
            where: { emailEmpresa },
        });

        if (existeSponsor) {
            return res.status(400).json({
                code: "EMAIL_DUPLICADO",
                message: "El email ya está registrado",
            });
        }

        // numeroCalleEmpresa
        const numeroCalleParsed = Number(numeroCalleEmpresa);

        if (!numeroCalleEmpresa || Number.isNaN(numeroCalleParsed)) {
            return res.status(400).json({
                code: "NUMERO_CALLE_INVALIDO",
                message: "numeroCalleEmpresa inválido",
            });
        }

        // representante
        const representanteParsed = parseIfString(representante);

        if (
            representanteParsed === undefined ||
            representanteParsed === null ||
            typeof representanteParsed !== "object" ||
            Array.isArray(representanteParsed)
        ) {
            return res.status(400).json({
                code: "REPRESENTANTE_INVALIDO",
                message: "representante es requerido y debe ser un JSON válido",
            });
        }

        // rubros
        const rubrosParsed = parseIfString(rubros) ?? [];
        const rubrosArray = Array.isArray(rubrosParsed) ? rubrosParsed : [rubrosParsed];

        const servicioIds = rubrosArray
            .map((x) => Number(x))
            .filter((n) => Number.isInteger(n) && n > 0);

        if (servicioIds.length === 0) {
            return res.status(400).json({
                code: "RUBROS_INVALIDOS",
                message: "Debes seleccionar al menos un rubro/servicio",
            });
        }

        // Hash password
        const passwordHasheada = await bcrypt.hash(password, 10);

        // Foto predeterminada
        let fotoPerfilPath = "/images/profilePictureSponsor/avatar-default-sponsor.png";

        // Subir logo a Supabase si se recibió uno
        const logoEmpresaFile = req.files?.logoEmpresa?.[0];

        if (logoEmpresaFile) {
            const extension = logoEmpresaFile.originalname
                .split(".")
                .pop()
                .toLowerCase();

            const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
            uploadedFilePath = `sponsors/${Date.now()}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from("profile-images")
                .upload(uploadedFilePath, logoEmpresaFile.buffer, {
                    contentType: logoEmpresaFile.mimetype,
                    upsert: false,
                });

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage
                .from("profile-images")
                .getPublicUrl(uploadedFilePath);

            fotoPerfilPath = data.publicUrl;
        }

        // Crear sponsor y rubros en una transacción
        const sponsorCreado = await prisma.$transaction(async (tx) => {
            const sponsor = await tx.sponsor.create({
                data: {
                    razonSocial,
                    nombreComercial,
                    tipoDocumento,
                    numeroDocumento: String(numeroDocumento),
                    sitioWeb,
                    emailEmpresa,
                    telefonoEmpresa,
                    calle: calleEmpresa,
                    numeroCalle: numeroCalleParsed,
                    piso: pisoEmpresa || null,
                    oficina: oficinaEmpresa || null,
                    codigoPostal: codigoPostalEmpresa,
                    localidad: localidadEmpresa,
                    partido: partidoEmpresa,
                    provincia: provinciaEmpresa,
                    representante: representanteParsed,
                    password: passwordHasheada,
                    fotoPerfilSponsor: fotoPerfilPath,
                },
            });

            await tx.sponsorServicio.createMany({
                data: servicioIds.map((servicioId) => ({
                    sponsorId: sponsor.id,
                    servicioId,
                })),
                skipDuplicates: true,
            });

            return sponsor;
        });

        sponsorCreadoEnDB = true;

        // Enviar correo de verificación
        const { token, confirmURL } = await envioCorreoTokenSponsor({
            id: sponsorCreado.id,
            email: sponsorCreado.emailEmpresa,
            nombre: sponsorCreado.nombreComercial,
            motivo: "registro",
        }, "1d");

        // No registrar el token en los logs
        console.log("Correo de verificación enviado al sponsor:", sponsorCreado.emailEmpresa);

        return res.status(200).json({
            message: "Sponsor registrado correctamente",
            sponsorId: sponsorCreado.id,
        });

    } catch (error) {
        console.error("Error al registrar sponsor:", error);

        // Si el registro en DB no llegó a completarse, eliminar el logo subido
        if (uploadedFilePath && !sponsorCreadoEnDB) {
            const { error: deleteError } = await supabase.storage
                .from("profile-images")
                .remove([uploadedFilePath]);

            if (deleteError) {
                console.error("Error eliminando logo de Supabase:", deleteError);
            }
        }

        return res.status(500).json({
            message: "Error interno al registrar sponsor",
        });
    }
};

export const reenviarConfirmacion = async (req, res) => {
    try {
        const {sponsorId} = req.body;

        if (!sponsorId) {
            return res.status(400).json({
                message: "Falta el sponsorId en el cuerpo de la solicitud"
            });
        }

        const SponsorIdNumber = Number(sponsorId);
        if (Number.isNaN(SponsorIdNumber) || SponsorIdNumber <= 0) {
            return res.status(400).json({
                message: "El sponsorId debe ser un número entero positivo"
            });
        }

        const sponsor = await prisma.sponsor.findUnique({
            where: {id: SponsorIdNumber},
        });

        if (!sponsor) {
            return res.status(404).json({message: "Sponsor no encontrado"});
        }

        if (sponsor.cuentaVerificada) {
            return res.status(400).json({message: "El sponsor ya ha confirmado su email"});
        }

        const {token, confirmURL} = await envioCorreoTokenSponsor({
            id: sponsor.id,
            email: sponsor.emailEmpresa,
            nombre: sponsor.nombreComercial,
            motivo: "reenvio"
        }, "1d");


        return res.status(200).json({message: "Correo reenviado correctamente"});
    } catch (error) {
        console.error("Error al reenviar confirmación:", error);
        return res.status(500).json({message: "Error interno al reenviar confirmación"});
    }
}

export const confirmarCuenta = async (req, res) => {
    const {token} = req.query;
    console.log("confirmar-cuenta query:", req.query);

    if (!token) {
        return res.status(400).json({
            message: "Token no proporcionado",
            code: "TOKEN_NOPROPORCIONADO",
        });
    }

    try {
        const decoded = verifyToken(token);
        const sponsorId = decoded.sponsorId;

        const sponsor = await prisma.sponsor.findUnique({
            where: {id: sponsorId},
            include: {tokenVerificacionCorreoSponsor: true},
        });

        if (!sponsor) {
            return res
                .status(404)
                .json({message: "Sponsor no encontrado", code: "SPONSOR_NOENCONTRADO"});
        }

        if (sponsor.cuentaVerificada) {
            return res.status(400).json({
                message: "El sponsor ya fue confirmado",
                code: "SPONSOR_YACONFIRMADO",
            });
        }

        const emailToken = sponsor.tokenVerificacionCorreoSponsor;
        if (!emailToken) {
            return res.status(400).json({
                message: "No se encontró token de verificación",
                code: "TOKEN_NOENCONTRADO_DB",
            });
        }

        if (emailToken.fechaExpiracion < new Date()) {
            return res.status(400).json({
                message: "El token ha expirado",
                code: "TOKEN_EXPIRADO",
            });
        }

        console.log('pase validaciones')

        const actualizarCuentaVerificada = await prisma.sponsor.update({
            where: {id: sponsorId},
            data: {cuentaVerificada: true},
        });

        return res.status(200).json({
            message: "Correo confirmado correctamente",
            actualizarCuentaVerificada,
        });
    } catch (error) {
        console.error("confirmarCuenta error:", error);
    }
};


export const contraseñaOlvidada = async (req, res) => {
    const {email} = req.body;

    try {
        const sponsor = await prisma.sponsor.findUnique({where: {emailEmpresa: email}});
        if (!sponsor) {
            return res.status(400).json({message: "Sponsor no encontrado"});
        }

        await envioCorreoResetPasswordSponsor(
            {
                id: sponsor.id,
                email: sponsor.emailEmpresa,
                nombre: sponsor.nombre,
            },
            "30m"
        );


        return res.status(200).json({message: "Correo de recuperación enviado"});
    } catch (error) {
        console.error("contraseñaOlvidada error:", error);
        return res.status(500).json({
            message: "Error al solicitar recuperar contraseña",
            error: error.message,
        });
    }

}

export const cambiarContrasenia = async (req, res) => {
    const {token} = req.query;
    const {newPassword, confirmPassword} = req.body;

    try {
        const decoded = verifyToken(token);
        const sponsorId = decoded.sponsorId;

        if (newPassword !== confirmPassword) {
            return res.status(400).json({message: "Las contraseñas no coinciden"});
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.sponsor.update({
            where: {id: sponsorId},
            data: {password: hashedPassword},
        });

        return res.status(200).json({message: "Contraseña restablecida correctamente"});
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Token expirado",
                code: "TOKEN_EXPIRED",
            });
        }

        return res.status(400).json({
            message: "Token inválido o error al cambiar contraseña",
            code: "TOKEN_INVALID",
            error: error.message,
        });
    }
};

export const loginSponsor = async (req, res) => {
    const {email, password} = req.body;


    try {
        const sponsor = await prisma.sponsor.findUnique({where: {emailEmpresa: email}});

        if (!sponsor) {
            return res.status(400).json({message: "Sponsor no encontrado"});
        }

        if (!sponsor.cuentaVerificada) {
            return res.status(400).json({message: "El email del sponsor no ha sido verificado"});
        }

        const isMatch = await bcrypt.compare(password, sponsor.password);
        if (!isMatch) {
            return res.status(400).json({message: "Contraseña incorrecta"});
        }

        const token = generateToken({sponsorId: sponsor.id}, "2h");


        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("token_sponsor", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 1000 * 60 * 60 * 24
        });


        return res.status(200).json({message: "Login exitoso",});
    } catch (error) {
        console.error("loginSponsor error:", error);
        return res.status(500).json({message: "Error interno al iniciar sesión"});
    }
}

export const extraerDatosSponsor = async (req, res) => {
    const token = req.cookies.token_sponsor;


    if (!token) return res.status(401).json({message: "No esta autenticado."})

    try {
        const decoded = verifyToken(token);

        const sponsor = await prisma.sponsor.findUnique({
            where: {id: decoded.sponsorId}, // <-- usa sponsorId
            select: {
                id: true,
                emailEmpresa: true,
                nombreComercial: true,
                fotoPerfilSponsor: true
            }
        })

        if (!sponsor) {
            return res.status(404).json({message: "Sponsor no encontrado"});
        }

        res.json({user: sponsor});
    } catch (error) {
        console.error("extraerDatosSponsor error:", error);
        return res.status(401).json({message: "Token inválido o error al extraer datos"});
    }
}

export const perfilSponsor = async (req, res) => {
    try {
        const sponsorAutenticado = await obtenerSponsorAutenticado(req);
        const sponsorId = sponsorAutenticado?.id;

        if (isNaN(sponsorId)) {
            return res.status(400).json({message: "ID inválido"});
        }

        const sponsor = await prisma.sponsor.findUnique({
            where: {id: sponsorId},
            include: {
                sponsorServicios: {include: {servicio: true}},
                sponsorWorkers: {
                    include: {
                        worker: {select: {id: true, rating: true, trabajosCompletados: true}},
                        estado: {select: {nombre: true}}
                    }
                }
            }
        });

        if (!sponsor) {
            return res.status(404).json({message: "Sponsor no encontrado"});
        }

        const sponsorWorkers = sponsor.sponsorWorkers ?? [];
        const workerIds = sponsorWorkers.map(sw => sw.workerId);

        const trabajadoresActivos = sponsorWorkers.filter(sw =>
            sw.estado?.nombre === "WORKER_ACTIVO"
        ).length;

        const trabajosCompletados = sponsorWorkers.reduce(
            (acc, sw) => acc + (sw.worker?.trabajosCompletados ?? 0),
            0
        );

        const calificacionPromedio =
            sponsorWorkers.length > 0
                ? sponsorWorkers.reduce((acc, sw) => acc + (sw.worker?.rating ?? 0), 0) / sponsorWorkers.length
                : 0;

        // Solicitudes asociadas a workers de este sponsor (cuando fueron seleccionados)
        const solicitudes = workerIds.length
            ? await prisma.solicitudServicio.findMany({
                where: {
                    postulacionSeleccionada: {
                        workerId: {in: workerIds}
                    }
                },
                select: {
                    id: true,
                    finalizadoWorker: true,
                    finalizadoRequester: true
                }
            })
            : [];

        const trabajosTotales = solicitudes.length;
        const trabajosFinalizados = solicitudes.filter(
            s => s.finalizadoWorker && s.finalizadoRequester
        ).length;

        const tasaFinalizacion =
            trabajosTotales > 0 ? (trabajosFinalizados / trabajosTotales) * 100 : 0;

        const fechaRegistro = new Date(sponsor.fechaRegistro);
        const hoy = new Date();
        const mesesComoSponsor =
            (hoy.getFullYear() - fechaRegistro.getFullYear()) * 12 +
            (hoy.getMonth() - fechaRegistro.getMonth());

        return res.status(200).json({
            ...sponsor,
            resumen: {
                trabajadoresActivos,
                trabajosCompletados,
                calificacionPromedio: Number(calificacionPromedio.toFixed(2)),
                tasaFinalizacion: Number(tasaFinalizacion.toFixed(2)),
                mesesComoSponsor
            }
        });
    } catch (error) {
        console.error("perfilSponsor error:", error);
        return res.status(500).json({message: "Error interno"});
    }
};


export const actualizarPerfilSponsor = async (req, res) => {
    try {
        const {id} = req.params;

        const {
            nombreComercial,
            provincia,
            partido,
            numeroCalle,
            sitioWeb,
            emailEmpresa,
            telefonoEmpresa,
            calle,
            piso,
            oficina,
            localidad,
            codigoPostal,
            representante
        } = req.body;


        if (!nombreComercial || !provincia || !partido || !numeroCalle || !emailEmpresa || !telefonoEmpresa || !calle || !codigoPostal || !representante) {
            return res.status(400).json({message: "Faltan datos obligatorios"});
        }

        // Validar que el sponsor exista
        const sponsor = await prisma.sponsor.findUnique({where: {id: Number(id)}});
        if (!sponsor) {
            return res.status(404).json({message: "Sponsor no encontrado"});
        }

        // Actualizar datos
        const sponsorActualizado = await prisma.sponsor.update({
            where: {id: Number(id)},
            data: {
                nombreComercial,
                numeroCalle: Number(numeroCalle),
                sitioWeb,
                partido,
                emailEmpresa,
                telefonoEmpresa,
                calle,
                piso: piso || null,
                provincia,
                oficina: oficina || null,
                localidad,
                codigoPostal,
                representante // se guarda como JSON
            }
        });

        return res.status(200).json({
            message: "Perfil actualizado correctamente",
            sponsor: sponsorActualizado
        });
    } catch (error) {
        console.error("actualizarPerfilSponsor error:", error);
        return res.status(500).json({message: "Error interno"});
    }
};


export const busquedaSponsorPorIdentificacion = async (req, res) => {
    try {
        const {
            tipoIdentificacion,
            cuitEmpresa,
            nombreEmpresa
        } = req.query

        let sponsor = null

        if (tipoIdentificacion === "cuit") {
            sponsor = await prisma.sponsor.findFirst({
                where: {
                    numeroDocumento: cuitEmpresa
                }
            })
        }

        if (tipoIdentificacion === "nombre") {
            sponsor = await prisma.sponsor.findFirst({
                where: {
                    nombreComercial: {
                        contains: nombreEmpresa,
                        mode: "insensitive"
                    }
                }
            })
        }

        if (!sponsor) {
            return res.status(404).send({
                message: "No se encontró un sponsor con esos datos"
            })
        }

        return res.status(200).send(sponsor)

    } catch (error) {
        console.log(error)

        return res.status(500).send({
            message: "Error interno del servidor"
        })
    }
}


export const pendientesSponsoreo = async (req, res) => {
    try {
        const sponsorAutenticado = await obtenerSponsorAutenticado(req);
        const id = sponsorAutenticado?.id

        // Validaciones
        if (!id) {
            return res.status(400).send({
                message:
                    "No se esta enviando id del sponsor"
            })
        }

        const solicitudesSponsoreo =
            await prisma.sponsor_worker.findMany({
                where: {
                    sponsorId: Number(id),
                },

                include: {
                    worker: {
                        select: {
                            id: true,
                            tituloProfesional: true,
                            descripcionProfesional: true,
                            fotoPerfilWorker: true,
                            rating: true,
                            trabajosCompletados: true,
                            fechaRegistroWorker: true,

                            usuario: {
                                select: {
                                    id: true,
                                    nombre: true,
                                    apellido: true,
                                    email: true,
                                    telefono: true,
                                    fotoPerfilUsuario: true,
                                    partido: true,
                                    provincia: true
                                }
                            },

                            // Servicios del worker
                            serviciosWorker: {
                                select: {
                                    id: true,
                                    tieneCertificacion: true,
                                    estaActivo: true,
                                    fechaRegistro: true,

                                    servicio: {
                                        select: {
                                            id: true,
                                            nombre: true,
                                            icono: true,
                                            color: true
                                        }
                                    }
                                }
                            }
                        }
                    },

                    estado: {
                        select: {
                            id: true,
                            nombre: true
                        }
                    }
                }
            })

        return res
            .status(200)
            .send(solicitudesSponsoreo || [])

    } catch (error) {
        console.log(error)

        return res.status(500).send({
            message:
                "Error interno del servidor"
        })
    }
}


export const datosHeaderSponsor = async (req, res) => {
    try {
        const sponsorLogeado = await obtenerSponsorAutenticado(req);
        const sponsorId = Number(sponsorLogeado?.id);

        if (!sponsorId || Number.isNaN(sponsorId)) {
            return res.status(400).send({
                error: "ID de sponsor inválido",
            });
        }

        const [sponsor, workersActivos, pendientesSponsoreo] =
            await Promise.all([
                prisma.sponsor.findUnique({
                    where: {
                        id: sponsorId,
                    },

                    select: {
                        id: true,
                        fotoPerfilSponsor: true,
                        razonSocial: true,
                        nombreComercial: true,
                    },
                }),

                prisma.sponsor_worker.count({
                    where: {
                        sponsorId,
                        estadoId: 8,
                    },
                }),

                prisma.sponsor_worker.count({
                    where: {
                        sponsorId,
                        estadoId: 7,
                    },
                }),
            ]);

        if (!sponsor) {
            return res.status(404).send({
                error: "Sponsor no encontrado",
            });
        }

        return res.status(200).send({
            ...sponsor,
            workersActivos,
            pendientesSponsoreo,
        });
    } catch (error) {
        console.error("datosHeaderSponsor error:", error);

        return res.status(500).send({
            error: "Error interno del servidor",
        });
    }
};

export const decisionSponsoreo = async (req, res) => {
    try {
        const idSolicitudSponsoreo = Number(req.params.id);
        const {accion} = req.body;

        if (!Number.isInteger(idSolicitudSponsoreo)) {
            return res.status(400).send({
                message: "El ID de la solicitud de sponsoreo no es válido",
            });
        }

        if (!accion) {
            return res.status(400).send({
                message: "No seleccionó una acción",
            });
        }

        if (accion !== "accept" && accion !== "reject") {
            return res.status(400).send({
                message: "Acción inválida",
            });
        }

        const nuevoEstado = accion === "accept" ? 8 : 9;

        const resultado = await prisma.$transaction(async (tx) => {
            const relacionSponsorWorker = await tx.sponsor_worker.update({
                where: {
                    id: idSolicitudSponsoreo,
                },
                data: {
                    estadoId: nuevoEstado,
                },
                select: {
                    workerId: true,
                },
            });

            const workerId = relacionSponsorWorker.workerId;

            await tx.worker.update({
                where: {
                    id: workerId,
                },
                data: {
                    estadoId: nuevoEstado,
                },
            });

            await tx.servicioWorker.updateMany({
                where: {
                    workerId,
                },
                data: {
                    estaActivo: accion === "accept",
                },
            });

            return {
                workerId,
            };
        });

        return res.status(200).send({
            message:
                accion === "accept"
                    ? "Sponsoreo aceptado y servicios activados"
                    : "Sponsoreo rechazado y servicios desactivados",
            workerId: resultado.workerId,
        });
    } catch (error) {
        console.error("decisionSponsoreo error:", error);

        if (error.code === "P2025") {
            return res.status(404).send({
                message: "La solicitud de sponsoreo no existe",
            });
        }

        return res.status(500).send({
            message: "Error interno del servidor",
        });
    }
};

export const perfilWorker = async (req, res) => {
    try {
        const workerId = Number(req.params.id);

        if (!workerId || Number.isNaN(workerId)) {
            return res.status(400).send({
                error: "ID de worker inválido",
            });
        }

        const [worker,
            trabajosEnCurso,
            trabajosTotalesActivos,
            trabajosFinalizados,
            calificaciones,
            trabajosRecientes] = await Promise.all([
            //1) Datos del worker
            prisma.worker.findUnique({
                where: {
                    id: workerId,
                },

                select: {
                    id: true,
                    tituloProfesional: true,
                    descripcionProfesional: true,
                    fotoPerfilWorker: true,
                    rating: true,
                    trabajosCompletados: true,
                    fechaRegistroWorker: true,

                    usuario: {
                        select: {
                            id: true,
                            nombre: true,
                            apellido: true,
                            email: true,
                            telefono: true,
                            partido: true,
                            provincia: true,
                            localidad: true
                        }
                    },

                    calificacionesWorker: {
                        select: {
                            puntuacion: true
                        }
                    },

                    // Servicios del worker
                    serviciosWorker: {
                        select: {
                            servicio: {
                                select: {
                                    nombre: true,
                                }
                            }
                        }
                    }
                },
            }),

            //2) Trabajos en curso
            prisma.solicitudServicio.count({
                where: {
                    estadoId: 3,
                    postulacionSeleccionada: {
                        workerId: workerId,
                    },
                },
            }),

            //3) saco estos datos para la tasa de exito que la calculo afuera.
            //trabajos totales activos
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {in: [3, 4, 5]},
                    postulacionSeleccionada: {
                        workerId: workerId,
                    },
                },
            }),

            //4)
            //Trabajos finalizados / esperando calificación
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {in: [4, 5]},
                    postulacionSeleccionada: {
                        workerId: workerId,
                    },
                },
            }),


            // 5) Calificaciones agrupadas por estrellas
            prisma.calificacionWorker.groupBy({
                by: ["puntuacion"],
                where: {workerId},
                _count: {_all: true}
            }),

            // 6)Trabajos Recientes
            prisma.solicitudServicio.findMany({
                where: {
                    postulacionSeleccionada: {
                        workerId: workerId,
                    },
                },
                select: {
                    titulo: true,
                    desgloseDireccion: true,
                    estadoId: true,
                    calificacionesWorker: {
                        select: {
                            puntuacion: true
                        },
                        take: 1
                    },
                    usuario: {
                        select: {
                            nombre: true,
                            apellido: true
                        }
                    },
                    postulacionSeleccionada: {
                        select: {
                            fechaPostulacion: true
                        }
                    }
                }
            })
        ])

        const datosGraficos = await getDatosGraficoTrabajosMensualesWorkersId([workerId])
        console.log(datosGraficos)

        const tasaFinalizacion =
            trabajosTotalesActivos === 0
                ? 0
                : (trabajosFinalizados / trabajosTotalesActivos) * 100;

        const resumenCalificaciones = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};

        const trabajosRecientesNormalizados = trabajosRecientes.map(t => ({
            ...t,
            calificacionWorker: t.calificacionesWorker[0] ?? null
        }));

        for (const c of calificaciones) {
            const estrella = Math.round(c.puntuacion);
            if (estrella >= 1 && estrella <= 5) {
                resumenCalificaciones[estrella] = c._count._all;
            }
        }

        if (!worker) {
            return res.status(404).send({
                error: "Worker no encontrado",
            });
        }

        return res.status(200).send({
            worker,
            tasaFinalizacion,
            trabajosEnCurso,
            datosGraficos,
            calificacionesPorEstrellas: resumenCalificaciones,
            trabajosRecientes
        });
    } catch (error) {
        console.error("perfilWorker error:", error);

        return res.status(500).send({
            error: "Error interno del servidor",
        });
    }
};


export const workersBySponsorId = async (req, res) => {

    try {

        const sponsor = await obtenerSponsorAutenticado(req);
        const sponsorId = Number(sponsor?.id);

        console.log(sponsorId)

        if (!sponsorId || Number.isNaN(sponsorId)) {
            return res.status(400).send({
                error: "ID de sponsor inválido",
            });
        }

        const workers = await prisma.sponsor_worker.findMany({
            where: {
                sponsorId: sponsorId,
                estadoId: { in: [8, 10, 11] } // Solo los aprobados
            },
            include: {
                worker: {
                    select: {
                        id: true,
                        tituloProfesional: true,
                        descripcionProfesional: true,
                        fotoPerfilWorker: true,
                        rating: true,
                        trabajosCompletados: true,
                        fechaRegistroWorker: true,
                        zonasTrabajo: true,

                        usuario: {
                            select: {
                                id: true,
                                nombre: true,
                                apellido: true,
                                email: true,
                                telefono: true,
                                fotoPerfilUsuario: true,
                                partido: true,
                                provincia: true
                            }
                        },

                        // Servicios del worker
                        serviciosWorker: {
                            select: {
                                id: true,
                                tieneCertificacion: true,
                                estaActivo: true,
                                fechaRegistro: true,

                                servicio: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        icono: true,
                                        color: true
                                    }
                                }
                            }
                        }
                    }
                },

                estado: {
                    select: {
                        id: true,
                        nombre: true
                    }
                }
            }
        })

        console.log(workers)

        if (!workers) {
            return res.status(400).send({
                error: "No se encontraron workers asociados al sponsor",
            })
        }

        return res.status(200).send(workers)
    } catch (error) {
        console.error("workersBySponsorId error:", error);

        return res.status(500).send({
            error: "Error interno del servidor",
        });
    }
}


export const dashboardDataSponsor = async (req, res) => {
    try {
        const sponsor = await obtenerSponsorAutenticado(req);

        if (!sponsor) {
            return res.status(401).json({error: "No está autenticado"});
        }

        const workersAsociadosId = await obtenerWorkersAsociadosSponsor(sponsor.id);

        const [
            trabajadoresActivos,
            trabajosCurso,
            trabajosFinalizados,
            solicitudesPendientes,
            calificacionPromedio,
            trabajosTotalesActivos,
            postulacionesRechazadas,
            top4TrabajadoresRating,
            solicitudesRecientes
        ] = await Promise.all([
            // 1) Workers activos
            prisma.sponsor_worker.count({
                where: {
                    sponsorId: sponsor.id,
                    estadoId: 8,
                },
            }),

            // 2) Trabajos en curso
            prisma.solicitudServicio.count({
                where: {
                    estadoId: 3,
                    postulacionSeleccionada: {
                        workerId: {
                            in: workersAsociadosId,
                        },
                    },
                },
            }),

            // 3) Trabajos finalizados / esperando calificación
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {in: [4, 5]},
                    postulacionSeleccionada: {
                        workerId: {
                            in: workersAsociadosId,
                        },
                    },
                },
            }),

            // 4) Solicitudes pendientes de aprobación
            prisma.sponsor_worker.count({
                where: {
                    sponsorId: sponsor.id,
                    estadoId: 7,
                },
            }),

            // 5) calificacion promedio de los workers asociados
            prisma.worker.aggregate({
                where: {
                    id: {in: workersAsociadosId},
                    trabajosCompletados: {gt: 0} // Solo trabajadores con al menos un trabajo completado
                },
                _avg: {
                    rating: true,
                },
            }),

            // 6) trabajos totales activos
            prisma.solicitudServicio.count({
                where: {
                    estadoId: {in: [3, 4, 5]},
                    postulacionSeleccionada: {
                        workerId: {
                            in: workersAsociadosId,
                        },
                    },
                },
            }),

            // 7) postulaciones rechazadas
            prisma.postulacion.count({
                where: {
                    estadoId: 6,
                    workerId: {
                        in: workersAsociadosId,
                    },
                },
            }),

            // 8) Top 4 trabajadores por rating
            prisma.worker.findMany({
                where: {
                    id: {in: workersAsociadosId},
                    estadoId: {in: [8, 9, 10]},
                    trabajosCompletados: {gt: 0} // Solo trabajadores con al menos un trabajo completado
                },
                orderBy: {
                    rating: "desc",
                },
                take: 4,
                select: {
                    id: true,
                    fotoPerfilWorker: true,
                    rating: true,
                    estadoId: true,
                    trabajosCompletados: true,
                    serviciosWorker: {
                        select: {
                            servicio: {
                                select: {
                                    nombre: true,
                                },
                            },
                        },
                    },
                    usuario: {
                        select: {
                            nombre: true,
                            apellido: true,
                        },
                    },
                },
            }),

            // 9) Solicitudes recientes
            prisma.sponsor_worker.findMany({
                where: {
                    sponsorId: sponsor.id,
                    estadoId: {in: [7, 8, 9, 10]}, // pendientes / activas / etc
                },
                orderBy: {
                    id: "desc",
                },
                take: 3,
                select: {
                    id: true,
                    estadoId: true,
                    worker: {
                        select: {
                            id: true,
                            fechaRegistroWorker: true,
                            fotoPerfilWorker: true,
                            serviciosWorker: {
                                select: {
                                    servicio: {
                                        select: {
                                            nombre: true,
                                        },
                                    },
                                },
                            },
                            usuario: {
                                select: {
                                    nombre: true,
                                    apellido: true,
                                },
                            },
                        },
                    },
                },
            }),
        ]);

        //Gráfico últimos 6 meses
        const datosGraficos = await getDatosGraficoTrabajosMensualesWorkersId(workersAsociadosId)

        const tasaFinalizacion =
            trabajosTotalesActivos === 0
                ? 0
                : (trabajosFinalizados / trabajosTotalesActivos) * 100;

        return res.status(200).json({
            trabajadoresActivos,
            trabajosCurso,
            trabajosFinalizados,
            solicitudesPendientes,
            datosGraficos,
            calificacionPromedio,
            postulacionesRechazadas,
            top4TrabajadoresRating,
            solicitudesRecientes,
            nombreSponsor: sponsor.nombreComercial,
            tasaFinalizacion: Number(tasaFinalizacion.toFixed(0))
        });
    } catch (error) {
        console.error("dashboardDataSponsor error:", error);

        return res.status(500).json({
            error: "Error interno del servidor",
        });
    }
};

export const calificacionesWorker = async (req, res) => {
    try {
        const {id} = req.params;
        const distribucionBase = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        if (!id || isNaN(Number(id))) {
            return res.status(400).json({
                error: "ID de worker inválido",
            });
        }

        const [calificaciones, worker] = await Promise.all([

            prisma.calificacionWorker.findMany({
                where: {workerId: Number(id)},
                orderBy: {fechaCalificacion: "desc"},
                select: {
                    id: true,
                    puntuacion: true,
                    comentario: true,
                    fechaCalificacion: true,
                    solicitudServicio: {
                        select: {
                            titulo: true,
                            usuario: {
                                select: {
                                    fotoPerfilUsuario: true,
                                    nombre: true,
                                    apellido: true,
                                }
                            },
                            servicio: {
                                select: {
                                    nombre: true,
                                }
                            }
                        }
                    }
                }
            }),

            prisma.worker.findUnique({
                where: { id: Number(id) },
                select: {
                    id: true,
                    rating: true,
                    trabajosCompletados: true,
                    fotoPerfilWorker: true,
                    usuario: {
                        select: {
                            nombre: true,
                            apellido: true,
                        },
                    },
                    serviciosWorker: { // ojo: en schema está en minúscula
                        select: {
                            servicio: {
                                select: {
                                    nombre: true,
                                },
                            },
                        },
                    },
                },
            })
        ]);


        for (const calificacion of calificaciones) {
            const estrella = Math.round(Number(calificacion.puntuacion));
            if (estrella >= 1 && estrella <= 5) {
                distribucionBase[estrella] += 1;
            }
        }

        const totalCalificaciones = calificaciones.length;

        const distribucionCalificaciones = [5, 4, 3, 2, 1].map((estrellas) => {
            const cantidad = distribucionBase[estrellas];
            const porcentaje =
                totalCalificaciones === 0
                    ? 0
                    : Math.round((cantidad / totalCalificaciones) * 100);

            return { estrellas, cantidad, porcentaje };
        });

        return res.status(200).json({
            calificaciones,
            worker,
            distribucionCalificaciones,
        });


    } catch (error) {
        console.error("CalificacionesWorker error:", error);

        return res.status(500).json({
            error: "Error interno del servidor",
        });
    }
};


export const cambiarEstadoWorker = async (req, res) => {
    try {
        const { id } = req.params;
        const {estado} = req.body;

        if (!id || isNaN(Number(id))) {
            return res.status(400).json({
                error: "ID de worker inválido",
            });
        }

        const workerActualizado = await prisma.sponsor_worker.updateMany({
            where: { workerId: Number(id) },
            data: { estadoId: estado },
        });

        const mensajeConfirmacion =
            estado === 11
                ? "Worker pausado correctamente"
                : estado === 8
                    ? "Worker reanudado correctamente"
                    : "Worker dado de baja correctamente";


        return res.status(200).json({
            message: mensajeConfirmacion,
            worker: workerActualizado,
        });
    } catch (error) {
        console.error("PausarWorker error:", error);

        return res.status(500).json({
            error: "Error interno del servidor",
        });
    }
};