import { NextFunction, Request, Response } from "express";
import { getUserObj } from "../db/Mongo";
import logger from "../logger";

// Use after verifyToken. Reads isAdmin from the database so changes apply immediately.
const verifyAdmin = async (req: Request, res: Response, next: NextFunction) => {
    const userID = req.user?._id;

    try {
        const user = await getUserObj(userID);

        if (user?.isAdmin !== true) {
            logger.warn({ method: req.method, url: req.originalUrl, userID, status: 403 }, `User '${userID}' attempted admin action`);
            return res.status(403).send("Admin access is needed for this action.");
        }
    } catch (err) {
        logger.error({ err, userID, status: 500 }, `admin check failed for user '${userID}'`);
        return res.status(500).send("Could not check admin access. Try again later.");
    }
    return next();
};

export default verifyAdmin;
