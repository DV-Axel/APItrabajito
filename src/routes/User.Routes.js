import {Router} from 'express';
import {
    deleteUser,
    getDatosDashboard,
    getDatosGraficoTrabajosMensuales,
    getAllUsers,
    getPerfilByUsuarioId,
    setRequestService,
    updateProfilePicture,
    updateUser,
    selectWorker,
    getCalificacionesEnviadasRecibidas,
    updateDataUser
} from './../controllers/User.Controller.js'
import {uploadProfilePictureMiddle} from '../middlewares/images/updateProfilePictureMiddle.js';
import {validateSchema} from '../middlewares/validations/validateSchema.js';
import {updateUserSchema, idSchema} from '../middlewares/validations/user.validation.js';

export const userRouter = Router();


userRouter.get('/', getAllUsers);
userRouter.get('/dashboard', getDatosDashboard);
userRouter.get('/perfil', getPerfilByUsuarioId);
userRouter.put('/:id', validateSchema(idSchema, "params"), updateUser)
userRouter.delete('/:id', validateSchema(idSchema, "params"), validateSchema(updateUserSchema), deleteUser);
userRouter.post('/seleccionar-worker', selectWorker);
userRouter.put('/actualizar-atributo/:id', updateDataUser)
userRouter.get('/grafico-trabajos-mensuales', getDatosGraficoTrabajosMensuales);
userRouter.get('/calificaciones', getCalificacionesEnviadasRecibidas);


userRouter.put('/profile-picture/:id', uploadProfilePictureMiddle.single('profilePicture'), updateProfilePicture);

export default userRouter;

