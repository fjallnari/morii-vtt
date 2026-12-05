import { Collection, ObjectId } from 'mongodb';
import { migrateAdminFlag } from '../src/db/Mongo';
import logger from '../src/logger';
import { insertUser, useTestDB, usersCollection } from './helpers';

useTestDB();

const flags = async () => {
    const users = await (await usersCollection()).find({}).toArray();
    return Object.fromEntries(users.map(user => [user.username, user.isAdmin]));
};

describe('migrateAdminFlag', () => {
    afterEach(() => {
        process.env.ADMIN_USER_ID = '';
        jest.restoreAllMocks();
    });

    it('backfills isAdmin: false and keeps existing values when ADMIN_USER_ID is unset', async () => {
        await insertUser('legacy');
        await insertUser('already-admin', { isAdmin: true });

        await expect(migrateAdminFlag()).resolves.toBeUndefined();

        expect(await flags()).toEqual({ 'legacy': false, 'already-admin': true });
    });

    it('promotes the user whose _id is ADMIN_USER_ID', async () => {
        const id = await insertUser('EvasiveJsin');
        await insertUser('player');
        process.env.ADMIN_USER_ID = id.toString();

        await migrateAdminFlag();

        expect(await flags()).toEqual({ 'EvasiveJsin': true, 'player': false });
    });

    it('ignores usernames, so signing up with the admin name grants nothing', async () => {
        const id = await insertUser('EvasiveJsin');
        process.env.ADMIN_USER_ID = id.toString();
        await (await usersCollection()).deleteOne({ _id: id });
        await insertUser('EvasiveJsin');

        await migrateAdminFlag();

        expect(await flags()).toEqual({ 'EvasiveJsin': false });
    });

    it('warns and promotes no one when the user does not exist', async () => {
        const warn = jest.spyOn(logger, 'warn');
        process.env.ADMIN_USER_ID = new ObjectId().toString();
        await insertUser('player');

        await migrateAdminFlag();

        expect(await flags()).toEqual({ 'player': false });
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('not found'));
    });

    it('warns and promotes no one when ADMIN_USER_ID is not a valid id', async () => {
        const warn = jest.spyOn(logger, 'warn');
        process.env.ADMIN_USER_ID = 'EvasiveJsin';
        await insertUser('EvasiveJsin');

        await expect(migrateAdminFlag()).resolves.toBeUndefined();

        expect(await flags()).toEqual({ 'EvasiveJsin': false });
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('not a valid ObjectId'));
    });

    it('logs database errors instead of throwing, so startup does not crash', async () => {
        const error = jest.spyOn(logger, 'error');
        (jest.spyOn(Collection.prototype, 'updateMany') as jest.SpyInstance).mockRejectedValueOnce(new Error('mongo down'));

        await expect(migrateAdminFlag()).resolves.toBeUndefined();

        expect(error).toHaveBeenCalledWith(expect.anything(), 'admin migration failed');
    });

    it('gives the same result when run twice', async () => {
        const id = await insertUser('EvasiveJsin');
        await insertUser('player');
        process.env.ADMIN_USER_ID = id.toString();

        await migrateAdminFlag();
        const first = await flags();
        await migrateAdminFlag();

        expect(await flags()).toEqual(first);
    });
});
