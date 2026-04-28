// Prisma client singleton.
// Guards against DATABASE_URL being unset (Postgres is optional until Step 17).
const { PrismaClient } = require('@prisma/client');

let prisma = null;

if (process.env.DATABASE_URL) {
  prisma = new PrismaClient();
} else {
  console.warn('[prisma] DATABASE_URL not set — audit log disabled');
}

module.exports = prisma;
