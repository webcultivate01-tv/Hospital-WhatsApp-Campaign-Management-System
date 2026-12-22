// Hospital Management: list, add, edit, change status, delete, and assign admins to hospitals.
// super_admin sees every hospital; other admins only see the hospitals assigned to them.
const prisma = require('../config/prisma');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[0-9\s-]{7,15}$/;
const PINCODE_RE = /^[0-9A-Za-z\s-]{3,10}$/;
const TYPES = ['government', 'private', 'trust', 'clinic', 'multi_speciality', 'other'];
const STATUSES = ['active', 'inactive', 'suspended'];

const fail = (res, status, message) => res.status(status).json({ message });
const serverError = (res, where, error) => {
  console.error(`${where} error:`, error);
  return fail(res, 500, `${where} failed. Please try again.`);
};
const str = (v) => { const s = String(v ?? '').trim(); return s || null; };
const intOrNull = (v) => (v === '' || v == null ? null : Number(v));

// Hospitals the logged-in admin may open.
const scope = (admin) => (admin.role === 'super_admin' ? {} : { admins: { some: { adminId: admin.id } } });

const INCLUDE = { admins: { include: { admin: { select: { id: true, name: true, email: true } } } } };
const view = (h) => {
  const { admins, ...rest } = h;
  return { ...rest, admins: (admins || []).map((a) => a.admin) };
};

// Validates body, returns { data } or { error }.
function parse(body) {
  const d = {
    name: str(body.name), code: str(body.code)?.toUpperCase().replace(/\s+/g, '-'),
    type: body.type || 'private', registrationNumber: str(body.registrationNumber),
    establishedYear: intOrNull(body.establishedYear), bedCount: intOrNull(body.bedCount),
    specialities: Array.isArray(body.specialities) ? body.specialities.map(str).filter(Boolean) : null,
    description: str(body.description), logoUrl: str(body.logoUrl),
    email: str(body.email)?.toLowerCase(), phone: str(body.phone), alternatePhone: str(body.alternatePhone), website: str(body.website),
    addressLine1: str(body.addressLine1), addressLine2: str(body.addressLine2), city: str(body.city), state: str(body.state),
    pincode: str(body.pincode), country: str(body.country) || 'India',
    contactPersonName: str(body.contactPersonName), contactPersonPhone: str(body.contactPersonPhone),
    contactPersonEmail: str(body.contactPersonEmail)?.toLowerCase(),
    status: body.status || 'active', notes: str(body.notes),
  };
  const year = new Date().getFullYear();
  if (!d.name) return { error: 'Hospital name is required.' };
  if (!d.code) return { error: 'Hospital code is required.' };
  if (!TYPES.includes(d.type)) return { error: 'Invalid hospital type.' };
  if (!STATUSES.includes(d.status)) return { error: 'Invalid status.' };
  if (!d.email || !EMAIL_RE.test(d.email)) return { error: 'Please enter a valid hospital email.' };
  if (!d.phone || !PHONE_RE.test(d.phone)) return { error: 'Please enter a valid phone number.' };
  if (d.alternatePhone && !PHONE_RE.test(d.alternatePhone)) return { error: 'Invalid alternate phone number.' };
  if (d.contactPersonPhone && !PHONE_RE.test(d.contactPersonPhone)) return { error: 'Invalid contact person phone.' };
  if (d.contactPersonEmail && !EMAIL_RE.test(d.contactPersonEmail)) return { error: 'Invalid contact person email.' };
  if (!d.addressLine1 || !d.city || !d.state) return { error: 'Address, city and state are required.' };
  if (!d.pincode || !PINCODE_RE.test(d.pincode)) return { error: 'Please enter a valid pincode.' };
  if (d.establishedYear != null && !(Number.isInteger(d.establishedYear) && d.establishedYear >= 1800 && d.establishedYear <= year)) return { error: 'Invalid established year.' };
  if (d.bedCount != null && !(Number.isInteger(d.bedCount) && d.bedCount >= 0)) return { error: 'Bed count must be a positive number.' };
  return { data: d };
}

// Returns a message if email / code / registration number already belongs to another hospital.
async function duplicate(d, ignoreId) {
  const or = [{ email: d.email }, { code: d.code }];
  if (d.registrationNumber) or.push({ registrationNumber: d.registrationNumber });
  const hit = await prisma.hospital.findFirst({ where: { OR: or, ...(ignoreId ? { id: { not: ignoreId } } : {}) } });
  if (!hit) return null;
  if (hit.email === d.email) return 'A hospital with this email already exists.';
  if (hit.code === d.code) return 'This hospital code is already in use.';
  return 'This registration number is already in use.';
}

async function load(req, res) {
  const id = Number(req.params.id);
  const hospital = Number.isInteger(id)
    ? await prisma.hospital.findFirst({ where: { id, ...scope(req.admin) }, include: INCLUDE })
    : null;
  if (!hospital) { fail(res, 404, 'Hospital not found.'); return null; }
  return hospital;
}

// GET /api/hospitals?search=&status=&type=&city=&page=&limit=
exports.list = async (req, res) => {
  try {
    const { search, status, type, city } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const where = { ...scope(req.admin) };
    if (search) {
      const s = String(search);
      where.OR = [{ name: { contains: s } }, { code: { contains: s } }, { email: { contains: s } }, { phone: { contains: s } }, { city: { contains: s } }];
    }
    if (STATUSES.includes(status)) where.status = status;
    if (TYPES.includes(type)) where.type = type;
    if (city) where.city = { contains: String(city) };
    const [total, hospitals] = await Promise.all([
      prisma.hospital.count({ where }),
      prisma.hospital.findMany({ where, include: INCLUDE, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    ]);
    return res.json({ hospitals: hospitals.map(view), total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    return serverError(res, 'Load hospitals', error);
  }
};

// GET /api/hospitals/:id
exports.get = async (req, res) => {
  try {
    const h = await load(req, res);
    if (h) return res.json({ hospital: view(h) });
  } catch (error) {
    return serverError(res, 'Load hospital', error);
  }
};

// POST /api/hospitals  (also accepts adminIds: [] to assign admins right away)
exports.create = async (req, res) => {
  try {
    const { data, error } = parse(req.body);
    if (error) return fail(res, 400, error);
    const dup = await duplicate(data);
    if (dup) return fail(res, 409, dup);
    const adminIds = Array.isArray(req.body.adminIds) ? req.body.adminIds.map(Number).filter(Number.isInteger) : [];
    // A non-super admin who adds a hospital gets access to it automatically.
    if (req.admin.role !== 'super_admin' && !adminIds.includes(req.admin.id)) adminIds.push(req.admin.id);
    const hospital = await prisma.hospital.create({
      data: { ...data, createdById: req.admin.id, admins: { create: [...new Set(adminIds)].map((adminId) => ({ adminId })) } },
      include: INCLUDE,
    });
    return res.status(201).json({ hospital: view(hospital) });
  } catch (error) {
    return serverError(res, 'Add hospital', error);
  }
};

// PUT /api/hospitals/:id
exports.update = async (req, res) => {
  try {
    const h = await load(req, res);
    if (!h) return;
    const { data, error } = parse({ ...req.body, status: req.body.status || h.status });
    if (error) return fail(res, 400, error);
    const dup = await duplicate(data, h.id);
    if (dup) return fail(res, 409, dup);
    const updated = await prisma.hospital.update({ where: { id: h.id }, data, include: INCLUDE });
    return res.json({ hospital: view(updated) });
  } catch (error) {
    return serverError(res, 'Update hospital', error);
  }
};

// PATCH /api/hospitals/:id/status  { status }
exports.setStatus = async (req, res) => {
  try {
    const h = await load(req, res);
    if (!h) return;
    if (!STATUSES.includes(req.body.status)) return fail(res, 400, 'Invalid status.');
    const updated = await prisma.hospital.update({ where: { id: h.id }, data: { status: req.body.status }, include: INCLUDE });
    return res.json({ hospital: view(updated) });
  } catch (error) {
    return serverError(res, 'Change status', error);
  }
};

// PUT /api/hospitals/:id/admins  { adminIds: [1,2] }  (super admin) -> replaces the list of admins with access
exports.setAdmins = async (req, res) => {
  try {
    const h = await load(req, res);
    if (!h) return;
    const ids = [...new Set((Array.isArray(req.body.adminIds) ? req.body.adminIds : []).map(Number))];
    if (!ids.every(Number.isInteger)) return fail(res, 400, 'adminIds must be a list of admin ids.');
    const found = await prisma.admin.count({ where: { id: { in: ids } } });
    if (found !== ids.length) return fail(res, 400, 'One or more admins do not exist.');
    await prisma.$transaction([
      prisma.adminHospital.deleteMany({ where: { hospitalId: h.id } }),
      prisma.adminHospital.createMany({ data: ids.map((adminId) => ({ adminId, hospitalId: h.id })) }),
    ]);
    const updated = await prisma.hospital.findUnique({ where: { id: h.id }, include: INCLUDE });
    return res.json({ hospital: view(updated) });
  } catch (error) {
    return serverError(res, 'Assign admins', error);
  }
};

// DELETE /api/hospitals/:id  (super admin)
exports.remove = async (req, res) => {
  try {
    const h = await load(req, res);
    if (!h) return;
    await prisma.hospital.delete({ where: { id: h.id } });
    return res.json({ message: 'Hospital deleted.' });
  } catch (error) {
    return serverError(res, 'Delete hospital', error);
  }
};
