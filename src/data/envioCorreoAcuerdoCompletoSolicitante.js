import {transporter} from "../utils/mailer.js";
import {getCorreoAcuerdoCompletoSolicitante} from "../utils/emailTemplates.js";


export const envioCorreoAcuerdoCompletoSolicitante = async (email,{ datosHTML }) => {
    await transporter.sendMail({
        from: "TRABAJITO APP",
        to: email,
        subject: "Acuerdo completado",
        html: getCorreoAcuerdoCompletoSolicitante(datosHTML)
})}