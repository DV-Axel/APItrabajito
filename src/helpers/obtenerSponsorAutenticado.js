import {prisma} from "../data/prisma.js";
import { verifyToken } from "../utils/jwt.js";
export const obtenerSponsorAutenticado = async (req) => {
    const token = req.cookies.token_sponsor;


    if (!token) {
        throw new Error("No está autenticado.");
    }

    const decoded = verifyToken(token);


    const sponsor = await prisma.sponsor.findUnique({
        where: {
            id: decoded.sponsorId,
        }
    });


    if (!sponsor) {
        throw new Error("Sponsor no encontrado.");
    }

    return sponsor;
};