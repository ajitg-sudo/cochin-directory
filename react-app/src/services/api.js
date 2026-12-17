const API_ENDPOINT =
  '/api-proxy/api/form/filter-by-eventday?eventDay=Day2&page=1&limit=10';

const AUTH_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhZG1pbklkIjo1LCJyb2xlIjoiYWRtaW4iLCJhZG1pbl9lbWFpbCI6InJlc3BvbnNlQGV4cGVyaWVuem8uaW4iLCJpYXQiOjE3OTY4MTk0ODgsImV4cCI6MTc5NjkwNTg4OH0.L9ZLGpeSq9CA0SS50GqR832HvTLvv_WyniPh8vrXCq8';

function cleanText(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  return /^nil$/i.test(text) ? '' : text;
}

function parseListField(raw) {
  if (raw === null || raw === undefined) return [];

  let items = [];
  if (Array.isArray(raw)) {
    items = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        items = Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        items = [trimmed];
      }
    } else {
      items = [trimmed];
    }
  } else {
    items = [String(raw)];
  }

  return items
    .map((item) =>
      cleanText(item)
        .replace(/\s*,\s*/g, ', ')
        .replace(/(,\s*){2,}/g, ', ')
        .replace(/^,\s*|,\s*$/g, '')
        .trim()
    )
    .filter((item) => item && item.toUpperCase() !== 'NA');
}

function normalizeUrl(value) {
  const cleaned = cleanText(value);
  if (!cleaned || cleaned.toUpperCase() === 'NA') return null;

  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    } catch {
      return cleaned.split(/[?#]/)[0].replace(/\/+$/, '');
    }
  }

  return cleaned;
}

export function mapVisitorToDelegate(visitor, index) {
  const rawProfile = cleanText(visitor.visitorProfile);
  const otherProfile = cleanText(visitor.visitorProfileOther);
  const role =
    rawProfile && !/^others?$/i.test(rawProfile)
      ? rawProfile
      : otherProfile || 'NA';

  const name = cleanText(visitor.contactPerson) || 'NA';
  const company = cleanText(visitor.companyName) || 'NA';
  const phone = cleanText(visitor.mobileNumber) || 'NA';
  const emailRaw = cleanText(visitor.email);
  const email = emailRaw ? emailRaw.toLowerCase() : 'NA';
  const websiteRaw = cleanText(visitor.website);
  const website =
    websiteRaw && websiteRaw.toUpperCase() !== 'NA' ? websiteRaw : null;

  const projectsList = parseListField(visitor.projects2026);
  const projectTypesList = parseListField(visitor.projectTypes);

  const productGroups = [
    parseListField(visitor.structuralSpectrum),
    parseListField(visitor.prestigePanache),
    parseListField(visitor.greenZone),
  ]
    .filter((group) => group.length > 0)
    .map((group) => group.join(', '));

  const totalProductChars = productGroups.join(' | ').length;

  return {
    id: `page-${visitor.id ?? index + 1}`,
    role,
    name,
    company,
    phone,
    email,
    website,
    socials: {
      personalInstagram: normalizeUrl(visitor.personalInsta),
      companyInstagram: normalizeUrl(visitor.firmInsta),
      personalLinkedIn: normalizeUrl(visitor.personalLinkedin),
      companyLinkedIn: normalizeUrl(visitor.firmLinkedin),
    },
    projects2026: projectsList.length > 0 ? projectsList.join(', ') : 'NA',
    typeOfProjects: projectTypesList.length > 0 ? projectTypesList.join(', ') : 'NA',
    procurementPeriod: 'NA',
    productGroups,
    denseProducts: totalProductChars > 480,
  };
}

export async function fetchDirectoryDelegates(signal) {
  const response = await fetch(API_ENDPOINT, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${AUTH_TOKEN}`,
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  const payload = await response.json();
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  return rows.map(mapVisitorToDelegate);
}
