// Creates the first admin. Run once:  node seeder/index.js
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { generateHospitalCode, FORMAT } = require('../utils/hospitalCode');

const HOSPITALS = [
  { name: 'City Care Hospital', type: 'multi_speciality', email: 'info@citycare.example.com', phone: '9876500001', addressLine1: '12 MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', bedCount: 250, establishedYear: 2005, specialities: ['Cardiology', 'Orthopedics'] },
  { name: 'Sunrise Government Hospital', type: 'government', email: 'contact@sunrisegov.example.com', phone: '9876500002', addressLine1: '45 Station Road', city: 'Nagpur', state: 'Maharashtra', pincode: '440001', bedCount: 400, establishedYear: 1982, specialities: ['General Medicine', 'Pediatrics'] },
  { name: 'Lifeline Trust Hospital', type: 'trust', email: 'hello@lifelinetrust.example.com', phone: '9876500003', addressLine1: '7 Gandhi Nagar', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001', bedCount: 120, establishedYear: 1998, specialities: ['Nephrology'] },
  { name: 'Green Valley Clinic', type: 'clinic', email: 'care@greenvalley.example.com', phone: '9876500004', addressLine1: '3 Lake View Colony', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', bedCount: 20, establishedYear: 2015, specialities: ['Dermatology'] },
  { name: 'Apex Super Speciality Hospital', type: 'private', email: 'admin@apexhospital.example.com', phone: '9876500005', addressLine1: '88 Park Street', city: 'Kolkata', state: 'West Bengal', pincode: '700016', bedCount: 300, establishedYear: 2010, specialities: ['Oncology', 'Neurology'] },
];

(async () => {
  const email = 'admin@gmail.com';
  await prisma.admin.upsert({
    where: { email },
    update: { role: 'super_admin', isActive: true }, // also promotes an admin created before roles existed
    create: { name: 'Tejas Mehar', email, role: 'super_admin', passwordHash: await bcrypt.hash('admin123', 10) },
  });
  console.log('Admin ready:', email);
  const admin = await prisma.admin.findUnique({ where: { email } });
  for (const h of HOSPITALS) {
    const existing = await prisma.hospital.findUnique({ where: { email: h.email } });
    if (existing) {
      if (!FORMAT.test(existing.code)) { // older random ID -> move to the HW0001 style
        await prisma.hospital.update({ where: { id: existing.id }, data: { code: await generateHospitalCode(prisma) } });
      }
      console.log('Hospital exists:', (await prisma.hospital.findUnique({ where: { id: existing.id } })).code, h.name);
      continue;
    }
    const created = await prisma.hospital.create({ data: { ...h, code: await generateHospitalCode(prisma), createdById: admin.id } });
    console.log('Hospital added:', created.code, created.name);
  }
  await prisma.$disconnect();
})();
