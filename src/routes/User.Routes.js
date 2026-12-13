import {Router} from 'express';
import {
    getDatosDashboard,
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
userRouter.put(
    "/:id/foto",
    uploadProfilePictureMiddle.single("fotoPerfilUsuario"),
    updateProfilePicture
);
userRouter.get('/dashboard', getDatosDashboard);
userRouter.get('/perfil', getPerfilByUsuarioId);
userRouter.put('/:id', updateUser)
userRouter.post('/seleccionar-worker', selectWorker);
userRouter.put('/actualizar-atributo/:id', updateDataUser)
userRouter.get('/calificaciones', getCalificacionesEnviadasRecibidas);


userRouter.put('/profile-picture/:id', uploadProfilePictureMiddle.single('profilePicture'), updateProfilePicture);

export default userRouter;

