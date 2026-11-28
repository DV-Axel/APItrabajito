import { getCorreoServicioCompletadoSolicitante } from "../utils/emailTemplates.js";
import {transporter} from "../utils/mailer.js";


export const envioCorreoServicioCompletadoSolicitante = async (
    email,
    { datosHTML }
) => {
    await transporter.sendMail({
        from: `"TRABAJITO APP" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "¡Tu servicio fue completado! No olvides calificar",
        html: getCorreoServicioCompletadoSolicitante(datosHTML),
    });
};
