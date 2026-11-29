import {Router} from 'express';
import {uploadWorkerPhoto} from '../middlewares/images/uploadWorkerPhoto.js';
import {
    registrarWorker,
    traerPerfilWorker,
    actualizarPerfilWorker,
    traerTrabajosDisponibles,
    aplicarSolicitud,
    traerTrabajosPostulado,
    traerDatosDashboardWorker,
    getCalificacionesEnviadasRecibidasWorker
} from '../controllers/worker.controller.js';
import {getCalificacionesEnviadasRecibidas} from "../controllers/User.Controller.js";

export const workerRouter = Router();

workerRouter.post("/registrar-worker", uploadWorkerPhoto, registrarWorker);
workerRouter.get("/perfil-worker", traerPerfilWorker)
workerRouter.put("/actualizar-perfil", actualizarPerfilWorker)
workerRouter.get("/trabajos-disponibles", traerTrabajosDisponibles)
workerRouter.get("/trabajos-postulado", traerTrabajosPostulado)
workerRouter.post("/postularse-solicitud", aplicarSolicitud)
workerRouter.get("/dashboard", traerDatosDashboardWorker) // Assuming you want to use the same controller for dashboard data
workerRouter.get("/calificaciones", getCalificacionesEnviadasRecibidasWorker) // Assuming you want to use the same controller for dashboard data


export default workerRouter;
