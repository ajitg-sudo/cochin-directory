import * as XLSX from 'xlsx';
import { PORTRAIT_IMAGES, DAY2_PORTRAIT_IMAGES } from '../data/imageManifest';

const BASE = import.meta.env.BASE_URL;

function withBase(path) {
  // Encode each path segment so filenames with spaces (e.g. "BIBIN BABU.png") load on deploy
  const clean = path.replace(/^\/+/, '');
  const encoded = clean
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${BASE}${encoded}`;
}

const EXCEL_PATHS = {
  day1: withBase('docs/Visitors_Day_1.xlsx'),
  day2: withBase('docs/Visitors_Day_2.xlsx'),
};

const TITLE_PREFIX_RE = /^(ar|er|dr|mr|mrs|ms|at)[\.\-\s]+/i;

function normalizeNameKey(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(TITLE_PREFIX_RE, '')
    .replace(/[^a-z0-9]/g, '');
}

function tokenizeName(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(TITLE_PREFIX_RE, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

const DUMMY_MALE_PHOTO = withBase('assets/day-1-images/dummy-male.png');
const DUMMY_FEMALE_PHOTO = withBase('assets/day-1-images/dummy-female.png');

const FEMALE_FIRST_NAMES = new Set([
  'abhirami', 'aiswarya', 'aishwarya', 'akhila', 'aleena', 'amala', 'amrutha',
  'anagha', 'anamika', 'ananya', 'ancy', 'anitha', 'anjali', 'anjana', 'anju',
  'ann', 'anna', 'annie', 'anu', 'anupama', 'anusha', 'aparna', 'archana',
  'arya', 'ashiqua', 'ashitha', 'aswathi', 'aswathy', 'athira', 'aysha',
  'ayesha', 'bhavana', 'bindu', 'bini', 'bismina', 'chitra', 'cynthia',
  'deepa', 'deepthi', 'devika', 'dhanya', 'divya', 'elizabeth', 'elsa',
  'fathima', 'fatima', 'febina', 'gayathri', 'geetha', 'gopika', 'gowri',
  'grace', 'haritha', 'hema', 'indu', 'jasmin', 'jasmine', 'jisha', 'jincy',
  'jitha', 'jyothi', 'kavitha', 'kavya', 'keerthi', 'krishna', 'lakshmi',
  'latha', 'lekha', 'lekshmi', 'lincy', 'liya', 'malavika', 'manju', 'maria',
  'mariam', 'mary', 'maya', 'meena', 'meera', 'megha', 'merin', 'mini',
  'mira', 'namitha', 'nandana', 'nandini', 'nayana', 'neena', 'neethu',
  'neha', 'nimisha', 'nisha', 'nithya', 'nivedita', 'parvathi', 'parvathy',
  'pooja', 'prathima', 'preethi', 'priya', 'priyanka', 'radha', 'radhika',
  'rajani', 'raji', 'ramya', 'rani', 'rashmi', 'reema', 'reena', 'rekha',
  'remya', 'renjini', 'renu', 'reshma', 'revathi', 'revathy', 'riya', 'rose',
  'roshni', 'ruby', 'safna', 'sajna', 'salma', 'sandra', 'sangeetha',
  'saranya', 'saritha', 'seema', 'shabna', 'shahana', 'shamna', 'shanthi',
  'sheeba', 'sheela', 'sherin', 'shilpa', 'shiny', 'shobha', 'shreya',
  'shruthi', 'siji', 'simi', 'sindhu', 'sini', 'smita', 'smitha', 'sneha',
  'sona', 'sonia', 'soumya', 'sreeja', 'sreekala', 'sreelakshmi', 'sreerekha',
  'sruthi', 'stella', 'suja', 'sujatha', 'sumi', 'sunitha', 'surya', 'susamma',
  'susan', 'swapna', 'swathi', 'swathy', 'teena', 'thahira', 'thauba', 'tina',
  'tresa', 'uma', 'usha', 'vandana', 'varsha', 'veena', 'vidya', 'vijaya',
  'vineetha', 'vinita', 'vrinda', 'zeenath',
]);

// Explicit gender overrides for names the heuristics can't infer reliably
const NAME_GENDER_OVERRIDES = new Map([
  ['nikhilaraveendran', 'female'],
]);

function getFallbackPhoto(name) {
  const raw = cleanText(name);
  const override = NAME_GENDER_OVERRIDES.get(normalizeNameKey(raw));
  if (override === 'female') return DUMMY_FEMALE_PHOTO;
  if (override === 'male') return DUMMY_MALE_PHOTO;

  if (/^(ms|mrs|miss|smt)[\.\s]/i.test(raw)) return DUMMY_FEMALE_PHOTO;
  if (/^(mr|shri)[\.\s]/i.test(raw)) return DUMMY_MALE_PHOTO;

  const tokens = tokenizeName(raw);
  const first = tokens[0] || '';
  if (
    FEMALE_FIRST_NAMES.has(first) ||
    /(lakshmi|devi|kumari|mol)$/i.test(first)
  ) {
    return DUMMY_FEMALE_PHOTO;
  }

  return DUMMY_MALE_PHOTO;
}

function buildImageIndex(images, { forceFrame = false } = {}) {
  const exactMap = new Map();
  const tokenList = [];

  // Process pre-framed first, then raw (needsFrame) so newly added portraits win collisions
  const ordered = [...images].sort(
    (a, b) => Number(Boolean(a.needsFrame)) - Number(Boolean(b.needsFrame))
  );

  for (const img of ordered) {
    if (/^dummy-(male|female)$/i.test(img.stem)) continue;
    const resolvedPath = withBase(img.path);
    const needsFrame = forceFrame || Boolean(img.needsFrame);
    const key = normalizeNameKey(img.stem);
    if (key) exactMap.set(key, { path: resolvedPath, needsFrame });
    const tokens = tokenizeName(img.stem);
    if (tokens.length >= 2) {
      tokenList.push({ tokens, path: resolvedPath, needsFrame });
    }
  }

  return { exactMap, tokenList };
}

const IMAGE_INDEX_BY_DAY = {
  day1: buildImageIndex(PORTRAIT_IMAGES),
  day2: buildImageIndex(DAY2_PORTRAIT_IMAGES, { forceFrame: true }),
};

function findMatchingPhoto(name, day = 'day1') {
  if (!name || name === 'NA') {
    return { photo: DUMMY_MALE_PHOTO, needsFrame: false };
  }

  const index = IMAGE_INDEX_BY_DAY[day] || IMAGE_INDEX_BY_DAY.day1;

  const key = normalizeNameKey(name);
  if (key && index.exactMap.has(key)) {
    const hit = index.exactMap.get(key);
    return { photo: hit.path, needsFrame: hit.needsFrame };
  }

  // Fallback: all tokens (2+ words) of the image filename appear in the person's name
  const nameTokens = new Set(tokenizeName(name));
  if (nameTokens.size >= 2) {
    for (const entry of index.tokenList) {
      if (entry.tokens.every((tok) => nameTokens.has(tok))) {
        return { photo: entry.path, needsFrame: entry.needsFrame };
      }
    }
  }

  return { photo: getFallbackPhoto(name), needsFrame: false };
}

function cleanText(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/\s+/g, ' ').trim();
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

function normalizeSocial(value) {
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

function normalizeWebsite(value) {
  const cleaned = cleanText(value);
  if (!cleaned || cleaned.toUpperCase() === 'NA') return null;
  return cleaned;
}

function mapRowToDelegate(row, index, day) {
  const rawProfile = cleanText(row['Visitor Profile']);
  const otherProfile = cleanText(row['Visitor Profile Other']);
  const role =
    rawProfile && !/^others?$/i.test(rawProfile)
      ? rawProfile
      : otherProfile || 'NA';

  const name = cleanText(row['Contact Person']) || 'NA';
  const company = cleanText(row['Company Name']) || 'NA';
  const phone = cleanText(row['Mobile Number']) || 'NA';
  const emailRaw = cleanText(row['Email']);
  const email = emailRaw ? emailRaw.toLowerCase() : 'NA';
  const website = normalizeWebsite(row['Website']);

  const projectsList = parseListField(row['Projects 2026']);
  const projectTypesList = parseListField(row['Project Types']);

  const productGroups = [
    parseListField(row['Structural Spectrum']),
    parseListField(row['Prestige Panache']),
    parseListField(row['Innovation Sphere'] ?? row['Green Zone']),
  ]
    .filter((group) => group.length > 0)
    .map((group) => group.join(', '));

  const totalProductChars = productGroups.join(' | ').length;
  const { photo, needsFrame } = findMatchingPhoto(name, day);

  return {
    id: `page-${index + 1}`,
    role,
    name,
    company,
    phone,
    email,
    website,
    photo,
    needsFrame,
    socials: {
      personalInstagram: normalizeSocial(row['Personal Insta']),
      companyInstagram: normalizeSocial(row['Firm Insta']),
      personalLinkedIn: normalizeSocial(row['Personal LinkedIn']),
      companyLinkedIn: normalizeSocial(row['Firm LinkedIn']),
    },
    projects2026: projectsList.length > 0 ? projectsList.join(', ') : 'NA',
    typeOfProjects: projectTypesList.length > 0 ? projectTypesList.join(', ') : 'NA',
    procurementPeriod: 'NA',
    productGroups,
    denseProducts: totalProductChars > 480,
  };
}

export async function fetchExcelDelegates(day = 'day1', signal) {
  const basePath = EXCEL_PATHS[day] || EXCEL_PATHS.day1;
  // Bust CDN/browser cache so newly deployed Excel rows always load
  const path = `${basePath}?v=${encodeURIComponent(import.meta.env.VITE_BUILD_ID || '1')}`;
  const response = await fetch(path, {
    signal,
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Failed to load Excel file (${response.status})`);
  }

  const buffer = await response.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  return rows
    .filter((row) =>
      Object.values(row).some((val) => cleanText(val) !== '')
    )
    .map((row, index) => mapRowToDelegate(row, index, day));
}
