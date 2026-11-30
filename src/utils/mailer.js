
import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

// Compatibilidad con los archivos que todavía utilizan sendMail()
export const transporter = {
    sendMail: async ({ to, subject, html, text }) => {
        const { data, error } = await resend.emails.send({
            from: "Trabajito APP <onboarding@resend.dev>",
            to: Array.isArray(to) ? to : [to],
            subject,
            html,
            text
        });

        if (error) {
            console.error("Error enviando correo con Resend:", error);
            throw new Error(error.message);
        }

        return data;
    }
};
