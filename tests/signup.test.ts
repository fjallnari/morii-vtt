import request from 'supertest';
import { buildApp, useTestDB, usersCollection } from './helpers';

useTestDB();

describe('POST /api/auth/signup', () => {
    it('creates new users with isAdmin: false', async () => {
        const res = await request(buildApp())
            .post('/api/auth/signup')
            .send({ username: 'newbie', password: 'hunter22', salt: '' });

        expect(res.status).toBe(201);
        const user = await (await usersCollection()).findOne({ username: 'newbie' });
        expect(user?.isAdmin).toBe(false);
    });
});

describe('username uniqueness', () => {
    it('has a unique index on username', async () => {
        const indexes = await (await usersCollection()).indexes();
        expect(indexes).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: { username: 1 }, unique: true }),
        ]));
    });

    it('refuses a second signup with the same username', async () => {
        const app = buildApp();
        const body = { username: 'EvasiveJsin', password: 'hunter22', salt: '' };

        expect((await request(app).post('/api/auth/signup').send(body)).status).toBe(201);
        expect((await request(app).post('/api/auth/signup').send(body)).status).toBe(409);
        expect(await (await usersCollection()).countDocuments({ username: 'EvasiveJsin' })).toBe(1);
    });
});
