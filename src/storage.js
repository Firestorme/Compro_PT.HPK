import { supabase } from './supabaseClient.js';

export const ADMIN_PIN = 'admin123';

const STORAGE_KEYS = {
  PROJECTS: 'site_projects_v1',
  LOGO: 'site_company_logo_v1',
  SITE_DATA: 'site_data_v1',
};

const ASSET_BUCKET = 'compro_assets';
const SITE_ROW_ID = 'default';

function createSvgDataUri(svgMarkup) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svgMarkup.trim()
  )}`;
}

// Ilustrasi / gambar default ringan (tanpa ketergantungan file eksternal)
export const DEFAULT_HERO_IMAGE = createSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#191816"/>
      <stop offset="55%" stop-color="#2A2421"/>
      <stop offset="100%" stop-color="#4A1418"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#bgGrad)"/>
  <rect width="1600" height="900" fill="url(#grid)"/>
  <polygon points="1080,150 1420,340 1420,740 1080,900 740,740 740,340" fill="none" stroke="#A61C24" stroke-opacity="0.45" stroke-width="3"/>
  <polygon points="1140,240 1360,365 1360,680 1140,805 920,680 920,365" fill="#A61C24" fill-opacity="0.14" stroke="#EAE5DF" stroke-opacity="0.18" stroke-width="1.5"/>
  <rect x="990" y="420" width="90" height="260" fill="#EAE5DF" fill-opacity="0.08"/>
  <rect x="1100" y="320" width="110" height="360" fill="#EAE5DF" fill-opacity="0.12"/>
  <rect x="1230" y="380" width="95" height="300" fill="#A61C24" fill-opacity="0.28"/>
  <line x1="0" y1="760" x2="1600" y2="760" stroke="#EAE5DF" stroke-opacity="0.12" stroke-width="1"/>
</svg>
`);

export const DEFAULT_PROJECT_IMAGE = createSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <linearGradient id="projGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#23211E"/>
      <stop offset="100%" stop-color="#5A171C"/>
    </linearGradient>
    <pattern id="pGrid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="750" fill="url(#projGrad)"/>
  <rect width="1200" height="750" fill="url(#pGrid)"/>
  <rect x="180" y="210" width="220" height="360" rx="8" fill="#EAE5DF" fill-opacity="0.10" stroke="#EAE5DF" stroke-opacity="0.22"/>
  <rect x="430" y="150" width="270" height="420" rx="8" fill="#EAE5DF" fill-opacity="0.14" stroke="#EAE5DF" stroke-opacity="0.25"/>
  <rect x="730" y="260" width="290" height="310" rx="8" fill="#A61C24" fill-opacity="0.32" stroke="#FF8A80" stroke-opacity="0.35"/>
  <line x1="90" y1="570" x2="1110" y2="570" stroke="#EAE5DF" stroke-opacity="0.25" stroke-width="2"/>
</svg>
`);

export const DEFAULT_SITE_DATA = {
  companyName: 'PT. HAKA PERKASA KONSTRUKSI',
  shortName: 'PT HAKA PERKASA KONSTRUKSI',
  tagline: 'Kontraktor Sipil, Struktur & Pekerjaan Industri Terpercaya',
  hero: {
    eyebrow: 'KONSTRUKSI SIPIL & INDUSTRI',
    title: 'Membangun Infrastruktur Presisi & Berkelanjutan',
    description:
      'Mitra pelaksana konstruksi sipil, arsitektural, dan fasilitas industri dengan standar mutu, ketepatan waktu, serta keselamatan kerja (K3).',
    image: DEFAULT_HERO_IMAGE,
    primaryCta: 'Lihat Portofolio Proyek',
    secondaryCta: 'Layanan Kami',
  },
  stats: [
    { id: 'st-1', label: 'Tahun Pengalaman', target: 10, suffix: '+' },
    { id: 'st-2', label: 'Proyek Terselesaikan', target: 45, suffix: '+' },
    { id: 'st-3', label: 'Klien Industri & Komersial', target: 25, suffix: '+' },
  ],
  promoCard: {
    badge: 'SOLUSI TERPADU',
    title: 'Survei Lokasi & Estimasi Proyek',
    description:
      'Konsultasikan kebutuhan pembangunan, renovasi, maupun pekerjaan fasilitas industri Anda bersama tim teknis kami.',
  },
  services: [
    {
      id: 'srv-1',
      title: 'Konstruksi Sipil & Struktur',
      desc: 'Pekerjaan pondasi, struktur beton bertulang, struktur baja, serta perkuatan bangunan industri dan komersial.',
      note: 'Standar SNI & K3',
    },
    {
      id: 'srv-2',
      title: 'Arsitektural & Finishing Industri',
      desc: 'Pekerjaan lantai epoxy industri, partisi, fasad, renovasi gedung, serta penataan ruang operasional.',
      note: 'Presisi & Tahan Lama',
    },
    {
      id: 'srv-3',
      title: 'Utilitas & Infrastruktur Pendukung',
      desc: 'Pekerjaan drainase kawasan, perkerasan halaman/akses alat berat, serta fasilitas pendukung operasional.',
      note: 'Tepat Waktu',
    },
  ],
  about: {
    title: 'Tentang Kami',
    description:
      'Perusahaan jasa konstruksi yang berfokus pada pelaksanaan pekerjaan sipil, struktur, dan fasilitas industri secara terukur, aman, dan tepat sasaran.',
    vision:
      'Menjadi perusahaan kontraktor pilihan utama yang unggul dalam kualitas pekerjaan, keselamatan kerja, dan kepercayaan mitra.',
    mission:
      'Menyelesaikan setiap proyek tepat waktu dan sesuai spesifikasi melalui tenaga ahli kompeten, perencanaan matang, serta tata kelola yang transparan.',
    qualityPolicy:
      'Mengutamakan kepatuhan regulasi, zero accident di area kerja, serta pemeriksaan mutu bertahap dari tahap persiapan hingga serah terima.',
    badges: [
      {
        id: 'leg-1',
        title: 'Legalitas Usaha (NIB & Akta)',
        sub: 'Terdaftar resmi dan aktif sesuai ketentuan perizinan berusaha.',
        docNumber: 'NIB / Akta Perseroan',
        image: '',
      },
      {
        id: 'leg-2',
        title: 'Sertifikasi Badan Usaha & K3',
        sub: 'Penerapan standar keselamatan kerja dan mutu konstruksi di lapangan.',
        docNumber: 'SBU / SMK3',
        image: '',
      },
    ],
    orgStructure: [
      {
        role: 'Direktur Utama',
        name: 'Pimpinan Perusahaan',
        photo: '',
      },
      {
        role: 'Operasional & Proyek',
        name: 'Tim Pelaksana & Pengawas Lapangan',
        photo: '',
      },
      {
        role: 'Administrasi, Legal & HSE',
        name: 'Tim Keuangan, Legalitas & K3',
        photo: '',
      },
    ],
  },
  contact: {
    title: 'Kontak Kami',
    description:
      'Hubungi kami untuk permintaan penawaran harga (RFQ), jadwal survei lapangan, atau diskusi kebutuhan proyek.',
    address: 'Jl. Industri / Perkantoran (Dapat diperbarui di Admin)',
    phone: '+62 812-0000-0000',
    email: 'info@perusahaan.co.id',
    serviceOptions: [
      'Konstruksi Sipil & Struktur',
      'Arsitektural & Finishing Industri',
      'Renovasi & Perbaikan Fasilitas',
      'Survei & Konsultasi Proyek',
    ],
    successTitle: 'Permintaan Penawaran Tercatat',
    successMessage:
      'Terima kasih. Permintaan penawaran Anda telah tercatat dan akan segera ditindaklanjuti.',
  },
  footer: {
    copyright: '© 2026 PT. HAKA PERKASA KONSTRUKSI. Hak cipta dilindungi.',
  },
  employees: [
    {
      id: 'emp-1',
      name: 'Pimpinan Perusahaan',
      role: 'Direktur Utama',
      bio: 'Memimpin arah strategis dan pengelolaan proyek perusahaan.',
      photo: '',
      isLeader: true,
    },
    {
      id: 'emp-2',
      name: 'Koordinator Proyek',
      role: 'Operasional & Lapangan',
      bio: 'Mengatur jadwal pelaksanaan, mutu pekerjaan, dan keselamatan kerja.',
      photo: '',
      isLeader: false,
    },
    {
      id: 'emp-3',
      name: 'Admin & HSE',
      role: 'Administrasi, Legal & K3',
      bio: 'Menangani dokumen proyek, legalitas, dan kepatuhan K3.',
      photo: '',
      isLeader: false,
    },
  ],
  legalities: [],
  globalBackground: {
    mode: 'architectural',
    image: '',
    overlayOpacity: 0.55,
    blurPx: 2,
  },
};

export const EMPTY_SITE_DATA = DEFAULT_SITE_DATA;

export const DEFAULT_PROJECTS = [
  {
    id: 'proj-default-1',
    title: 'Pekerjaan Struktur & Lantai Industri',
    category: 'Civil & Architectural',
    startYear: '2025',
    endYear: '2026',
    year: '2026',
    location: 'Kawasan Industri',
    area: 'Struktur & Lantai Kerja',
    client: 'Klien Industri',
    description:
      'Contoh proyek bawaan. Edit atau ganti data serta foto proyek ini langsung melalui Dashboard Admin.',
    image: DEFAULT_PROJECT_IMAGE,
    images: [DEFAULT_PROJECT_IMAGE],
    hidden: false,
  },
];

function mergeSiteData(raw = {}) {
  const base = DEFAULT_SITE_DATA;
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    ...base,
    ...src,
    hero: { ...base.hero, ...(src.hero || {}) },
    promoCard: { ...base.promoCard, ...(src.promoCard || {}) },
    about: {
      ...base.about,
      ...(src.about || {}),
      badges: Array.isArray(src.about?.badges) ? src.about.badges : base.about.badges,
      orgStructure: Array.isArray(src.about?.orgStructure)
        ? src.about.orgStructure
        : base.about.orgStructure,
    },
    contact: {
      ...base.contact,
      ...(src.contact || {}),
      serviceOptions: Array.isArray(src.contact?.serviceOptions)
        ? src.contact.serviceOptions
        : base.contact.serviceOptions,
    },
    footer: { ...base.footer, ...(src.footer || {}) },
    stats: Array.isArray(src.stats) ? src.stats : base.stats,
    services: Array.isArray(src.services) ? src.services : base.services,
    employees: Array.isArray(src.employees) ? src.employees : base.employees,
    legalities: Array.isArray(src.legalities) ? src.legalities : base.legalities,
    globalBackground: {
      ...base.globalBackground,
      ...(src.globalBackground || {}),
    },
  };
}

export function normalizeProject(proj = {}) {
  const list = Array.isArray(proj.images)
    ? proj.images.filter(Boolean)
    : proj.image
      ? [proj.image]
      : [DEFAULT_PROJECT_IMAGE];
  const rawYear = String(proj.year || '').trim();
  const startYear = String(proj.startYear || rawYear || '').trim();
  const endYear = String(proj.endYear || rawYear || startYear || '').trim();
  const year = String(rawYear || endYear || startYear || '').trim();

  return {
    ...proj,
    startYear,
    endYear,
    year,
    images: list,
    image: list[0] || DEFAULT_PROJECT_IMAGE,
    hidden: Boolean(proj.hidden),
  };
}

export function notifySiteUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('site-storage-updated'));
  }
}

function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn(`Gagal menyimpan ke localStorage (${key}):`, err);
    return false;
  }
}

function safeRemoveItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function clearLocalCache() {
  if (typeof window === 'undefined') return;
  safeRemoveItem(STORAGE_KEYS.SITE_DATA);
  safeRemoveItem(STORAGE_KEYS.PROJECTS);
  safeRemoveItem(STORAGE_KEYS.LOGO);
  notifySiteUpdated();
}

export function getSiteData() {
  if (typeof window === 'undefined') return DEFAULT_SITE_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SITE_DATA);
    if (!raw) return DEFAULT_SITE_DATA;
    return mergeSiteData(JSON.parse(raw));
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(nextData) {
  if (typeof window === 'undefined') return false;
  const merged = mergeSiteData(nextData);
  const ok = safeSetItem(STORAGE_KEYS.SITE_DATA, JSON.stringify(merged));
  if (ok) notifySiteUpdated();
  return ok;
}

export function resetSiteData() {
  if (typeof window === 'undefined') return DEFAULT_SITE_DATA;
  safeRemoveItem(STORAGE_KEYS.SITE_DATA);
  notifySiteUpdated();
  return DEFAULT_SITE_DATA;
}

export function getProjects() {
  if (typeof window === 'undefined') return DEFAULT_PROJECTS.map(normalizeProject);
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!raw) return DEFAULT_PROJECTS.map(normalizeProject);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeProject) : [];
  } catch {
    return DEFAULT_PROJECTS.map(normalizeProject);
  }
}

export function saveProjects(nextProjects) {
  if (typeof window === 'undefined') return false;
  const normalized = (nextProjects || []).map(normalizeProject);
  const ok = safeSetItem(STORAGE_KEYS.PROJECTS, JSON.stringify(normalized));
  if (ok) notifySiteUpdated();
  return ok;
}

export function getCompanyLogo() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEYS.LOGO) || '';
}

export function saveCompanyLogo(logoUrlOrBase64) {
  if (typeof window === 'undefined') return false;
  const ok = safeSetItem(STORAGE_KEYS.LOGO, logoUrlOrBase64 || '');
  if (ok) notifySiteUpdated();
  return ok;
}

// --- SUPABASE DATABASE & STORAGE SYNC ---

function mapRowToProject(row = {}) {
  const rawImages = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
  const mergedImages =
    rawImages.length > 0 ? rawImages : row.image ? [row.image] : [DEFAULT_PROJECT_IMAGE];

  return normalizeProject({
    id: row.id,
    title: row.title || '',
    category: row.category || '',
    startYear: row.startYear || row.year || '',
    endYear: row.endYear || row.year || '',
    year: row.year || '',
    location: row.location || '',
    area: row.area || '',
    client: row.client || '',
    description: row.description || '',
    image: row.image || mergedImages[0] || DEFAULT_PROJECT_IMAGE,
    images: mergedImages,
    hidden: Boolean(row.hidden),
  });
}

function mapProjectToRow(proj = {}, index = 0) {
  const norm = normalizeProject(proj);
  return {
    id: norm.id || `proj-${Date.now()}-${index}`,
    title: norm.title || '',
    category: norm.category || '',
    year: String(norm.year || ''),
    location: norm.location || '',
    area: norm.area || '',
    client: norm.client || '',
    description: norm.description || '',
    image: norm.image || '',
    images: norm.images,
    hidden: Boolean(norm.hidden),
    sort_order: index,
    updated_at: new Date().toISOString(),
  };
}

export async function syncSiteDataFromSupabase() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('id, company_name, short_name, tagline, logo_url, data')
    .eq('id', SITE_ROW_ID)
    .maybeSingle();

  if (error) throw error;

  const rawPayload = data?.data && typeof data.data === 'object' ? data.data : {};
  const merged = mergeSiteData({
    ...rawPayload,
    companyName:
      data?.company_name ?? rawPayload.companyName ?? DEFAULT_SITE_DATA.companyName,
    shortName:
      data?.short_name ?? rawPayload.shortName ?? DEFAULT_SITE_DATA.shortName,
    tagline: data?.tagline ?? rawPayload.tagline ?? DEFAULT_SITE_DATA.tagline,
  });

  const resolvedLogo = data?.logo_url || merged.logoUrl || '';

  safeSetItem(STORAGE_KEYS.SITE_DATA, JSON.stringify(merged));
  if (resolvedLogo) {
    safeSetItem(STORAGE_KEYS.LOGO, resolvedLogo);
  } else {
    safeRemoveItem(STORAGE_KEYS.LOGO);
  }
  notifySiteUpdated();

  return { siteData: merged, logo: resolvedLogo };
}

export async function saveSiteDataToSupabase(nextSiteData, logoOverride) {
  const merged = mergeSiteData(nextSiteData);
  const logoToSave =
    typeof logoOverride === 'string' ? logoOverride : getCompanyLogo();

  const payload = {
    id: SITE_ROW_ID,
    company_name: merged.companyName,
    short_name: merged.shortName,
    tagline: merged.tagline,
    logo_url: logoToSave || '',
    data: merged,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' });

  if (error) throw error;

  safeSetItem(STORAGE_KEYS.SITE_DATA, JSON.stringify(merged));
  if (typeof logoOverride === 'string') {
    if (logoOverride) {
      safeSetItem(STORAGE_KEYS.LOGO, logoOverride);
    } else {
      safeRemoveItem(STORAGE_KEYS.LOGO);
    }
  }
  notifySiteUpdated();
  return merged;
}

export async function syncProjectsFromSupabase() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;

  const mapped = Array.isArray(data) ? data.map(mapRowToProject) : [];
  safeSetItem(STORAGE_KEYS.PROJECTS, JSON.stringify(mapped));
  notifySiteUpdated();
  return mapped;
}

export async function saveProjectsToSupabase(nextProjects = []) {
  const normalized = (nextProjects || []).map(normalizeProject);
  const rows = normalized.map((proj, idx) => mapProjectToRow(proj, idx));

  if (rows.length > 0) {
    const { error: upsertError } = await supabase
      .from('projects')
      .upsert(rows, { onConflict: 'id' });
    if (upsertError) throw upsertError;

    const keepIds = new Set(rows.map((r) => r.id));
    const { data: existingRows, error: fetchError } = await supabase
      .from('projects')
      .select('id');
    if (!fetchError && Array.isArray(existingRows)) {
      const idsToDelete = existingRows
        .map((r) => r.id)
        .filter((id) => !keepIds.has(id));
      if (idsToDelete.length > 0) {
        const { error: delError } = await supabase
          .from('projects')
          .delete()
          .in('id', idsToDelete);
        if (delError) throw delError;
      }
    }
  } else {
    const { error: delAllError } = await supabase
      .from('projects')
      .delete()
      .neq('id', '');
    if (delAllError) throw delAllError;
  }

  safeSetItem(STORAGE_KEYS.PROJECTS, JSON.stringify(normalized));
  notifySiteUpdated();
  return normalized;
}

export async function uploadAssetToSupabase(file, folder = 'general') {
  if (!file) throw new Error('File tidak ditemukan');
  const cleanFolder = String(folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
  const ext = (file.name.split('.').pop() || 'jpg')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const filePath = `${cleanFolder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext || 'jpg'}`;

  const { error: uploadError } = await supabase.storage
    .from(ASSET_BUCKET)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(ASSET_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Gagal mendapatkan public URL aset dari Storage');
  }
  return data.publicUrl;
}

export function compressImageFile(
  file,
  maxSize = 1600,
  quality = 0.85,
  preserveAlpha = false
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('File tidak ditemukan'));
      return;
    }

    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        if (!preserveAlpha) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        const mimeType =
          preserveAlpha && (file.type === 'image/png' || file.type === 'image/webp')
            ? file.type
            : 'image/jpeg';
        resolve(canvas.toDataURL(mimeType, quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function updateDynamicSEOSchema(visibleProjects = [], logoUrl = '') {
  if (typeof document === 'undefined') return;
  const site = getSiteData();
  const titleParts = [site.companyName, site.hero?.title].filter(Boolean);
  document.title = titleParts.length > 0 ? titleParts.join(' — ') : 'Company Profile';

  let script = document.getElementById('dynamic-org-schema');
  if (!script) {
    script = document.createElement('script');
    script.id = 'dynamic-org-schema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const employeeCount = Array.isArray(site.employees) ? site.employees.length : 0;
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.companyName || undefined,
    logo: logoUrl || undefined,
    telephone: site.contact?.phone || undefined,
    email: site.contact?.email || undefined,
    address: site.contact?.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: site.contact.address,
          addressCountry: 'ID',
        }
      : undefined,
    numberOfEmployees: employeeCount || undefined,
  });
}