// Hospital ID: fixed 2-letter prefix + running 4-digit number -> HW0001, HW0002, HW0003 ...
const PREFIX = 'HW';
const DIGITS = 4;
const FORMAT = new RegExp(`^${PREFIX}\\d{${DIGITS}}$`);

// Next free ID: one more than the highest existing HWxxxx number.
async function generateHospitalCode(prisma) {
  const last = await prisma.hospital.findFirst({
    where: { code: { startsWith: PREFIX } },
    orderBy: { code: 'desc' },
    select: { code: true },
  });
  const n = last && FORMAT.test(last.code) ? Number(last.code.slice(PREFIX.length)) : 0;
  return PREFIX + String(n + 1).padStart(DIGITS, '0');
}

module.exports = { generateHospitalCode, FORMAT, PREFIX };
