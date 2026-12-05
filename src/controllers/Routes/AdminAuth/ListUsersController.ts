import { Response } from "express";
import { Collection, Document } from "mongodb";
import { getCollection } from "../../../db/Mongo";
import logger from "../../../logger";
import RouteController from "../RouteController";

export default class ListUsersController extends RouteController {

    public async handleRequest(): Promise<void | Response<any, Record<string, any>>> {
        const userID = this.req.user?._id;

        try {
            const usersCollection = <Collection<Document>> await getCollection('users');
            const users = await usersCollection
                .find({}, { projection: { username: 1, settings: 1, isAdmin: 1 } })
                .toArray();

            logger.info({ userID, status: 200 }, `admin '${userID}' listed users`);
            return this.res.status(200).send({
                users: users.map(user => ({
                    _id: user._id.toString(),
                    username: user.username,
                    settings: user.settings,
                    isAdmin: !!user.isAdmin
                }))
            });
        }
        catch (error) {
            logger.error({ error, userID, status: 500 }, `admin '${userID}' failed to list users`);
            return this.res.status(500).end();
        }
    }
}
