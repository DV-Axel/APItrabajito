import { generateToken } from "../utils/jwt.js";
import { buildResetPasswordUrl } from "../utils/url.js";
import { getCorreoResetPassword } from "../utils/emailTemplates.js";
import { transporter } from "../utils/mailer.js";

export const envioCorreoResetPassword = async ({ id, email, nombre }, duracionToken) => {
    const resetToken = generateToken({ userId: id }, duracionToken);
    const resetUrl = buildResetPasswordUrl(resetToken);

    await transporter.sendMail({
        to: email,
        subject: "Recuperación de contraseña",
        html: getCorreoResetPassword(resetUrl, email)
    });

    return { resetToken, resetUrl };
};
