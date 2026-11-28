import fs from "fs";
import path from "path";

//TODO: no se estan mostrando los logos en los emails

function escapeHtml(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (caracter) => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return caracteres[caracter];
    });
}

export function getCorreoDeBienvenida(nombre, confirmUrl) {
    const templatePath = path.resolve("templates", "CorreoDeBienvenida.html");
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{nombre\}/g, nombre);
    html = html.replace(/\$\{confirmUrl\}/g, confirmUrl);
    html = html.replace(/\$\{new Date\(\)\.getFullYear\(\)\}/g, new Date().getFullYear());
    return html;
}

export function getCorreoResetPassword(resetUrl, email) {
    const templatePath = path.resolve("templates", "CorreoResetPassword.html");
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{resetUrl\}/g, resetUrl);
    html = html.replace(/\$\{email\}/g, email);

    return html;
}

export function getCorreoDeBienvenidaSponsor(nombre, confirmUrl) {
    const templatePath = path.resolve("templates", "CorreoDeBienvenidaSponsor.html");
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{nombreEmpresa\}/g, nombre);
    html = html.replace(/\$\{confirmUrl\}/g, confirmUrl);
    html = html.replace(/\$\{new Date\(\)\.getFullYear\(\)\}/g, new Date().getFullYear());
    return html;
}

export function getCorreoResetPasswordSponsor(resetUrl, email) {
    const templatePath = path.resolve("templates", "CorreoResetPasswordSponsor.html");
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{resetUrl\}/g, resetUrl);
    html = html.replace(/\$\{email\}/g, email);

    return html;
}


export function getCorreoRegistroWorker(emailWorker, nombreWorker, apellidoWorker) {
    const templatePath = path.resolve("templates", "CorreoRegistroWorker.html")
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{correoElectronico\}/g, emailWorker);
    html = html.replace(/\$\{nombre\}/g, nombreWorker);
    html = html.replace(/\$\{apellido\}/g, apellidoWorker);

    return html
}

export function getCorreoSponsorAvisoNuevoWorker(nombreComercialSponsor, emailSponsor) {
    const templatePath = path.resolve("templates", "CorreoAvisoNuevoWorkerASponsor.html")
    let html = fs.readFileSync(templatePath, "utf8");
    html = html.replace(/\$\{nombreSponsor\}/g, nombreComercialSponsor);
    html = html.replace(/\$\{correoSponsor\}/g, emailSponsor);
    html = html.replace(/\$\{year\}/g, new Date().getFullYear());

    return html
}

export function getCorreoAcuerdoCompletoSolicitante({
                                                        nombreSolicitante,
                                                        nombreWorker,
                                                        apellidoWorker,
                                                        tituloSolicitud,
                                                        trackingUrl,
                                                        correoSolicitante,
                                                    }) {
    const templatePath = path.resolve(
        "templates",
        "CorreoAcuerdoCompletoSolicitante.html"
    );

    let html = fs.readFileSync(templatePath, "utf8");

    const variables = {
        nombreSolicitante,
        nombreWorker,
        apellidoWorker,
        tituloSolicitud,
        trackingUrl,
        correoSolicitante,
        year: new Date().getFullYear(),
    };

    html = html.replace(/\$\{(\w+)\}/g, (coincidencia, variable) => {
        if (!(variable in variables)) {
            return coincidencia;
        }

        return escapeHtml(variables[variable]);
    });

    return html;
}


export function getCorreoAcuerdoCompletoWorker({
                                                   nombreWorker,
                                                   nombreSolicitante,
                                                   tituloSolicitud,
                                                   trackingUrl,
                                               }) {
    const templatePath = path.resolve(
        "templates",
        "CorreoAcuerdoCompletoWorker.html"
    );

    let html = fs.readFileSync(templatePath, "utf8");

    const variables = {
        nombreWorker,
        nombreSolicitante,
        tituloSolicitud,
        trackingUrl,
        year: new Date().getFullYear(),
    };

    html = html.replace(/\$\{(\w+)\}/g, (coincidencia, variable) => {
        if (!(variable in variables)) {
            return coincidencia;
        }

        return escapeHtml(variables[variable]);
    });

    return html;
}


export function getCorreoWorkerFinalizoServicioSolicitante({
                                                               nombreSolicitante,
                                                               nombreWorker,
                                                               tituloSolicitud,
                                                               trackingUrl,
                                                           }) {
    const templatePath = path.resolve(
        "templates",
        "CorreoWorkerFinalizoServicioSolicitante.html"
    );

    let html = fs.readFileSync(templatePath, "utf8");

    const variables = {
        nombreSolicitante,
        nombreWorker,
        tituloSolicitud,
        trackingUrl,
        year: new Date().getFullYear(),
    };

    html = html.replace(/\$\{(\w+)\}/g, (coincidencia, variable) => {
        if (!(variable in variables)) {
            return coincidencia;
        }

        return escapeHtml(variables[variable]);
    });

    return html;
}



export function getCorreoSolicitanteConfirmoServicioWorker({
                                                                   nombreWorker,
                                                                   nombreSolicitante,
                                                                   tituloSolicitud,
                                                                   trackingUrl,
                                                               }) {
    const templatePath = path.resolve(
        "templates",
        "CorreoSolicitanteConfirmoServicioWorker.html"
    );

    let html = fs.readFileSync(templatePath, "utf8");

    const variables = {
        nombreWorker,
        nombreSolicitante,
        tituloSolicitud,
        trackingUrl,
        year: new Date().getFullYear(),
    };

    html = html.replace(/\$\{(\w+)\}/g, (coincidencia, variable) => {
        if (!(variable in variables)) {
            return coincidencia;
        }

        return escapeHtml(variables[variable]);
    });

    return html;
}


export function getCorreoServicioCompletadoSolicitante({
                                                           nombreSolicitante,
                                                           tituloSolicitud,
                                                           trackingUrl,
                                                       }) {
    const templatePath = path.resolve(
        "templates",
        "CorreoServicioCompletadoSolicitante.html"
    );

    let html = fs.readFileSync(templatePath, "utf8");

    const variables = {
        nombreSolicitante,
        tituloSolicitud,
        trackingUrl,
        year: new Date().getFullYear(),
    };

    html = html.replace(/\$\{(\w+)\}/g, (coincidencia, variable) => {
        if (!(variable in variables)) {
            return coincidencia;
        }

        return escapeHtml(variables[variable]);
    });

    return html;
}



