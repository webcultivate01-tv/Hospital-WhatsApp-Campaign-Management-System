// Creates the first admin. Run once:  node seeder/index.js
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

(async () => {
  const email = 'admin@gmail.com';
  await prisma.admin.upsert({
    where: { email },
    update: { role: 'super_admin', isActive: true }, // also promotes an admin created before roles existed
    create: { name: 'Tejas Mehar', email, role: 'super_admin', passwordHash: await bcrypt.hash('admin123', 10) },
  });
  console.log('Admin ready:', email);
  await prisma.$disconnect();
})();
