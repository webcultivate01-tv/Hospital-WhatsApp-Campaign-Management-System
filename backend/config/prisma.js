// Single shared Prisma client. Use: const prisma = require('../config/prisma');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
