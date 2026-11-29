
import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.fieldname === "logoEmpresa") {
        const allowedTypes = /jpg|jpeg|png|gif/;

        const extname = allowedTypes.test(
            path.extname(file.originalname).toLowerCase()
        );

        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        }

        return cb(
            new Error(
                "Solo se permiten imágenes con extensiones jpg, jpeg, png o gif."
            )
        );
    }

    if (file.fieldname === "companyRegistration") {
        return cb(
            new Error("La carga de constancias de empresa no está habilitada.")
        );
    }

    return cb(new Error("Campo de archivo no soportado"));
};

export const uploadSponsorFiles = multer({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024
    },
    fileFilter
}).fields([
    { name: "logoEmpresa", maxCount: 1 }
]);
