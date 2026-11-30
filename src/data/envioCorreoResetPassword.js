import { generateToken } from "../utils/jwt.js";
import { buildResetPasswordUrl } from "../utils/url.js";
import { getCorreoResetPassword } from "../utils/emailTemplates.js";
import { resend } from "../utils/mailer.js";

export const envioCorreoResetPassword = async ({ id, email, nombre }, duracionToken) => {
    const resetToken = generateToken({ userId: id }, duracionToken);
    const resetUrl = buildResetPasswordUrl(resetToken);

    const { data, error } = await resend.emails.send({
        from: "Trabajito APP <onboarding@resend.dev>",
        to: [email],
        subject: "Recuperación de contraseña",
        html: getCorreoResetPassword(resetUrl, email)
    });

    if (error) {
        console.error("Error enviando correo de recuperación con Resend:", error);
        throw new Error(error.message);
    }

    return { resetToken, resetUrl };
};
