import express from 'express';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { Collection, Document, ObjectId } from 'mongodb';
import { closeConnection, getCollection, setUpDB } from '../src/db/Mongo';
import routes from '../src/routes/Routes';
import adminRoutes from '../src/routes/AdminRoutes';

let mongod: MongoMemoryServer;

// Call at the top of each test file: starts an in-memory MongoDB and runs the real setUpDB().
export const useTestDB = () => {
    beforeAll(async () => {
        mongod = await MongoMemoryServer.create();
        process.env.MONGO_URL = mongod.getUri();
        await setUpDB();
    });

    beforeEach(async () => {
        await (await usersCollection()).deleteMany({});
    });

    afterAll(async () => {
        await closeConnection();
        await mongod.stop();
    });
};

export const usersCollection = async () => <Collection<Document>> await getCollection('users');

export const insertUser = async (username: string, extra: Document = {}) => {
    const users = await usersCollection();
    const { insertedId } = await users.insertOne({
        username,
        password: 'hashed',
        refresh_token: 'secret-refresh-token',
        settings: { pfpID: 'cat', pfpColor: '#000000' },
        campaigns: [],
        characters: [],
        ...extra,
    });
    return insertedId;
};

// Same payload SignInController signs.
export const makeToken = (_id: ObjectId, username: string) =>
    jwt.sign({ user: { _id, username } }, <string>process.env.JWT_SECRET, { expiresIn: '10m' });

export const buildApp = () => {
    const app = express();
    app.use(express.json());
    app.use('/', routes);
    app.use('/', adminRoutes);
    return app;
};
