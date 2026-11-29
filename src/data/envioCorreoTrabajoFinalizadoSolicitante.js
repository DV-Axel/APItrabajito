import { getCorreoWorkerFinalizoServicioSolicitante } from "../utils/emailTemplates.js";
import {transporter} from "../utils/mailer.js";

export const envioCorreoTrabajoFinalizadoSolicitante = async (
    email,
    { datosHTML }
) => {
    await transporter.sendMail({
        from: `"TRABAJITO APP" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "El profesional informó que terminó tu servicio",
        html: getCorreoWorkerFinalizoServicioSolicitante(datosHTML),
    });
};