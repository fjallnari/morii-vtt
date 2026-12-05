/** @type {import('jest').Config} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/tests'],
    setupFiles: ['<rootDir>/tests/env.ts'],
    // the in-memory mongod can be slow to start, especially on its first download
    testTimeout: 60000,
};
