import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/config';

export interface AuthRequest extends Request {
    user?: string | jwt.JwtPayload;
}

const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    let token: string | undefined;

    // Only accept tokens from the Authorization header (Bearer scheme)
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
    }

    if (!token) {
        return res.status(403).send("Token szükséges a hozzáféréshez!");
    }

    try {
        if (!config.jwtSecret) {
            return res.status(500).send("Szerver hiba: Nincs titkos kulcs");
        }

        const decodedToken = jwt.verify(token, config.jwtSecret);
        req.user = decodedToken;

        return next();
    } catch (e) {
        return res.status(401).send("Hibás vagy lejárt token");
    }
};

/**
 * Middleware that checks if the authenticated user has one of the required roles.
 * Must be used after verifyToken.
 */
export const requireRole = (...roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        const user = req.user as jwt.JwtPayload | undefined;
        if (!user || !user.role || !roles.includes(user.role)) {
            return res.status(403).json({ error: "Nincs jogosultságod ehhez a művelethez" });
        }
        return next();
    };
};

export default verifyToken;