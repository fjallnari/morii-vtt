// Runs before each test file's imports, so it wins over values dotenv would load from a local .env.
process.env.PINO_LOG_LEVEL = 'silent';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret';
process.env.MONGO_INITDB_DATABASE = 'codex-test';
// Empty rather than deleted: dotenv only fills in variables that don't exist yet.
process.env.ADMIN_USER_ID = '';
