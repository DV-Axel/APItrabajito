
import { prisma } from "../prisma.js";
import { guardarTokenRegistro } from "./guardarTokenRegistro.js";

export const reescribirTokenRegistro = async (token, idUsuario) => {

    await prisma.tokenVerificacionCorreo.deleteMany({
        where: {
            usuarioId: idUsuario
        }
    });

    return guardarTokenRegistro(token, idUsuario);
};
