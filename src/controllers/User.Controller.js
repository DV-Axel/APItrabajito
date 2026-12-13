import { prisma } from "../data/prisma.js";
import { uploadToSupabase } from "../utils/updateToSupabase.js";
import {obtenerUsuarioAutenticado} from "../helpers/obtenerUsuarioAutenticado.js";
import { supabase } from "../config/supabase.js";


export const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        if( users.length === 0 ) return res.json({ message: 'No hay usuarios registrados'});
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los usuarios' });
    }
}

// javascript
export const updateDataUser = async (req, res) => {
    const { id } = req.params;
    if (isNaN(id)) {
        return res.status(400).json({ message: "El id debe ser un número válido" });
    }

    const { atributo } = req.body;
    if (!atributo) {
        return res.status(400).json({ message: "Falta el campo 'atributo' en el body" });
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { id: Number(id) } });
        if (!existingUser) return res.status(404).json({ error: "Usuario no encontrado" });

        const updateData = {};

        if (atributo === 'address') {
            // Espera body con { atributo, address, number, departmentNumber? }
            const { address, number, departmentNumber } = req.body;
            if (address === undefined || address === null || String(address).trim() === '') {
                return res.status(400).json({ error: "Falta el campo 'address' para actualizar" });
            }
            if (number === undefined || number === null || String(number).trim() === '') {
                return res.status(400).json({ error: "Falta el campo 'number' para actualizar" });
            }

            updateData.address = String(address);
            // en la BD 'number' es String, se guarda como tal
            updateData.number = String(number);
            // Si viene explícito null se respeta, si viene undefined se deja null
            updateData.departmentNumber = departmentNumber === undefined ? null : departmentNumber;
        } else if (atributo === 'phone') {
            // Espera body con { atributo, valor }
            const { valor } = req.body;
            if (valor === undefined) return res.status(400).json({ error: "Falta el campo 'valor' para phone" });
            const phoneNum = Number(valor);
            if (isNaN(phoneNum)) return res.status(400).json({ error: "El valor de phone debe ser numérico" });
            updateData.phone = phoneNum;
        } else if (
            atributo === 'postalCode' ||
            atributo === 'postal' ||
            atributo === 'postal_code' ||
            atributo === 'codigoPostal' ||
            atributo === 'codigoPosta'
        ) {
            const { valor } = req.body;
            if (valor === undefined) return res.status(400).json({ error: "Falta el campo 'valor' para postal code" });
            updateData.postalCode = String(valor);
        } else {
            return res.status(400).json({ error: "Atributo no soportado para actualización" });
        }

        const updatedUser = await prisma.user.update({
            where: { id: Number(id) },
            data: updateData
        });

        res.status(200).json({ success: true, user: updatedUser });
    } catch (error) {
        console.error("Error en updateDataUser:", error);
        res.status(500).json({ error: "Error al actualizar usuario", details: error.message });
    }
};



export const getPerfilByUsuarioId = async (req, res) => {


    const usuario = await obtenerUsuarioAutenticado(req);
    const usuarioId = usuario?.id;

    if (isNaN(usuarioId)) {
        return res.status(400).json({ message: "El id debe ser un número válido" });
    }

    try {
        // const usuarioPerfil = await prisma.usuario.findUnique({
        //     where: { id: usuarioId },
        //     include: {
        //         calificacionesSolicitante: {
        //             select: {
        //                 comentario: true,
        //                 fechaCalificacion: true,
        //                 puntuacion: true,
        //                 solicitudServicio: {
        //                     select: {
        //                         servicio: {
        //                             select: {
        //                                 nombre: true
        //                             }
        //                         }
        //                     }
        //                 }
        //             }
        //         }
        //     }
        // });

        const usuarioPerfil = await prisma.usuario.findUnique({
            where: { id: usuarioId },
            include: {
                calificacionesSolicitante: {
                    select: {
                        comentario: true,
                        fechaCalificacion: true,
                        puntuacion: true,
                        solicitudServicio: {
                            select: {
                                servicio: {
                                    select: {
                                        nombre: true
                                    }
                                },
                                postulacionSeleccionada:{
                                    select:{
                                        worker:{
                                            select:{
                                                usuario:{
                                                    select:{
                                                        nombre: true,
                                                        apellido: true
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!usuarioPerfil) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        return res.status(200).json(usuarioPerfil);
    } catch (error) {
        console.error("Error en getPerfilByUsuarioId:", error);
        return res.status(500).json({ message: "Error al consultar el servidor" });
    }
};




export const setRequestService = async (req, res) => {
    const datos = req.body;

    console.log(datos.serviceKey)

    res.status(200).json({ message: "Datos recibidos", data: req.body });
}





// Actualizar datos basicos (NO SENSIBLES)
export const updateUser = async (req, res) => {
    const { id } = req.params;
    const userId = Number(id);

    if (!Number.isInteger(userId)) {
        return res.status(400).json({ message: "El id debe ser un número válido" });
    }

    const {
        email,
        phone,
        address,
        number,
        postalCode,
        deparmentNumber,
        provincia,
        partido,
        localidad
    } = req.body;

    const updateData = {};

    if (email !== undefined) updateData.email = String(email).trim();
    if (phone !== undefined) {
        const telefono = Number(phone);
        if (Number.isNaN(telefono)) {
            return res.status(400).json({ message: "El teléfono debe ser numérico" });
        }
        updateData.telefono = telefono;
    }
    if (address !== undefined) updateData.calle = String(address).trim();
    if (number !== undefined) updateData.numeroCalle = String(number).trim();
    if (postalCode !== undefined) updateData.codigoPostal = String(postalCode).trim();
    if (deparmentNumber !== undefined) {
        const dep = String(deparmentNumber).trim();
        updateData.numeroDepartamento = dep || null;
    }
    if (provincia !== undefined) updateData.provincia = String(provincia).trim();
    if (partido !== undefined) updateData.partido = String(partido).trim();
    if (localidad !== undefined) updateData.localidad = String(localidad).trim();

    if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ message: "No se recibieron campos para actualizar" });
    }

    try {
        const usuario = await prisma.usuario.update({
            where: { id: userId },
            data: updateData
        });

        return res.status(200).json({
            success: true,
            message: "Perfil actualizado correctamente",
            user: usuario
        });
    } catch (error) {
        console.error("Error al actualizar usuario:", error);
        return res.status(500).json({
            message: "Error al actualizar usuario",
            details: error.message
        });
    }
};



// METODO QUE USA LOCAL


export const updateProfilePicture = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ message: "ID inválido" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No se envió ninguna imagen" });
        }

        const extension = req.file.originalname.split(".").pop().toLowerCase();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
        const filePath = `users/${id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from("profile-images")
            .upload(filePath, req.file.buffer, {
                contentType: req.file.mimetype,
                upsert: false
            });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
            .from("profile-images")
            .getPublicUrl(filePath);

        const usuario = await prisma.usuario.update({
            where: { id },
            data: { fotoPerfilUsuario: data.publicUrl }
        });

        return res.status(200).json({
            message: "Foto actualizada correctamente",
            user: usuario
        });
    } catch (error) {
        console.error("Error actualizando foto de perfil:", error);
        return res.status(500).json({ message: "Error al actualizar la foto" });
    }
};


// para este metotdo es necesario agregar una columna en user (isActive), falta armar la ruta tambien
export const desactivateAccount = async(req, res) => {
    const { id } = req.params;

    if (isNaN(id)) {
        return res.status(400).json( { message: "El id debe ser un número válido"} )
    };

    try {

        // Verifica si el usuario existe
        const existingUser = await prisma.findUnique({ 
            where: { id: Number(id) } 
        });
        if (!existingUser) {
            return res.status(400).json({ message: "Usuario no encontrado" });
        }

        // Verifica si ya esta desactivado
        if (!existingUser.isActive) {
            return res.status(400).json({ message: "La cuenta ya está desactivada" });
        }

        const user = await prisma.user.update({ 
            where: { id: Number(id) },
            data: { isVerified: false } 
        });
        
        res.status(200).json({ 
            message: "Cuenta desactivada correctamente",
            user });
    } catch (error) {
        res.status(500).json( { error: "Error al actualizar el stato", details: error.message });
    }
}


// javascript
export const selectWorker = async (req, res) => {
    const { jobRequestId, postulationId } = req.body;

    if (!jobRequestId || !postulationId) {
        return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    if (isNaN(jobRequestId) || isNaN(postulationId)) {
        return res.status(400).json({ error: "Los ids deben ser numéricos" });
    }

    try {
        const jobRequest = await prisma.jobRequest.update({
            where: { id: Number(jobRequestId) },
            data: {
                applicationSelectedId: Number(postulationId),
                statusId: 2
            }
        });

        res.status(200).json({ message: "Postulación seleccionada correctamente", jobRequest });
    } catch (error) {
        res.status(500).json({ error: "Error al seleccionar la postulación", details: error.message });
    }
};


export const getDatosDashboard = async (req, res) => {
    try {
        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario?.id;

        //Esto es para el gráfico de barras del dashboard
        const hoy = new Date();
        const inicioMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        const fechaDesde = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - 5, 1);

        if (!usuarioId || isNaN(usuarioId)) {
            return res.status(400).json({error: "Usuario autenticado inválido"});
        }

        const solicitudes = await prisma.solicitudServicio.findMany({
            where: {
                usuarioId: Number(usuarioId),
                fechaCreacion: {
                    gte: fechaDesde
                }
            },
            select: {
                fechaCreacion: true
            }
        });

        const meses = [];
        const mapaMeses = new Map();

        for (let i = 0; i < 6; i++) {
            const fecha = new Date(fechaDesde.getFullYear(), fechaDesde.getMonth() + i, 1);
            const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
            const label = fecha.toLocaleString("es-AR", {month: "long"});
            meses.push({key, mes: label, cantidad: 0});
            mapaMeses.set(key, meses[i]);
        }

        for (const solicitud of solicitudes) {
            const fecha = new Date(solicitud.fechaCreacion);
            const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;

            if (mapaMeses.has(key)) {
                mapaMeses.get(key).cantidad += 1;
            }
        }

        const datosGrafico = meses.map(({ mes, cantidad }) => ({ mes, cantidad }))

        const datosDashboard = await prisma.usuario.findUnique({
            where: { id: usuarioId },
            select: {
                trabajosSolicitados: true,
                _count: {
                    select: {
                        solicitudServicios: {
                            where: { estadoId: 5 }
                        }
                    }
                },
                solicitudServicios: {
                    where: { estadoId: { in: [1, 2, 3, 4] } },
                    select: {
                        id: true,
                        titulo: true,
                        fechaCreacion: true,
                        desgloseDireccion: true,
                        servicio: { select: { icono: true } },
                        estado: { select: { id: true, nombre: true } },
                        _count: {
                            select: {
                                postulaciones: true
                            }
                        }
                    }
                }
            }
        });

        const ultimasPostulaciones = await prisma.postulacion.findMany({
            where: {
                solicitudServicio: {
                    usuarioId: Number(usuarioId),
                    estadoId: 1
                }
            },
            orderBy: {
                fechaPostulacion: "desc"
            },
            take: 3,
            select: {
                id: true,
                fechaPostulacion: true,
                presupuesto: true,
                mensaje: true,
                estado: {
                    select: {
                        id: true,
                        nombre: true
                    }
                },
                worker: {
                    select: {
                        rating: true,
                        trabajosCompletados:true,
                        usuario: {
                            select: {
                                nombre: true,
                                apellido: true,
                            }
                        }
                    }
                },
                solicitudServicio: {
                    select: {
                        id: true,
                        titulo: true,
                    }
                }
            }
        });

        const respuesta = {
            trabajosSolicitados: datosDashboard.trabajosSolicitados,
            solicitudesCompletadas: datosDashboard._count.solicitudServicios,
            solicitudServiciosActivas: datosDashboard.solicitudServicios,
            ultimasPostulaciones,
            nombreUsuario: usuario.nombre,
            datosGrafico
        };

        return res.status(200).json(respuesta);



    } catch (error) {
        return res.status(500).json({
            error: "Error al obtener dashboard",
            details: error.message
        });
    }
};



export const getCalificacionesEnviadasRecibidas = async (req, res) => {

    try{
        const usuario = await obtenerUsuarioAutenticado(req);
        const usuarioId = usuario?.id;

        if (!usuarioId || isNaN(usuarioId)) {
            return res.status(400).json({ error: "Usuario autenticado inválido" });
        }

        const calificacionesEnviadasH = await prisma.calificacionWorker.findMany({
            where: {
                solicitudServicio: {
                    usuarioId: usuarioId,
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

        const calificacionesRecibidasH = await prisma.calificacionSolicitante.findMany({
            where: {
                usuarioId: usuarioId,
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
                        postulacionSeleccionada: {
                            select: {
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
                        },
                        servicio: {
                            select: {
                                icono: true,
                            },
                        },
                    },
                },
            },
        });

        console.log("calificacionesEnviadas:", calificacionesEnviadasH);
        console.log("calificacionesRecibidas:", calificacionesRecibidasH);

        return res.status(200).json({ calificacionesEnviadasH, calificacionesRecibidasH });

    }catch (error){
        return res.status(500).json({
            error: "Error al obtener calificaciones",
            details: error.message
        });
    }
}
