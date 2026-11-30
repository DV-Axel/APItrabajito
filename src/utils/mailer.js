
const enviarCorreo = async ({ to, subject, html, text }) => {
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    const secret = process.env.MAILER_SECRET;

    if (!scriptUrl || !secret) {
        throw new Error("Faltan GOOGLE_SCRIPT_URL o MAILER_SECRET");
    }

    const response = await fetch(scriptUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            secret,
            to: Array.isArray(to) ? to.join(",") : to,
            subject,
            html,
            text
        })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        console.error("Error enviando correo:", result.message);
        throw new Error(result.message || "No se pudo enviar el correo");
    }

    return result;
};

// Mantiene compatibilidad con los módulos que usan transporter.sendMail()
export const transporter = {
    sendMail: enviarCorreo
};
