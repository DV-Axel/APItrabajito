import { generateToken } from "../utils/jwt.js";
import { buildConfirUrl } from "../utils/url.js";
import { resend } from "../utils/mailer.js";
import {getCorreoDeBienvenida} from "../utils/emailTemplates.js";
import {guardarTokenRegistro} from "./funcionesBBDD/guardarTokenRegistro.js";
import {reescribirTokenRegistro} from "./funcionesBBDD/reescribirTokenRegistro.js";

export const envioCorreoToken = async ({ id, email, nombre, motivo }, duracionToken) => {
    const token = generateToken({ userId: id }, duracionToken);
    const confirmUrl = buildConfirUrl(token);

    if (token) {
        if (motivo === "registro") {
            await guardarTokenRegistro(token, id);
        } else if (motivo === "reenvio") {
            await reescribirTokenRegistro(token, id);
        }
    }

    const { data, error } = await resend.emails.send({
        from: "Trabajito APP <onboarding@resend.dev>",
        to: [email],
        subject: "Confirma tu correo y accede a todas las soluciones",
        html: getCorreoDeBienvenida(nombre, confirmUrl)
    });

    if (error) {
        console.error("Error enviando correo con Resend:", error);
        throw new Error(error.message);
    }



    // ahora devuelvo ambas cosas
    return { token, confirmUrl };
}