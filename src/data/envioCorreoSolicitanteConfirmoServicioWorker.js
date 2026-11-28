import { getCorreoSolicitanteConfirmoServicioWorker } from "../utils/emailTemplates.js";
import {transporter} from "../utils/mailer.js";

export const envioCorreoSolicitanteConfirmoServicioWorker = async (
    email,
    { datosHTML }
) => {
    await transporter.sendMail({
        from: `"TRABAJITO APP" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "¡Tu trabajo fue confirmado y finalizado con éxito!",
        html: getCorreoSolicitanteConfirmoServicioWorker(datosHTML),
    });
};
