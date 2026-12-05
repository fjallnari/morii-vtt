import request from 'supertest';
import { ObjectId } from 'mongodb';
import * as Mongo from '../src/db/Mongo';
import logger from '../src/logger';
import { buildApp, insertUser, makeToken, useTestDB } from './helpers';

useTestDB();

describe('GET /api/admin/users', () => {
    const app = buildApp();

    it('rejects a request with no token', async () => {
        const res = await request(app).get('/api/admin/users');
        expect(res.status).toBe(403);
    });

    it('rejects an invalid token', async () => {
        const res = await request(app).get('/api/admin/users').set('Authorization', 'Bearer not-a-jwt');
        expect(res.status).toBe(401);
    });

    it('rejects a non-admin user', async () => {
        const id = await insertUser('player', { isAdmin: false });
        const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${makeToken(id, 'player')}`);
        expect(res.status).toBe(403);
        expect(res.text).toBe('Admin access is needed for this action.');
    });

    it('rejects a user with no isAdmin field', async () => {
        const id = await insertUser('legacy');
        const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${makeToken(id, 'legacy')}`);
        expect(res.status).toBe(403);
    });

    it('rejects a valid token whose user no longer exists', async () => {
        const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${makeToken(new ObjectId(), 'ghost')}`);
        expect(res.status).toBe(403);
    });

    it('lets an admin list users without passwords or refresh tokens', async () => {
        const adminID = await insertUser('EvasiveJsin', { isAdmin: true });
        await insertUser('player', { isAdmin: false });

        const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${makeToken(adminID, 'EvasiveJsin')}`);

        expect(res.status).toBe(200);
        expect(res.body.users).toHaveLength(2);
        expect(res.body.users).toEqual(expect.arrayContaining([
            expect.objectContaining({ _id: adminID.toString(), username: 'EvasiveJsin', isAdmin: true }),
            expect.objectContaining({ username: 'player', isAdmin: false }),
        ]));
        for (const user of res.body.users) {
            expect(user).not.toHaveProperty('password');
            expect(user).not.toHaveProperty('refresh_token');
        }
    });

    it('returns 500, not 403, when the admin check cannot reach the database', async () => {
        const id = await insertUser('EvasiveJsin', { isAdmin: true });
        jest.spyOn(Mongo, 'getUserObj').mockRejectedValueOnce(new Error('mongo down'));

        const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${makeToken(id, 'EvasiveJsin')}`);

        expect(res.status).toBe(500);
        jest.restoreAllMocks();
    });

    it('does not log the auth token when refusing a request', async () => {
        const warn = jest.spyOn(logger, 'warn');
        const id = await insertUser('player', { isAdmin: false });
        const token = makeToken(id, 'player');

        await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);

        expect(warn).toHaveBeenCalled();
        expect(JSON.stringify(warn.mock.calls)).not.toContain(token);
        jest.restoreAllMocks();
    });

    it('applies a removed admin flag immediately, without a new token', async () => {
        const id = await insertUser('EvasiveJsin', { isAdmin: true });
        const token = makeToken(id, 'EvasiveJsin');
        expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`)).status).toBe(200);

        const { usersCollection } = await import('./helpers');
        await (await usersCollection()).updateOne({ _id: id }, { $set: { isAdmin: false } });

        expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`)).status).toBe(403);
    });
});
