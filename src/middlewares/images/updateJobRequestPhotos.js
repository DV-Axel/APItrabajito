
import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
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
};

export const uploadJobRequestPhotos = multer({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024
    },
    fileFilter
});
