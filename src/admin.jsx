import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Lock,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Image as ImageIcon,
  FolderKanban,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Star,
  Search,
  Building2,
  MapPin,
  Home,
  ShieldCheck,
  ArrowLeft,
  Users,
  ArrowUp,
  ArrowDown,
  UserPlus,
  LayoutGrid,
  List,
  MoreVertical,
  Briefcase,
  FileText,
  UserCog,
} from 'lucide-react';
import {
  ADMIN_PIN,
  getProjects,
  saveProjects,
  getCompanyLogo,
  saveCompanyLogo,
  getSiteData,
  saveSiteData,
  compressImageFile,
  normalizeProject,
} from './storage.js';

const DEFAULT_COMPANY_NAME = 'PT. HAKA PERKASA KONSTRUKSI';
const DEFAULT_SHORT_NAME = 'HAKA PERKASA';
const DEFAULT_TAGLINE = 'Industrial Construction & Engineering';

const DEFAULT_HERO = {
  eyebrow: 'Industrial Construction & Engineering',
  title: 'PT. HAKA PERKASA KONSTRUKSI',
  description:
    'Mitra terpercaya pekerjaan konstruksi sipil, arsitektur, mekanikal, dan elektrikal industri di area Cikarang, Bekasi, Karawang, dan sekitarnya — dari tahap perencanaan hingga pelaksanaan di lapangan.',
  image: '',
};

const DEFAULT_STATS = [
  { id: 'st-1', label: 'Pilar Keahlian Utama', target: 3, suffix: '' },
  { id: 'st-2', label: 'Portofolio Proyek Industri', target: 11, suffix: '+' },
  { id: 'st-3', label: 'Standar Mutu & K3', target: 100, suffix: '%' },
];

const DEFAULT_SERVICES = [
  {
    id: 'srv-civil',
    title: '01. Civil & Architectural Engineering',
    desc: 'Design & Planning, Construction Works, Steel Construction, Hard/Soft Landscape, Floor/Protective/Decorative Painting.',
    note: '',
  },
  {
    id: 'srv-electrical',
    title: '02. Electrical Engineering',
    desc: 'Power Distribution System, Medium Voltage Cubicle, Building Automation, Fire Alarm, Lightning Protection, Generating & Maintenance System.',
    note: '',
  },
  {
    id: 'srv-mechanical',
    title: '03. Mechanical Engineering',
    desc: 'Piping & Plumbing, Air Conditioning & Ducting, Fire Hydrant & Sprinkler System, Setting Machine & Factory Relocation.',
    note: '',
  },
];

const DEFAULT_ABOUT = {
  description:
    'PT. HAKA PERKASA KONSTRUKSI didukung oleh tenaga ahli profesional dan berpengalaman di bidang konstruksi sipil, arsitektur, mekanikal, dan elektrikal untuk memastikan setiap proyek berjalan tepat mutu, tepat waktu, dan mengutamakan keselamatan kerja (K3).',
  vision:
    'Menjadi perusahaan kontraktor dan rekayasa konstruksi industri yang unggul, terpercaya, dan berdaya saing tinggi.',
  mission:
    'Memberikan solusi konstruksi berkualitas tinggi melalui tenaga ahli kompeten, penerapan K3 dan mutu berkelanjutan, serta ketepatan waktu pelaksanaan bagi setiap klien.',
  badges: [
    {
      id: 'leg-akta-ahu',
      title: 'Akta Pendirian & SK Kemenkumham',
      docNumber: 'Akta No. 65 (07 Nov 2023) • AHU-0091943.AH.01.01.TAHUN 2023',
      sub: 'Badan hukum resmi Perseroan Terbatas terdaftar di Kemenkumham RI',
      image: '',
    },
    {
      id: 'leg-nib-npwp',
      title: 'NIB & NPWP Perusahaan',
      docNumber: 'NIB: 1512230032692 • NPWP: 99.315.472.3-413.000',
      sub: 'Terdaftar resmi OSS & administrasi perpajakan perusahaan',
      image: '',
    },
    {
      id: 'leg-sbu',
      title: 'SBU Konstruksi (KBLI 41013)',
      docNumber: 'No. 202506051604064628887 • Asosiasi P3IM • Reg. LPJK',
      sub: 'Konstruksi Gedung Industri terverifikasi asosiasi & LPJK',
      image: '',
    },
    {
      id: 'leg-lpjk-k3',
      title: 'Kompetensi LPJK & K3 Kemnaker',
      docNumber: 'Pelaksana Gedung Madya (Level 5) & K3 Bekerja di Ketinggian',
      sub: 'Sertifikasi kompetensi tenaga pelaksana & keselamatan kerja Kemnaker RI',
      image: '',
    },
  ],
  orgStructure: [
    { role: 'Komisaris', name: 'Yasnul Kamal', photo: '' },
    { role: 'Direktur', name: 'Yudi Jamaludin', photo: '' },
    { role: 'Safety / HSE', name: 'Husni, Aditya, Faiz', photo: '' },
    { role: 'Marketing & Management', name: 'Ficki, Adrian R.', photo: '' },
    { role: 'Engineering & Drafter', name: 'Widiarto • Drafter: Felis S.', photo: '' },
    { role: 'Project', name: 'Bayu Mega. W, Suryo, Agus Y.', photo: '' },
    {
      role: 'Finance (Akt / Pajak / Purch / Log)',
      name: 'Meila Anissa, Teguh, Zulyadi, Andri Wibowo',
      photo: '',
    },
  ],
};

const DEFAULT_CONTACT = {
  phone: '0811 8339 9061 (Office) / 0812 8625 0254',
  email: 'haka.konstruksi9@gmail.com',
  address:
    'Office: Jl. Inspeksi Kalimalang Kp. Tegal Danas Tower RT/RW 001/002, Desa Hegarmukti, Kec. Cikarang Pusat, Kab. Bekasi | Workshop: Jl. Inspeksi Kali Malang No. 53 Tegal Danas, Jaya Mukti, Cikarang Pusat - Bekasi',
};

const EMPTY_FORM = {
  id: '',
  title: '',
  category: 'Civil & Architectural',
  startYear: String(new Date().getFullYear()),
  endYear: String(new Date().getFullYear()),
  year: String(new Date().getFullYear()),
  location: '',
  area: '',
  client: '',
  description: '',
  images: [],
  hidden: false,
};

const EMPTY_EMPLOYEE = {
  id: '',
  name: '',
  role: '',
  bio: '',
  photo: '',
  isLeader: false,
};

const EMPTY_LEGAL_DOC = {
  id: '',
  title: '',
  sub: '',
  docNumber: '',
  image: '',
};

const EMPTY_NEW_USER = {
  name: '',
  username: '',
  password: '',
  role: 'project_only',
};

const ROLES = {
  FULL_ACCESS: 'full_access',
  PROJECT_ONLY: 'project_only',
};

const ROLE_LABELS = {
  [ROLES.FULL_ACCESS]: 'Akses Penuh (Ubah Keseluruhan)',
  [ROLES.PROJECT_ONLY]: 'Khusus Upload & Kelola Project',
};

const DEFAULT_ADMIN_USERS = [
  {
    id: 'usr-super-admin',
    name: 'Super Admin',
    username: 'admin',
    password: String(ADMIN_PIN || 'admin123'),
    role: ROLES.FULL_ACCESS,
    active: true,
  },
];

// Idle timeout 10 menit
const IDLE_TIMEOUT_MS = 10 * 60 * 1000;
const SESSION_CHECK_INTERVAL_MS = 1000;
const ADMIN_SESSION_STORAGE_KEY = 'pthpk-admin-idle-session';

function createStoredSession(user, idleMs = IDLE_TIMEOUT_MS) {
  const now = Date.now();
  const session = {
    userId: user.id,
    name: user.name,
    username: user.username,
    role: user.role === ROLES.FULL_ACCESS ? ROLES.FULL_ACCESS : ROLES.PROJECT_ONLY,
    loginAt: now,
    lastActivityAt: now,
    expiresAt: now + idleMs,
  };
  try {
    window.localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Abaikan jika localStorage gagal diakses
  }
  return session;
}

function readValidSession() {
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || Date.now() >= Number(parsed.expiresAt)) {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return null;
    }
    return {
      ...parsed,
      role:
        parsed.role === ROLES.FULL_ACCESS ? ROLES.FULL_ACCESS : ROLES.PROJECT_ONLY,
    };
  } catch {
    return null;
  }
}

function touchStoredSession(idleMs = IDLE_TIMEOUT_MS) {
  const current = readValidSession();
  if (!current) return null;
  const now = Date.now();
  const updated = {
    ...current,
    lastActivityAt: now,
    expiresAt: now + idleMs,
  };
  try {
    window.localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika localStorage gagal diakses
  }
  return updated;
}

function clearStoredSession() {
  try {
    window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // Abaikan jika localStorage gagal diakses
  }
}

function normalizeAdminUsers(rawData) {
  const rawUsers = Array.isArray(rawData?.users) ? rawData.users : [];
  const list = rawUsers.length > 0 ? rawUsers : DEFAULT_ADMIN_USERS;

  const cleaned = list.map((u, idx) => ({
    id: u.id || `usr-${idx}-${Date.now()}`,
    name: (u.name || u.username || 'User').trim(),
    username: (u.username || '').trim().toLowerCase(),
    password: String(u.password ?? ''),
    role: u.role === ROLES.FULL_ACCESS ? ROLES.FULL_ACCESS : ROLES.PROJECT_ONLY,
    active: u.active !== false,
  }));

  if (!cleaned.some((u) => u.role === ROLES.FULL_ACCESS && u.active)) {
    return [...DEFAULT_ADMIN_USERS, ...cleaned];
  }
  return cleaned;
}

const GLOBAL_MENUS = [
  { id: 'global-identity', label: 'Identitas & Logo', icon: Building2 },
  { id: 'global-contact', label: 'Kontak & Alamat', icon: MapPin },
  { id: 'global-users', label: 'Manajemen User', icon: UserCog },
];

const PAGE_MENUS = [
  { id: 'page-home', label: 'Beranda', icon: Home },
  { id: 'page-about', label: 'Tentang Kami', icon: Briefcase },
  { id: 'page-projects', label: 'Project', icon: FolderKanban },
  { id: 'page-legal', label: 'Legalitas', icon: ShieldCheck },
  { id: 'page-team', label: 'Tim Kami (Employee)', icon: Users },
];

const ALL_NAV_ITEMS = [...GLOBAL_MENUS, ...PAGE_MENUS];
const VALID_NAV_IDS = new Set(ALL_NAV_ITEMS.map((item) => item.id));
const VALID_SUBVIEWS = new Set(['list', 'form']);

const AUTO_GLOBAL_BG_OVERLAY = 0.55;
const AUTO_GLOBAL_BG_BLUR = 2;

function readAdminRouteFromLocation() {
  try {
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex === -1) return null;
    const params = new URLSearchParams(hash.slice(qIndex + 1));
    const navParam = params.get('nav');
    const viewParam = params.get('view');
    if (!navParam || !VALID_NAV_IDS.has(navParam)) return null;
    const safeView = VALID_SUBVIEWS.has(viewParam) ? viewParam : 'list';
    return { nav: navParam, view: safeView };
  } catch {
    return null;
  }
}

function buildAdminHash({ nav, projectView, employeeView, legalView, userView }) {
  let activeView = 'list';
  if (nav === 'page-projects') activeView = projectView;
  else if (nav === 'page-team') activeView = employeeView;
  else if (nav === 'page-legal') activeView = legalView;
  else if (nav === 'global-users') activeView = userView;

  const params = new URLSearchParams();
  params.set('nav', nav);
  if (activeView === 'form') {
    params.set('view', 'form');
  }
  return `#/admin?${params.toString()}`;
}

function formatProjectPeriod(proj) {
  const start = (proj?.startYear || '').trim();
  const end = (proj?.endYear || '').trim();
  if (start && end) {
    return start === end ? start : `${start} – ${end}`;
  }
  return start || end || proj?.year || '';
}

function getInitials(text = '') {
  const clean = text.replace(/\(.*?\)/g, '').trim();
  const words = clean.split(/[\s,;/&-]+/).filter(Boolean);
  if (words.length === 0) return 'HPK';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function AdminProjectThumb({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#24221F] via-[#34302C] to-[#5C161B] text-[#EAE5DF] ${className}`}
      >
        <Building2 className="w-5 h-5 text-[#FF8A80] mb-1" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#EAE5DF]/80">
          PROYEK
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function processHighResImage(
  file,
  { maxDimension = 1600, quality = 0.85, preserveAlpha = false } = {}
) {
  try {
    return await compressImageFile(file, maxDimension, quality, preserveAlpha);
  } catch {
    return readFileAsDataUrl(file);
  }
}

async function processEmployeePortrait(file) {
  const bgModule = await import('@imgly/background-removal');
  const removeBackground = bgModule.removeBackground || bgModule.default;
  if (typeof removeBackground !== 'function') {
    throw new Error('Fungsi removeBackground tidak tersedia');
  }

  const transparentBlob = await removeBackground(file, {
    output: { format: 'image/png', quality: 0.8 },
  });

  const imgUrl = URL.createObjectURL(transparentBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imgUrl;
    });

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = img.naturalWidth;
    srcCanvas.height = img.naturalHeight;
    const srcCtx = srcCanvas.getContext('2d');
    srcCtx.imageSmoothingEnabled = true;
    srcCtx.imageSmoothingQuality = 'high';
    srcCtx.drawImage(img, 0, 0);

    const { data, width, height } = srcCtx.getImageData(
      0,
      0,
      srcCanvas.width,
      srcCanvas.height
    );

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let hasOpaque = false;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const alpha = data[(y * width + x) * 4 + 3];
        if (alpha > 20) {
          hasOpaque = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (!hasOpaque) {
      minX = 0;
      minY = 0;
      maxX = width - 1;
      maxY = height - 1;
    }

    const padX = Math.round((maxX - minX) * 0.04);
    const padTop = Math.round((maxY - minY) * 0.06);
    const cropX = Math.max(0, minX - padX);
    const cropY = Math.max(0, minY - padTop);
    const cropW = Math.min(width - cropX, maxX - minX + padX * 2);
    const cropH = Math.min(height - cropY, maxY - minY + padTop);

    const maxTargetH = 1000;
    const scale = cropH > maxTargetH ? maxTargetH / cropH : 1;
    const outW = Math.max(1, Math.round(cropW * scale));
    const outH = Math.max(1, Math.round(cropH * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext('2d');
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.filter = 'contrast(1.03) saturate(1.03) brightness(1.01)';
    outCtx.drawImage(srcCanvas, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

    return outCanvas.toDataURL('image/png', 0.8);
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

function normalizeEmployeesFromSite(data) {
  const rawList = Array.isArray(data?.employees) ? data.employees : null;
  if (rawList && rawList.length > 0) {
    return rawList.map((emp, idx) => ({
      id: emp.id || `emp-${idx}-${Date.now()}`,
      name: emp.name || '',
      role: emp.role || 'Unit Organisasi',
      bio: emp.bio || '',
      photo: emp.photo || '',
      isLeader: Boolean(emp.isLeader),
    }));
  }

  const org =
    Array.isArray(data?.about?.orgStructure) && data.about.orgStructure.length > 0
      ? data.about.orgStructure
      : DEFAULT_ABOUT.orgStructure;
  const leadershipKeywords = [
    'komisaris',
    'direktur',
    'direktur utama',
    'wakil direktur',
  ];

  const flattened = [];
  org.forEach((item, gIdx) => {
    const role = item.role || 'Unit Organisasi';
    const rawName = item.name || '';
    const isLeader = leadershipKeywords.some((kw) =>
      role.toLowerCase().includes(kw)
    );
    const parts = rawName
      .split(/,|•|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length <= 1) {
      flattened.push({
        id: `org-${gIdx}-0`,
        name: rawName || role,
        role,
        bio: '',
        photo: item.photo || '',
        isLeader,
      });
    } else {
      parts.forEach((person, pIdx) => {
        flattened.push({
          id: `org-${gIdx}-${pIdx}`,
          name: person,
          role,
          bio: '',
          photo: '',
          isLeader,
        });
      });
    }
  });

  return flattened;
}

function syncOrgStructureFromEmployees(employees) {
  const grouped = [];
  const indexByRole = new Map();

  employees.forEach((emp) => {
    const role = (emp.role || 'Unit Organisasi').trim();
    const name = (emp.name || '').trim();
    if (!name && !role) return;

    const key = role.toLowerCase();
    if (!indexByRole.has(key)) {
      indexByRole.set(key, grouped.length);
      grouped.push({
        role,
        name: name || role,
        photo: emp.photo || '',
      });
    } else {
      const idx = indexByRole.get(key);
      if (name) {
        grouped[idx].name = `${grouped[idx].name}, ${name}`;
      }
      if (!grouped[idx].photo && emp.photo) {
        grouped[idx].photo = emp.photo;
      }
    }
  });

  return grouped;
}

function buildHydratedSiteData(raw) {
  const hasExplicitBadges = Array.isArray(raw?.about?.badges);
  const badges = hasExplicitBadges ? raw.about.badges : DEFAULT_ABOUT.badges;

  return {
    ...raw,
    companyName: raw?.companyName || DEFAULT_COMPANY_NAME,
    shortName: raw?.shortName || DEFAULT_SHORT_NAME,
    tagline: raw?.tagline || DEFAULT_TAGLINE,
    hero: {
      ...DEFAULT_HERO,
      ...(raw?.hero || {}),
      title: raw?.hero?.title || DEFAULT_HERO.title,
      eyebrow: raw?.hero?.eyebrow || DEFAULT_HERO.eyebrow,
      description: raw?.hero?.description || DEFAULT_HERO.description,
    },
    stats:
      Array.isArray(raw?.stats) && raw.stats.length > 0 ? raw.stats : DEFAULT_STATS,
    services:
      Array.isArray(raw?.services) && raw.services.length > 0
        ? raw.services
        : DEFAULT_SERVICES,
    about: {
      ...DEFAULT_ABOUT,
      ...(raw?.about || {}),
      description: raw?.about?.description || DEFAULT_ABOUT.description,
      vision: raw?.about?.vision || DEFAULT_ABOUT.vision,
      mission: raw?.about?.mission || DEFAULT_ABOUT.mission,
      badges,
      orgStructure:
        Array.isArray(raw?.about?.orgStructure) && raw.about.orgStructure.length > 0
          ? raw.about.orgStructure
          : DEFAULT_ABOUT.orgStructure,
    },
    contact: {
      ...DEFAULT_CONTACT,
      ...(raw?.contact || {}),
      phone: raw?.contact?.phone || DEFAULT_CONTACT.phone,
      email: raw?.contact?.email || DEFAULT_CONTACT.email,
      address: raw?.contact?.address || DEFAULT_CONTACT.address,
    },
    users: normalizeAdminUsers(raw),
    employees: normalizeEmployeesFromSite({
      ...raw,
      about: {
        ...(raw?.about || {}),
        orgStructure:
          Array.isArray(raw?.about?.orgStructure) && raw.about.orgStructure.length > 0
            ? raw.about.orgStructure
            : DEFAULT_ABOUT.orgStructure,
      },
    }),
    globalBackground: {
      mode: raw?.globalBackground?.mode || 'architectural',
      image: raw?.globalBackground?.image || '',
      overlayOpacity: AUTO_GLOBAL_BG_OVERLAY,
      blurPx: AUTO_GLOBAL_BG_BLUR,
    },
  };
}

export default function AdminPage() {
  const initialRoute = readAdminRouteFromLocation();

  const [session, setSession] = useState(() => readValidSession());
  const unlocked = Boolean(session);
  const isFullAccess = session?.role === ROLES.FULL_ACCESS;

  const [usernameInput, setUsernameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeNav, setActiveNav] = useState(() => initialRoute?.nav || 'page-projects');

  const [projectView, setProjectView] = useState(() =>
    initialRoute?.nav === 'page-projects' ? initialRoute.view : 'list'
  );
  const [projectLayout, setProjectLayout] = useState('grid');
  const [employeeView, setEmployeeView] = useState(() =>
    initialRoute?.nav === 'page-team' ? initialRoute.view : 'list'
  );
  const [legalView, setLegalView] = useState(() =>
    initialRoute?.nav === 'page-legal' ? initialRoute.view : 'list'
  );
  const [userView, setUserView] = useState(() =>
    initialRoute?.nav === 'global-users' ? initialRoute.view : 'list'
  );

  const isPopstateSyncRef = useRef(false);
  const hasInitializedHistoryRef = useRef(false);

  const [projects, setProjects] = useState(() => getProjects());
  const [logo, setLogo] = useState(() => getCompanyLogo());
  const [siteData, setSiteData] = useState(() => buildHydratedSiteData(getSiteData()));

  const [projectFilter, setProjectFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showPhotoUploadBox, setShowPhotoUploadBox] = useState(false);
  const [openPhotoMenuIdx, setOpenPhotoMenuIdx] = useState(null);

  const [empForm, setEmpForm] = useState(EMPTY_EMPLOYEE);
  const [editingEmpId, setEditingEmpId] = useState(null);

  const [legalForm, setLegalForm] = useState(EMPTY_LEGAL_DOC);
  const [editingLegalId, setEditingLegalId] = useState(null);
  const legalFileInputRef = useRef(null);

  const [newUserForm, setNewUserForm] = useState(EMPTY_NEW_USER);

  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const lastTouchRef = useRef(0);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const applyRouteState = useCallback(
    (nextNav, nextView = 'list') => {
      const targetNav = !isFullAccess ? 'page-projects' : nextNav;
      const targetView = VALID_SUBVIEWS.has(nextView) ? nextView : 'list';

      setActiveNav(targetNav);
      setProjectView(targetNav === 'page-projects' ? targetView : 'list');
      setEmployeeView(targetNav === 'page-team' ? targetView : 'list');
      setLegalView(targetNav === 'page-legal' ? targetView : 'list');
      setUserView(targetNav === 'global-users' ? targetView : 'list');

      if (targetView === 'list') {
        setEditingId(null);
        setEditingEmpId(null);
        setEditingLegalId(null);
        setShowPhotoUploadBox(false);
        setOpenPhotoMenuIdx(null);
      }
    },
    [isFullAccess]
  );

  // Catat riwayat URL saat navigasi/form di dalam Admin berubah
  useEffect(() => {
    if (!unlocked) return;

    const resolvedNav = !isFullAccess ? 'page-projects' : activeNav;
    const nextHash = buildAdminHash({
      nav: resolvedNav,
      projectView,
      employeeView,
      legalView,
      userView,
    });

    if (isPopstateSyncRef.current) {
      isPopstateSyncRef.current = false;
      return;
    }

    try {
      const currentHash = window.location.hash || '#/admin';
      if (!hasInitializedHistoryRef.current) {
        hasInitializedHistoryRef.current = true;
        window.history.replaceState(
          {
            adminNav: resolvedNav,
            projectView,
            employeeView,
            legalView,
            userView,
          },
          '',
          nextHash
        );
      } else if (currentHash !== nextHash) {
        window.history.pushState(
          {
            adminNav: resolvedNav,
            projectView,
            employeeView,
            legalView,
            userView,
          },
          '',
          nextHash
        );
      }
    } catch {
      // Abaikan jika history API dibatasi lingkungan
    }
  }, [
    unlocked,
    isFullAccess,
    activeNav,
    projectView,
    employeeView,
    legalView,
    userView,
  ]);

  // Dengarkan tombol Back / Forward browser (popstate & hashchange)
  useEffect(() => {
    if (!unlocked) return;

    const handleHistoryChange = (event) => {
      const state = event?.state;
      if (state && typeof state.adminNav === 'string') {
        isPopstateSyncRef.current = true;
        const nav = !isFullAccess ? 'page-projects' : state.adminNav;
        setActiveNav(nav);
        setProjectView(nav === 'page-projects' ? state.projectView || 'list' : 'list');
        setEmployeeView(nav === 'page-team' ? state.employeeView || 'list' : 'list');
        setLegalView(nav === 'page-legal' ? state.legalView || 'list' : 'list');
        setUserView(nav === 'global-users' ? state.userView || 'list' : 'list');
        setOpenPhotoMenuIdx(null);
        return;
      }

      const parsed = readAdminRouteFromLocation();
      if (parsed) {
        isPopstateSyncRef.current = true;
        applyRouteState(parsed.nav, parsed.view);
      }
    };

    window.addEventListener('popstate', handleHistoryChange);
    window.addEventListener('hashchange', handleHistoryChange);
    return () => {
      window.removeEventListener('popstate', handleHistoryChange);
      window.removeEventListener('hashchange', handleHistoryChange);
    };
  }, [unlocked, isFullAccess, applyRouteState]);

  const handleLogout = useCallback((reasonMsg = '') => {
    clearStoredSession();
    hasInitializedHistoryRef.current = false;
    setSession(null);
    setPinInput('');
    setProjectView('list');
    setEmployeeView('list');
    setLegalView('list');
    setUserView('list');
    if (reasonMsg) {
      setPinError(reasonMsg);
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastTouchRef.current < 400) return;
      lastTouchRef.current = now;

      const current = readValidSession();
      if (!current) {
        handleLogout(
          'Sesi berakhir karena tidak ada aktivitas (idle timeout). Silakan login kembali.'
        );
        return;
      }

      const refreshed = touchStoredSession(IDLE_TIMEOUT_MS);
      if (refreshed) {
        setSession(refreshed);
      }
    };

    const activityEvents = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ];
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, recordActivity, { passive: true })
    );

    const interval = window.setInterval(() => {
      const current = readValidSession();
      if (!current) {
        handleLogout(
          'Sesi berakhir karena tidak ada aktivitas (idle timeout). Silakan login kembali.'
        );
      }
    }, SESSION_CHECK_INTERVAL_MS);

    return () => {
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, recordActivity)
      );
      window.clearInterval(interval);
    };
  }, [unlocked, handleLogout]);

  useEffect(() => {
    const sync = () => {
      setProjects(getProjects());
      setLogo(getCompanyLogo());
      setSiteData(buildHydratedSiteData(getSiteData()));
    };
    window.addEventListener('pthpk-storage-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pthpk-storage-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const persistSiteData = (nextData, message) => {
    if (!isFullAccess) {
      showToast('Akun Anda hanya memiliki akses kelola Project.', 'error');
      return false;
    }
    const users = normalizeAdminUsers(nextData);
    const employees = normalizeEmployeesFromSite(nextData);
    const merged = {
      ...nextData,
      companyName: (nextData.companyName || '').trim() || DEFAULT_COMPANY_NAME,
      shortName: (nextData.shortName || '').trim() || DEFAULT_SHORT_NAME,
      tagline: (nextData.tagline || '').trim() || DEFAULT_TAGLINE,
      users,
      employees,
      globalBackground: {
        ...(nextData.globalBackground || {}),
        overlayOpacity: AUTO_GLOBAL_BG_OVERLAY,
        blurPx: AUTO_GLOBAL_BG_BLUR,
      },
      about: {
        ...(nextData.about || {}),
        orgStructure: syncOrgStructureFromEmployees(employees),
      },
    };
    const saved = saveSiteData(merged);
    if (!saved) {
      showToast(
        'Penyimpanan browser penuh (kuota localStorage habis). Hapus/ganti foto lama yang besar lalu coba lagi.',
        'error'
      );
      return false;
    }
    setSiteData(merged);
    if (message) showToast(message, 'success');
    return true;
  };

  const handleSelectNav = (navId) => {
    if (!isFullAccess && navId !== 'page-projects') {
      setActiveNav('page-projects');
      setProjectView('list');
      showToast('Role Anda khusus untuk upload & kelola Project.', 'error');
      return;
    }

    setActiveNav(navId);
    if (navId === 'page-projects') {
      setProjectView('list');
    } else if (navId === 'page-team') {
      setEmployeeView('list');
    } else if (navId === 'page-legal') {
      setLegalView('list');
      setEditingLegalId(null);
      setLegalForm(EMPTY_LEGAL_DOC);
    } else if (navId === 'global-users') {
      setUserView('list');
      setNewUserForm(EMPTY_NEW_USER);
    }
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const users = normalizeAdminUsers(siteData);
    const cleanUser = usernameInput.trim().toLowerCase();
    const secret = pinInput.trim();

    let matchedUser = null;

    if (cleanUser) {
      matchedUser = users.find(
        (u) =>
          u.active !== false &&
          u.username.toLowerCase() === cleanUser &&
          u.password === secret
      );
    } else if (secret === String(ADMIN_PIN)) {
      matchedUser =
        users.find((u) => u.role === ROLES.FULL_ACCESS && u.active !== false) ||
        DEFAULT_ADMIN_USERS[0];
    }

    if (!matchedUser) {
      setPinError('Username/PIN tidak sesuai atau akun nonaktif.');
      return;
    }

    const createdSession = createStoredSession(matchedUser, IDLE_TIMEOUT_MS);
    hasInitializedHistoryRef.current = false;
    setSession(createdSession);
    setPinInput('');
    setPinError('');
    setActiveNav('page-projects');
    setProjectView('list');
  };

  const openAddUserForm = () => {
    if (!isFullAccess) return;
    setNewUserForm(EMPTY_NEW_USER);
    setActiveNav('global-users');
    setUserView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToUserList = () => {
    setNewUserForm(EMPTY_NEW_USER);
    setUserView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!isFullAccess) return;

    const cleanName = newUserForm.name.trim();
    const cleanUsername = newUserForm.username.trim().toLowerCase();
    const cleanPassword = newUserForm.password.trim();

    if (!cleanName || !cleanUsername || !cleanPassword) {
      showToast('Nama, username, dan password wajib diisi.', 'error');
      return;
    }

    const currentUsers = normalizeAdminUsers(siteData);
    if (currentUsers.some((u) => u.username.toLowerCase() === cleanUsername)) {
      showToast('Username sudah terdaftar.', 'error');
      return;
    }

    const created = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      username: cleanUsername,
      password: cleanPassword,
      role:
        newUserForm.role === ROLES.FULL_ACCESS
          ? ROLES.FULL_ACCESS
          : ROLES.PROJECT_ONLY,
      active: true,
    };

    const ok = persistSiteData(
      { ...siteData, users: [...currentUsers, created] },
      `User @${cleanUsername} berhasil ditambahkan.`
    );
    if (ok) {
      setNewUserForm(EMPTY_NEW_USER);
      setUserView('list');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChangeUserRole = (userId, nextRole) => {
    if (!isFullAccess) return;
    const currentUsers = normalizeAdminUsers(siteData);
    const updated = currentUsers.map((u) =>
      u.id === userId ? { ...u, role: nextRole } : u
    );
    persistSiteData({ ...siteData, users: updated }, 'Role user diperbarui.');
  };

  const handleToggleUserActive = (userId) => {
    if (!isFullAccess) return;
    if (userId === session?.userId) {
      showToast('Akun yang sedang aktif tidak bisa dinonaktifkan.', 'error');
      return;
    }
    const currentUsers = normalizeAdminUsers(siteData);
    const updated = currentUsers.map((u) =>
      u.id === userId ? { ...u, active: !u.active } : u
    );
    persistSiteData({ ...siteData, users: updated }, 'Status akun diperbarui.');
  };

  const handleDeleteUser = (userId) => {
    if (!isFullAccess) return;
    if (userId === session?.userId) {
      showToast('Akun yang sedang login tidak bisa dihapus.', 'error');
      return;
    }
    const currentUsers = normalizeAdminUsers(siteData);
    const updated = currentUsers.filter((u) => u.id !== userId);
    persistSiteData({ ...siteData, users: updated }, 'User dihapus.');
  };

  const openAddProjectPage = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowPhotoUploadBox(false);
    setOpenPhotoMenuIdx(null);
    setActiveNav('page-projects');
    setProjectView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToProjectList = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowPhotoUploadBox(false);
    setOpenPhotoMenuIdx(null);
    setProjectView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAddEmployeeForm = () => {
    if (!isFullAccess) return;
    setEditingEmpId(null);
    setEmpForm(EMPTY_EMPLOYEE);
    setActiveNav('page-team');
    setEmployeeView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToEmployeeList = () => {
    setEditingEmpId(null);
    setEmpForm(EMPTY_EMPLOYEE);
    setEmployeeView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAddLegalPage = () => {
    if (!isFullAccess) return;
    setEditingLegalId(null);
    setLegalForm(EMPTY_LEGAL_DOC);
    setActiveNav('page-legal');
    setLegalView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToLegalList = () => {
    setEditingLegalId(null);
    setLegalForm(EMPTY_LEGAL_DOC);
    setLegalView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!unlocked) return;

    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (openPhotoMenuIdx !== null) {
        setOpenPhotoMenuIdx(null);
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }

      if (activeNav === 'page-projects' && projectView === 'form') {
        e.preventDefault();
        backToProjectList();
      } else if (activeNav === 'page-team' && employeeView === 'form') {
        e.preventDefault();
        backToEmployeeList();
      } else if (activeNav === 'page-legal' && legalView === 'form') {
        e.preventDefault();
        backToLegalList();
      } else if (activeNav === 'global-users' && userView === 'form') {
        e.preventDefault();
        backToUserList();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    unlocked,
    activeNav,
    projectView,
    employeeView,
    openPhotoMenuIdx,
    legalView,
    userView,
  ]);

  const handleMultipleProjectFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const hdList = await Promise.all(
        files.map((file) =>
          processHighResImage(file, {
            maxDimension: 1600,
            quality: 0.85,
            preserveAlpha: false,
          })
        )
      );
      setForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...hdList],
      }));
      setOpenPhotoMenuIdx(null);
      showToast(`${hdList.length} foto ditambahkan ke project.`);
    } catch {
      showToast('Gagal memproses salah satu file gambar.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, idx) => idx !== indexToRemove),
    }));
    setOpenPhotoMenuIdx(null);
  };

  const handleSetCoverImage = (indexToPromote) => {
    setForm((prev) => {
      const list = [...(prev.images || [])];
      if (indexToPromote <= 0 || indexToPromote >= list.length) return prev;
      const [picked] = list.splice(indexToPromote, 1);
      list.unshift(picked);
      return { ...prev, images: list };
    });
    setOpenPhotoMenuIdx(null);
    showToast('Foto dijadikan sampul utama.');
  };

  const handleLogoUpload = async (e) => {
    if (!isFullAccess) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await processHighResImage(file, {
        maxDimension: 800,
        quality: 0.9,
        preserveAlpha: true,
      });
      const saved = saveCompanyLogo(dataUrl);
      if (!saved) {
        showToast('Penyimpanan browser penuh, logo gagal disimpan.', 'error');
        return;
      }
      setLogo(dataUrl);
      showToast('Logo perusahaan berhasil diperbarui.');
    } catch {
      showToast('Gagal mengunggah logo.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleHeroImageUpload = async (e) => {
    if (!isFullAccess) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await processHighResImage(file, {
        maxDimension: 1600,
        quality: 0.85,
        preserveAlpha: false,
      });
      setSiteData((prev) => ({
        ...prev,
        hero: { ...prev.hero, image: dataUrl },
      }));
      showToast('Foto latar halaman depan diperbarui (klik Simpan Pengaturan).');
    } catch {
      showToast('Gagal memproses foto latar.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleGlobalBgImageUpload = async (e) => {
    if (!isFullAccess) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await processHighResImage(file, {
        maxDimension: 1600,
        quality: 0.85,
        preserveAlpha: false,
      });
      setSiteData((prev) => ({
        ...prev,
        globalBackground: {
          ...(prev.globalBackground || {}),
          mode: 'custom-image',
          image: dataUrl,
          overlayOpacity: AUTO_GLOBAL_BG_OVERLAY,
          blurPx: AUTO_GLOBAL_BG_BLUR,
        },
      }));
      showToast('Foto global background diunggah (klik Simpan Pengaturan).');
    } catch {
      showToast('Gagal memproses gambar global background.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const commitLegalDoc = (draft, imageOverride) => {
    if (!isFullAccess) return;
    const cleanTitle = (draft.title || '').trim();
    const cleanSub = (draft.sub || '').trim();
    const cleanDocNumber = (draft.docNumber || '').trim();
    const cleanImage = imageOverride !== undefined ? imageOverride : draft.image || '';

    if (!cleanTitle) {
      showToast('Nama berkas / sertifikasi legalitas wajib diisi.', 'error');
      return;
    }

    const currentBadges = Array.isArray(siteData.about?.badges)
      ? siteData.about.badges
      : [];

    const nextDoc = {
      id: editingLegalId || `leg-${Date.now()}`,
      title: cleanTitle,
      sub: cleanSub,
      docNumber: cleanDocNumber,
      image: cleanImage,
    };

    const nextBadges = editingLegalId
      ? currentBadges.map((b, idx) =>
          (b.id || `leg-${idx}`) === editingLegalId ? { ...b, ...nextDoc } : b
        )
      : [...currentBadges, nextDoc];

    const ok = persistSiteData(
      {
        ...siteData,
        about: {
          ...(siteData.about || {}),
          badges: nextBadges,
        },
      },
      editingLegalId
        ? 'Berkas legalitas diperbarui dan disimpan.'
        : 'Berkas legalitas ditambahkan dan disimpan.'
    );

    if (ok) {
      setLegalForm(EMPTY_LEGAL_DOC);
      setEditingLegalId(null);
      setLegalView('list');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLegalDocImageUpload = async (e) => {
    if (!isFullAccess) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await processHighResImage(file, {
        maxDimension: 1600,
        quality: 0.86,
        preserveAlpha: false,
      });
      setLegalForm((prev) => ({ ...prev, image: dataUrl }));
      if (!editingLegalId && (legalForm.title || '').trim()) {
        commitLegalDoc({ ...legalForm, image: dataUrl }, dataUrl);
      } else {
        showToast('Foto berkas legalitas berhasil diunggah.');
      }
    } catch {
      showToast('Gagal memproses foto berkas legalitas.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleLegalPrimaryButton = () => {
    if (!isFullAccess) return;
    if (!(legalForm.title || '').trim()) {
      showToast('Nama berkas / sertifikasi legalitas wajib diisi.', 'error');
      return;
    }
    if (!editingLegalId && !legalForm.image) {
      legalFileInputRef.current?.click();
      return;
    }
    commitLegalDoc(legalForm);
  };

  const handleEditLegalDoc = (badge, idx) => {
    if (!isFullAccess) return;
    setEditingLegalId(badge.id || `leg-${idx}`);
    setLegalForm({
      ...EMPTY_LEGAL_DOC,
      ...badge,
      id: badge.id || `leg-${idx}`,
    });
    setActiveNav('page-legal');
    setLegalView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEmployeePhotoUpload = async (e) => {
    if (!isFullAccess) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const processedJpeg = await processEmployeePortrait(file);
      setEmpForm((prev) => ({ ...prev, photo: processedJpeg }));
      showToast('Background foto diproses dan dioptimalkan.');
    } catch {
      try {
        const fallbackUrl = await processHighResImage(file, {
          maxDimension: 1200,
          quality: 0.82,
          preserveAlpha: false,
        });
        setEmpForm((prev) => ({ ...prev, photo: fallbackUrl }));
        showToast('Foto profil dimuat.');
      } catch {
        showToast('Gagal memproses foto profil.', 'error');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleEmployeeSubmit = (e) => {
    e.preventDefault();
    if (!isFullAccess) return;
    const cleanName = empForm.name.trim();
    const cleanRole = empForm.role.trim() || 'Unit Organisasi';
    if (!cleanName) {
      showToast('Nama anggota/unit tim wajib diisi.', 'error');
      return;
    }

    const currentList = normalizeEmployeesFromSite(siteData);
    const nextEntry = {
      ...empForm,
      id: editingEmpId || `emp-${Date.now()}`,
      name: cleanName,
      role: cleanRole,
      bio: (empForm.bio || '').trim(),
      photo: empForm.photo || '',
      isLeader: Boolean(empForm.isLeader),
    };

    const nextEmployees = editingEmpId
      ? currentList.map((item) => (item.id === editingEmpId ? nextEntry : item))
      : [...currentList, nextEntry];

    const ok = persistSiteData(
      { ...siteData, employees: nextEmployees },
      editingEmpId
        ? 'Data anggota tim diperbarui.'
        : 'Anggota tim baru ditambahkan ke Tim Kami.'
    );
    if (!ok) return;

    setEmpForm(EMPTY_EMPLOYEE);
    setEditingEmpId(null);
    setEmployeeView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditEmployee = (emp) => {
    if (!isFullAccess) return;
    setEditingEmpId(emp.id);
    setEmpForm({
      ...EMPTY_EMPLOYEE,
      ...emp,
    });
    setActiveNav('page-team');
    setEmployeeView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteEmployee = (id) => {
    if (!isFullAccess) return;
    const currentList = normalizeEmployeesFromSite(siteData);
    const nextEmployees = currentList.filter((item) => item.id !== id);
    const ok = persistSiteData(
      { ...siteData, employees: nextEmployees },
      'Anggota tim dihapus.'
    );
    if (!ok) return;
    if (editingEmpId === id) {
      setEditingEmpId(null);
      setEmpForm(EMPTY_EMPLOYEE);
      setEmployeeView('list');
    }
  };

  const handleMoveEmployee = (index, direction) => {
    if (!isFullAccess) return;
    const currentList = [...normalizeEmployeesFromSite(siteData)];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= currentList.length) return;
    const [moved] = currentList.splice(index, 1);
    currentList.splice(targetIdx, 0, moved);
    persistSiteData(
      { ...siteData, employees: currentList },
      'Urutan tim diperbarui.'
    );
  };

  const handleProjectSubmit = (e) => {
    e.preventDefault();
    const cleanImages = (form.images || []).filter(Boolean);
    if (cleanImages.length === 0) {
      setShowPhotoUploadBox(true);
      showToast('Klik Upload Foto Project dan unggah minimal 1 foto.', 'error');
      return;
    }

    const startYr = (form.startYear || form.year || '').trim();
    const endYr = (form.endYear || form.startYear || form.year || '').trim();
    const displayYear = endYr || startYr || String(new Date().getFullYear());

    const normalized = normalizeProject({
      ...form,
      id: editingId || `proj-${Date.now()}`,
      startYear: startYr || displayYear,
      endYear: endYr || startYr || displayYear,
      year: displayYear,
      images: cleanImages,
      image: cleanImages[0],
    });

    const nextList = editingId
      ? projects.map((p) => (p.id === editingId ? normalized : p))
      : [normalized, ...projects];

    const ok = saveProjects(nextList);
    if (!ok) {
      showToast(
        'Penyimpanan browser penuh (kuota localStorage habis). Kurangi/ganti foto lalu coba lagi.',
        'error'
      );
      return;
    }

    setProjects(nextList);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowPhotoUploadBox(false);
    setOpenPhotoMenuIdx(null);
    setProjectView('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(editingId ? 'Data project berhasil diperbarui.' : 'Project baru berhasil disimpan.');
  };

  const handleEditProject = (proj) => {
    const norm = normalizeProject(proj);
    setEditingId(norm.id);
    setForm({
      ...EMPTY_FORM,
      ...norm,
      startYear: norm.startYear || norm.year || '',
      endYear: norm.endYear || norm.year || '',
      images: norm.images,
    });
    setShowPhotoUploadBox((norm.images || []).length > 0);
    setOpenPhotoMenuIdx(null);
    setActiveNav('page-projects');
    setProjectView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = (id) => {
    const nextList = projects.filter((p) => p.id !== id);
    setProjects(nextList);
    saveProjects(nextList);
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    showToast('Project dihapus.');
  };

  const handleToggleHidden = (id) => {
    const nextList = projects.map((p) =>
      p.id === id ? { ...p, hidden: !p.hidden } : p
    );
    setProjects(nextList);
    saveProjects(nextList);
    showToast('Status tampil project diperbarui.');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const ok = persistSiteData(
      siteData,
      'Pengaturan halaman & website berhasil disimpan.'
    );
    if (ok) {
      setProjectView('list');
      setEmployeeView('list');
      setLegalView('list');
      setUserView('list');
      setEditingId(null);
      setEditingEmpId(null);
      setEditingLegalId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateStat = (idx, field, value) => {
    setSiteData((prev) => ({
      ...prev,
      stats: prev.stats.map((item, i) =>
        i === idx
          ? { ...item, [field]: field === 'target' ? Number(value) || 0 : value }
          : item
      ),
    }));
  };

  const updateService = (idx, field, value) => {
    setSiteData((prev) => ({
      ...prev,
      services: prev.services.map((srv, i) =>
        i === idx ? { ...srv, [field]: value } : srv
      ),
    }));
  };

  const addService = () => {
    setSiteData((prev) => ({
      ...prev,
      services: [
        ...(prev.services || []),
        {
          id: `srv-${Date.now()}`,
          title: '',
          desc: '',
          note: '',
        },
      ],
    }));
  };

  const removeService = (idx) => {
    setSiteData((prev) => ({
      ...prev,
      services: (prev.services || []).filter((_, i) => i !== idx),
    }));
  };

  const updateBadge = (idx, field, value) => {
    setSiteData((prev) => ({
      ...prev,
      about: {
        ...(prev.about || {}),
        badges: (prev.about?.badges || []).map((b, i) =>
          i === idx ? { ...b, [field]: value } : b
        ),
      },
    }));
  };

  const removeBadge = (idx) => {
    const target = (siteData.about?.badges || [])[idx];
    if (target && (target.id || `leg-${idx}`) === editingLegalId) {
      setEditingLegalId(null);
      setLegalForm(EMPTY_LEGAL_DOC);
      setLegalView('list');
    }
    setSiteData((prev) => ({
      ...prev,
      about: {
        ...(prev.about || {}),
        badges: (prev.about?.badges || []).filter((_, i) => i !== idx),
      },
    }));
  };

  const displayCompanyName = siteData.companyName || DEFAULT_COMPANY_NAME;
  const companyInitials = getInitials(siteData.shortName || displayCompanyName);

  if (!unlocked) {
    return (
      <div className="w-full min-h-screen bg-[#EAE5DF] text-[#1E1D1B] font-sans not-italic antialiased flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-sm bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[22px] p-6 shadow-lg">
          <div className="h-10 w-10 rounded-xl bg-[#A61C24] text-white flex items-center justify-center mb-4">
            <Lock className="w-4 h-4" />
          </div>
          <h1 className="font-serif-editorial text-xl sm:text-2xl font-semibold not-italic tracking-tight text-[#1E1D1B]">
            Admin Dashboard
          </h1>
          <p className="text-xs text-[#5A544C] mt-1">{displayCompanyName}</p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1.5">
                Username (Opsional jika pakai PIN)
              </label>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Contoh: admin"
                className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2.5 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1.5">
                PIN / Password
              </label>
              <input
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN atau Password"
                className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2.5 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
              />
            </div>

            {pinError && (
              <p className="text-[11px] text-[#A61C24] font-semibold not-italic">{pinError}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#A61C24] text-white py-2.5 text-xs font-semibold not-italic tracking-wide hover:bg-[#1E1D1B] transition-colors"
            >
              Masuk
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredList = projects.filter((p) => {
    const q = projectFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.area || '').toLowerCase().includes(q)
    );
  });

  const employeesList = normalizeEmployeesFromSite(siteData);
  const filteredEmployees = employeesList.filter((emp) => {
    const q = employeeFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      (emp.name || '').toLowerCase().includes(q) ||
      (emp.role || '').toLowerCase().includes(q) ||
      (emp.bio || '').toLowerCase().includes(q)
    );
  });

  const usersList = normalizeAdminUsers(siteData);
  const effectiveActiveNav = !isFullAccess ? 'page-projects' : activeNav;

  const bgConfig = siteData.globalBackground || {
    mode: 'architectural',
    image: '',
    overlayOpacity: AUTO_GLOBAL_BG_OVERLAY,
    blurPx: AUTO_GLOBAL_BG_BLUR,
  };

  const activeNavMeta = ALL_NAV_ITEMS.find((item) => item.id === effectiveActiveNav);
  const isGlobalNav = effectiveActiveNav.startsWith('global-');
  const isContentFormNav =
    effectiveActiveNav === 'page-home' ||
    effectiveActiveNav === 'page-about' ||
    (effectiveActiveNav === 'page-legal' && legalView === 'list');

  return (
    <div className="w-full min-h-screen bg-[#EAE5DF] text-[#1E1D1B] font-sans text-[13px] font-normal not-italic antialiased p-2.5 sm:p-4">
      <div className="w-full space-y-3.5">
        {toast && (
          <div className="fixed top-4 inset-x-3 sm:inset-x-auto sm:right-6 z-50 flex justify-center sm:justify-end pointer-events-none">
            <div
              role="status"
              aria-live="polite"
              className={`pointer-events-auto w-full max-w-md sm:max-w-lg px-5 py-3.5 rounded-2xl border-2 shadow-2xl flex items-center justify-between gap-3 text-sm font-semibold not-italic ${
                toast.type === 'error'
                  ? 'bg-[#7F1D1D] text-white border-red-300/40'
                  : 'bg-[#1E1D1B] text-white border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {toast.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-red-200 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
                )}
                <span className="leading-snug">{toast.msg}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* TOP HEADER FULL WIDTH */}
        <div className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] px-4 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {logo ? (
              <img
                src={logo}
                alt={displayCompanyName}
                className="h-10 w-auto max-w-[110px] object-contain bg-white p-1.5 rounded-xl border border-[#1E1D1B]/15"
              />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-[#A61C24] text-white flex items-center justify-center font-serif-editorial text-sm font-semibold not-italic">
                {companyInitials}
              </div>
            )}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                PANEL KONTROL PERUSAHAAN • {session?.name || 'Admin'} (
                {isFullAccess ? 'Akses Penuh' : 'Khusus Project'})
              </p>
              <h1 className="font-serif-editorial text-xl sm:text-2xl font-semibold not-italic tracking-tight text-[#1E1D1B] leading-tight">
                {displayCompanyName}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleLogout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic hover:bg-[#A61C24] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>

        {/* FULL SCREEN SPLIT LAYOUT */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          <aside className="lg:col-span-2 xl:col-span-2 bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-3 space-y-4">
            {isFullAccess && (
              <div className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                  PENGATURAN GLOBAL
                </div>
                {GLOBAL_MENUS.map((item) => {
                  const Icon = item.icon;
                  const active = effectiveActiveNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold not-italic text-left transition-colors ${
                        active
                          ? 'bg-[#A61C24] text-white'
                          : 'text-[#1E1D1B] hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'global-users' && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-medium not-italic ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-[#EAE5DF] text-[#1E1D1B]'
                          }`}
                        >
                          {usersList.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className={`${
                isFullAccess ? 'pt-3 border-t border-[#1E1D1B]/12' : ''
              } space-y-1`}
            >
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                {isFullAccess ? 'PENGATURAN PER PAGE' : 'KELOLA PROJECT'}
              </div>
              {PAGE_MENUS.filter(
                (item) => isFullAccess || item.id === 'page-projects'
              ).map((item) => {
                const Icon = item.icon;
                const active = effectiveActiveNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold not-italic text-left transition-colors ${
                      active
                        ? 'bg-[#A61C24] text-white'
                        : 'text-[#1E1D1B] hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'page-projects' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-medium not-italic ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#EAE5DF] text-[#1E1D1B]'
                        }`}
                      >
                        {projects.length}
                      </span>
                    )}
                    {isFullAccess && item.id === 'page-legal' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-medium not-italic ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#EAE5DF] text-[#1E1D1B]'
                        }`}
                      >
                        {(siteData.about?.badges || []).length}
                      </span>
                    )}
                    {isFullAccess && item.id === 'page-team' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-medium not-italic ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#EAE5DF] text-[#1E1D1B]'
                        }`}
                      >
                        {employeesList.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          <main className="lg:col-span-10 xl:col-span-10 space-y-3.5 min-w-0">
            {/* GLOBAL: MANAJEMEN USER (LIST) */}
            {isFullAccess &&
              effectiveActiveNav === 'global-users' &&
              userView === 'list' && (
                <div className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                        GLOBAL • MANAJEMEN USER &amp; HAK AKSES
                      </span>
                      <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                        Kelola Akun &amp; Batas Akses User
                      </h2>
                      <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                        Tentukan akun yang bisa mengubah keseluruhan website (
                        <strong>Akses Penuh</strong>) atau hanya upload &amp; kelola
                        project (<strong>Khusus Upload Project</strong>).
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={openAddUserForm}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Tambah User</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                    {usersList.map((u) => (
                      <div
                        key={u.id}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold not-italic text-[#1E1D1B]">
                              {u.name}
                            </span>
                            <span className="font-mono text-xs text-[#5A544C]">
                              @{u.username}
                            </span>
                            {!u.active && (
                              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                                Nonaktif
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#4A453E] mt-0.5">
                            {ROLE_LABELS[u.role] || u.role}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeUserRole(u.id, e.target.value)}
                            className="rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/20 px-2.5 py-1.5 text-xs font-semibold not-italic text-[#1E1D1B]"
                          >
                            <option value={ROLES.PROJECT_ONLY}>
                              Khusus Upload Project
                            </option>
                            <option value={ROLES.FULL_ACCESS}>Akses Penuh</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleToggleUserActive(u.id)}
                            className="px-3 py-1.5 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24]"
                          >
                            {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            title="Hapus User"
                            className="h-8 w-8 rounded-full bg-[#A61C24]/10 text-[#A61C24] flex items-center justify-center hover:bg-[#A61C24] hover:text-white transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* GLOBAL: MANAJEMEN USER (FORM TAMBAH USER) */}
            {isFullAccess &&
              effectiveActiveNav === 'global-users' &&
              userView === 'form' && (
                <div className="w-full">
                  <form
                    onSubmit={handleCreateUser}
                    className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1E1D1B]/12">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                          GLOBAL • MANAJEMEN USER • TAMBAH USER
                        </span>
                        <h2 className="font-serif-editorial text-lg font-semibold not-italic text-[#1E1D1B] leading-tight">
                          Tambah Akun User Baru
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={backToUserList}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali ke Daftar</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          required
                          value={newUserForm.name}
                          onChange={(e) =>
                            setNewUserForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Nama lengkap user"
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Username (Login)
                        </label>
                        <input
                          type="text"
                          required
                          value={newUserForm.username}
                          onChange={(e) =>
                            setNewUserForm((prev) => ({
                              ...prev,
                              username: e.target.value,
                            }))
                          }
                          placeholder="username"
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Password
                        </label>
                        <input
                          type="password"
                          required
                          value={newUserForm.password}
                          onChange={(e) =>
                            setNewUserForm((prev) => ({
                              ...prev,
                              password: e.target.value,
                            }))
                          }
                          placeholder="Password login"
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Hak Akses
                        </label>
                        <select
                          value={newUserForm.role}
                          onChange={(e) =>
                            setNewUserForm((prev) => ({
                              ...prev,
                              role: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        >
                          <option value={ROLES.PROJECT_ONLY}>
                            Khusus Upload Project
                          </option>
                          <option value={ROLES.FULL_ACCESS}>
                            Akses Penuh (Keseluruhan)
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={backToUserList}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:bg-[#EAE5DF]/60"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Simpan User</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

            {/* GLOBAL: IDENTITAS & LOGO */}
            {isFullAccess && effectiveActiveNav === 'global-identity' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                      GLOBAL • IDENTITAS &amp; LOGO
                    </span>
                    <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                      {activeNavMeta?.label}
                    </h2>
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Berlaku di seluruh halaman website (header, footer, dan latar global).
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                  <div className="p-4 space-y-1.5">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Nama Resmi Perusahaan
                    </label>
                    <input
                      type="text"
                      value={siteData.companyName}
                      onChange={(e) =>
                        setSiteData((prev) => ({ ...prev, companyName: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="p-4 space-y-1.5">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Nama Singkat
                    </label>
                    <input
                      type="text"
                      value={siteData.shortName}
                      onChange={(e) =>
                        setSiteData((prev) => ({ ...prev, shortName: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="p-4 space-y-1.5">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={siteData.tagline || ''}
                      onChange={(e) =>
                        setSiteData((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/15 p-1.5 overflow-hidden flex items-center justify-center shrink-0">
                        {logo ? (
                          <img
                            src={logo}
                            alt="Logo Perusahaan"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#A61C24] text-white flex items-center justify-center text-xs font-semibold not-italic">
                            {companyInitials}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold not-italic text-[#1E1D1B]">
                          Logo Perusahaan
                        </div>
                        <p className="text-[13px] font-normal not-italic text-[#5A544C]">
                          {logo
                            ? 'Unggah file PNG transparan atau SVG agar tampil tajam di header & footer.'
                            : 'Belum ada logo kustom — website otomatis memakai emblem heksagon merah marun & arang.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 self-start sm:self-auto sm:w-44 shrink-0">
                      <label
                        title="Unggah Logo"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic cursor-pointer hover:bg-[#A61C24] transition-colors"
                      >
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {logo && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogo('');
                            saveCompanyLogo('');
                            showToast('Logo dihapus.');
                          }}
                          className="px-3 py-2 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:text-[#A61C24]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/15 overflow-hidden flex items-center justify-center shrink-0">
                        {bgConfig.image ? (
                          <img
                            src={bgConfig.image}
                            alt="Preview Gambar Global Background"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] not-italic text-[#5A544C] text-center px-1">
                            Default Grid
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold not-italic text-[#1E1D1B]">
                          Gambar Global Background
                        </div>
                        <p className="text-[13px] font-normal not-italic text-[#5A544C]">
                          {bgConfig.image
                            ? 'Foto akan diterapkan sebagai latar global seluruh halaman website.'
                            : 'Kosong — website memakai latar grid arsitektural hangat (#EAE5DF) & aksen marun.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 self-start sm:self-auto sm:w-44 shrink-0">
                      <label
                        title={uploading ? 'Memproses...' : 'Upload Gambar'}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic cursor-pointer hover:bg-[#A61C24] transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>Gambar</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleGlobalBgImageUpload}
                          className="hidden"
                        />
                      </label>
                      {bgConfig.image && (
                        <button
                          type="button"
                          onClick={() =>
                            setSiteData((prev) => ({
                              ...prev,
                              globalBackground: {
                                ...(prev.globalBackground || {}),
                                image: '',
                                mode:
                                  prev.globalBackground?.mode === 'custom-image'
                                    ? 'architectural'
                                    : prev.globalBackground?.mode || 'architectural',
                                overlayOpacity: AUTO_GLOBAL_BG_OVERLAY,
                                blurPx: AUTO_GLOBAL_BG_BLUR,
                              },
                            }))
                          }
                          className="px-3 py-2 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:text-[#A61C24]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* GLOBAL: KONTAK & ALAMAT */}
            {isFullAccess && effectiveActiveNav === 'global-contact' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                      GLOBAL • KONTAK &amp; ALAMAT
                    </span>
                    <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                      {activeNavMeta?.label}
                    </h2>
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Ubah informasi sesuai kebutuhan lalu klik Simpan Pengaturan.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Telepon / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={siteData.contact.phone}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, phone: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Email Resmi
                    </label>
                    <input
                      type="text"
                      value={siteData.contact.email}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, email: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Alamat Office &amp; Workshop
                    </label>
                    <textarea
                      rows={2}
                      value={siteData.contact.address}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, address: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* PER PAGE: BERANDA */}
            {isFullAccess && effectiveActiveNav === 'page-home' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                      PER PAGE • BERANDA
                    </span>
                    <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                      Pengaturan Halaman Beranda
                    </h2>
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Atur tulisan hero, foto latar beranda, dan angka ringkasan.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/15 overflow-hidden flex items-center justify-center shrink-0">
                      {siteData.hero?.image ? (
                        <img
                          src={siteData.hero.image}
                          alt="Foto Latar Halaman Depan"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] not-italic text-[#5A544C] text-center px-1">
                          Default Hero
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold not-italic text-[#1E1D1B]">
                        Foto Latar Halaman Depan
                      </div>
                      <p className="text-[13px] font-normal not-italic text-[#5A544C]">
                        {siteData.hero?.image
                          ? 'Unggah file foto proyek atau kegiatan lapangan untuk beranda.'
                          : 'Kosong — beranda memakai latar industri gelap/marun dengan emblem perusahaan.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 self-start sm:self-auto sm:w-44 shrink-0">
                    <label
                      title={uploading ? 'Memproses...' : 'Upload Gambar'}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic cursor-pointer hover:bg-[#A61C24] transition-colors"
                    >
                      <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroImageUpload}
                        className="hidden"
                      />
                    </label>
                    {siteData.hero?.image && (
                      <button
                        type="button"
                        onClick={() =>
                          setSiteData((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, image: '' },
                          }))
                        }
                        className="px-3 py-2 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:text-[#A61C24]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                      Judul Utama (Hero)
                    </label>
                    <input
                      type="text"
                      value={siteData.hero.title}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                      Label Eyebrow
                    </label>
                    <input
                      type="text"
                      value={siteData.hero.eyebrow}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, eyebrow: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                    Deskripsi Halaman Depan
                  </label>
                  <textarea
                    rows={3}
                    value={siteData.hero.description}
                    onChange={(e) =>
                      setSiteData((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, description: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-2">
                    Angka Ringkasan di Beranda
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(siteData.stats || []).map((st, idx) => (
                      <div
                        key={st.id || idx}
                        className="rounded-2xl bg-white border border-[#1E1D1B]/15 p-3 space-y-2"
                      >
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => updateStat(idx, 'label', e.target.value)}
                          placeholder="Label angka"
                          className="w-full rounded-lg bg-[#F7F4EF] border border-[#1E1D1B]/15 px-2.5 py-1.5 text-xs font-semibold not-italic text-[#1E1D1B]"
                        />
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={st.target}
                            onChange={(e) => updateStat(idx, 'target', e.target.value)}
                            className="w-full rounded-lg bg-[#F7F4EF] border border-[#1E1D1B]/15 px-2.5 py-1.5 font-mono text-[11px] font-medium not-italic text-[#1E1D1B]"
                          />
                          <input
                            type="text"
                            value={st.suffix || '+'}
                            onChange={(e) => updateStat(idx, 'suffix', e.target.value)}
                            className="w-14 rounded-lg bg-[#F7F4EF] border border-[#1E1D1B]/15 px-2 py-1.5 font-mono text-[11px] font-medium not-italic text-center text-[#1E1D1B]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}

            {/* PER PAGE: TENTANG KAMI */}
            {isFullAccess && effectiveActiveNav === 'page-about' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                      PER PAGE • TENTANG KAMI
                    </span>
                    <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                      Profil, Visi, Misi &amp; Layanan
                    </h2>
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Atur narasi Tentang Kami, Visi, Misi, dan daftar layanan teknik.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Deskripsi Tentang Kami
                    </label>
                    <textarea
                      rows={3}
                      value={siteData.about?.description || ''}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          about: { ...(prev.about || {}), description: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Visi
                    </label>
                    <textarea
                      rows={2}
                      value={siteData.about?.vision || ''}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          about: { ...(prev.about || {}), vision: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Misi
                    </label>
                    <textarea
                      rows={2}
                      value={siteData.about?.mission || ''}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          about: { ...(prev.about || {}), mission: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E]">
                      Daftar Layanan Teknik
                    </label>
                    <button
                      type="button"
                      onClick={addService}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic hover:bg-[#A61C24] transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Tambah Layanan</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                    {(siteData.services || []).map((srv, idx) => (
                      <div key={srv.id || idx} className="p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                            LAYANAN #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeService(idx)}
                            className="p-1 rounded-lg text-[#5A544C] hover:text-[#A61C24]"
                            title="Hapus Layanan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => updateService(idx, 'title', e.target.value)}
                          placeholder="Judul Layanan"
                          className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-xs font-semibold not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                        <textarea
                          rows={2}
                          value={srv.desc}
                          onChange={(e) => updateService(idx, 'desc', e.target.value)}
                          placeholder="Deskripsi Layanan"
                          className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#4A453E] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}

            {/* PER PAGE: PROJECT (LIST) */}
            {effectiveActiveNav === 'page-projects' && projectView === 'list' && (
              <div className="w-full space-y-3.5">
                <div className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex-1 bg-white border border-[#1E1D1B]/15 rounded-xl px-3.5 py-2 flex items-center gap-2.5">
                    <Search className="w-4 h-4 text-[#A61C24] shrink-0" />
                    <input
                      type="text"
                      value={projectFilter}
                      onChange={(e) => setProjectFilter(e.target.value)}
                      placeholder="Cari project berdasarkan nama, klien, lokasi, bidang, atau lingkup..."
                      className="w-full bg-transparent text-[13px] font-normal not-italic text-[#1E1D1B] placeholder:text-[#6B6257] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <div className="inline-flex items-center bg-white border border-[#1E1D1B]/15 rounded-full p-1">
                      <button
                        type="button"
                        onClick={() => setProjectLayout('grid')}
                        title="Tampilan Grid"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold not-italic transition-colors ${
                          projectLayout === 'grid'
                            ? 'bg-[#1E1D1B] text-white'
                            : 'text-[#4A453E] hover:text-[#1E1D1B]'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectLayout('list')}
                        title="Tampilan List"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold not-italic transition-colors ${
                          projectLayout === 'list'
                            ? 'bg-[#1E1D1B] text-white'
                            : 'text-[#4A453E] hover:text-[#1E1D1B]'
                        }`}
                      >
                        <List className="w-3.5 h-3.5" />
                        <span>List</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={openAddProjectPage}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Project</span>
                    </button>
                  </div>
                </div>

                {filteredList.length === 0 ? (
                  <div className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-10 text-center space-y-3">
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Belum ada project yang sesuai dengan pencarian.
                    </p>
                    <button
                      type="button"
                      onClick={openAddProjectPage}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Project Baru</span>
                    </button>
                  </div>
                ) : projectLayout === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {filteredList.map((proj) => {
                      const norm = normalizeProject(proj);
                      const periodText = formatProjectPeriod(norm);
                      return (
                        <div
                          key={norm.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleEditProject(norm)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleEditProject(norm);
                            }
                          }}
                          className="cursor-pointer bg-[#F7F4EF] border border-[#1E1D1B]/15 hover:border-[#A61C24] rounded-[20px] overflow-hidden flex flex-col justify-between group transition-colors"
                        >
                          <div>
                            <div className="relative aspect-video w-full bg-[#EAE5DF] overflow-hidden border-b border-[#1E1D1B]/10">
                              <AdminProjectThumb
                                src={norm.image}
                                alt={norm.title}
                                className="group-hover:scale-[1.03] transition-transform duration-300"
                              />
                              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.06em] not-italic backdrop-blur-sm ${
                                    norm.hidden
                                      ? 'bg-[#1E1D1B]/80 text-white'
                                      : 'bg-emerald-950/80 text-emerald-200'
                                  }`}
                                >
                                  {norm.hidden ? 'Disembunyikan' : 'Tampil di Web'}
                                </span>

                                {norm.images.length > 1 && (
                                  <span className="bg-[#1E1D1B]/80 backdrop-blur-sm text-white font-mono text-[11px] font-medium not-italic px-2 py-0.5 rounded-full">
                                    {norm.images.length} foto
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="p-4 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] not-italic text-[#A61C24]">
                                <span className="truncate">{norm.category}</span>
                                {periodText && (
                                  <>
                                    <span className="text-[#6B6257]">•</span>
                                    <span className="font-mono text-[11px] font-medium normal-case tracking-normal not-italic text-[#4A453E]">
                                      {periodText}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h3 className="text-sm font-semibold not-italic text-[#1E1D1B] group-hover:text-[#A61C24] leading-snug line-clamp-2 transition-colors">
                                {norm.title}
                              </h3>

                              <p className="text-[13px] font-normal not-italic text-[#4A453E] line-clamp-1">
                                Klien:{' '}
                                <strong className="font-semibold text-[#1E1D1B]">
                                  {norm.client}
                                </strong>
                              </p>

                              <p className="text-xs font-normal not-italic text-[#5A544C] line-clamp-1">
                                {norm.location}
                                {norm.area ? ` • ${norm.area}` : ''}
                              </p>
                            </div>
                          </div>

                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="px-4 py-3 border-t border-[#1E1D1B]/10 bg-white/40 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleHidden(norm.id)}
                              title={norm.hidden ? 'Tampilkan di Website' : 'Sembunyikan'}
                              className="h-8 w-8 rounded-full bg-white border border-[#1E1D1B]/15 text-[#1E1D1B] flex items-center justify-center hover:bg-[#1E1D1B] hover:text-white transition-colors"
                            >
                              {norm.hidden ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditProject(norm)}
                                className="px-3.5 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(norm.id)}
                                title="Hapus Project"
                                className="h-8 w-8 rounded-full bg-[#A61C24]/10 text-[#A61C24] flex items-center justify-center hover:bg-[#A61C24] hover:text-white transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredList.map((proj) => {
                      const norm = normalizeProject(proj);
                      const periodText = formatProjectPeriod(norm);
                      return (
                        <div
                          key={norm.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleEditProject(norm)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleEditProject(norm);
                            }
                          }}
                          className="cursor-pointer bg-[#F7F4EF] border border-[#1E1D1B]/15 hover:border-[#A61C24] rounded-[18px] p-3 flex flex-col sm:flex-row gap-3.5 items-start sm:items-center justify-between transition-colors group"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="relative w-24 h-16 rounded-xl overflow-hidden shrink-0 bg-[#EAE5DF] border border-[#1E1D1B]/10">
                              <AdminProjectThumb src={norm.image} alt={norm.title} />
                              {norm.images.length > 1 && (
                                <span className="absolute bottom-1 right-1 bg-[#1E1D1B] text-white font-mono text-[10px] font-medium not-italic px-1.5 py-0.5 rounded">
                                  {norm.images.length}
                                </span>
                              )}
                            </div>

                            <div className="space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] not-italic text-[#A61C24]">
                                <span>{norm.category}</span>
                                {periodText && (
                                  <>
                                    <span className="text-[#6B6257]">•</span>
                                    <span className="font-mono text-[11px] font-medium normal-case tracking-normal not-italic text-[#4A453E]">
                                      {periodText}
                                    </span>
                                  </>
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.06em] not-italic ${
                                    norm.hidden
                                      ? 'bg-[#1E1D1B]/10 text-[#4A453E]'
                                      : 'bg-emerald-800/12 text-emerald-900'
                                  }`}
                                >
                                  {norm.hidden ? 'Disembunyikan' : 'Tampil di Web'}
                                </span>
                              </div>

                              <h3 className="text-sm font-semibold not-italic text-[#1E1D1B] group-hover:text-[#A61C24] leading-snug line-clamp-1 transition-colors">
                                {norm.title}
                              </h3>

                              <p className="text-[13px] font-normal not-italic text-[#4A453E] truncate">
                                Klien:{' '}
                                <strong className="font-semibold text-[#1E1D1B]">
                                  {norm.client}
                                </strong>{' '}
                                - {norm.location}
                                {norm.area ? ` • Lingkup: ${norm.area}` : ''}
                              </p>
                            </div>
                          </div>

                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 self-end sm:self-center shrink-0"
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleHidden(norm.id)}
                              title={norm.hidden ? 'Tampilkan di Website' : 'Sembunyikan'}
                              className="h-8 w-8 rounded-full bg-white border border-[#1E1D1B]/15 text-[#1E1D1B] flex items-center justify-center hover:bg-[#1E1D1B] hover:text-white transition-colors"
                            >
                              {norm.hidden ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditProject(norm)}
                              className="px-3 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(norm.id)}
                              title="Hapus Project"
                              className="h-8 w-8 rounded-full bg-[#A61C24]/10 text-[#A61C24] flex items-center justify-center hover:bg-[#A61C24] hover:text-white transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* PER PAGE: PROJECT (FORM TAMBAH / EDIT) */}
            {effectiveActiveNav === 'page-projects' && projectView === 'form' && (
              <div className="w-full">
                <form
                  onSubmit={handleProjectSubmit}
                  className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-4 sm:p-5 space-y-3"
                >
                  <div className="pb-2.5 border-b border-[#1E1D1B]/12 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif-editorial text-lg font-semibold not-italic text-[#1E1D1B] leading-tight">
                        {editingId ? 'Edit Data Project' : 'Tambah Project Baru'}
                      </h2>
                      <span className="text-xs font-normal not-italic text-[#5A544C]">
                        Lengkapi data project lalu klik Upload Foto Project.
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={backToProjectList}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali ke Daftar</span>
                      </button>

                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic hover:bg-[#A61C24] transition-colors cursor-pointer">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>{uploading ? 'Memproses...' : 'Upload Foto Project'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            setShowPhotoUploadBox(true);
                            handleMultipleProjectFiles(e);
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Nama Project
                      </label>
                      <input
                        required
                        type="text"
                        value={form.title}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Contoh: Pekerjaan Lantai Epoxy & Struktur Baja"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Kategori &amp; Bidang
                      </label>
                      <input
                        required
                        type="text"
                        value={form.category}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, category: e.target.value }))
                        }
                        placeholder="Contoh: Civil & Architectural"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Lokasi Project
                      </label>
                      <input
                        required
                        type="text"
                        value={form.location}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, location: e.target.value }))
                        }
                        placeholder="Contoh: Cikarang, Bekasi"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Lingkup Pekerjaan
                      </label>
                      <input
                        required
                        type="text"
                        value={form.area}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, area: e.target.value }))
                        }
                        placeholder="Contoh: Epoxy Floor & Struktur Baja"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Nama Klien
                      </label>
                      <input
                        required
                        type="text"
                        value={form.client}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, client: e.target.value }))
                        }
                        placeholder="Contoh: PT Maxxis International"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Tahun Mulai
                        </label>
                        <input
                          required
                          type="text"
                          value={form.startYear}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              startYear: val,
                              year: (prev.endYear || val).trim(),
                            }));
                          }}
                          placeholder="2025"
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                          Tahun Selesai
                        </label>
                        <input
                          required
                          type="text"
                          value={form.endYear}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              endYear: val,
                              year: (val || prev.startYear).trim(),
                            }));
                          }}
                          placeholder="2026"
                          className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                      Deskripsi Pekerjaan
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={form.description}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Ringkasan pekerjaan, spesifikasi, dan hasil project..."
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  {(showPhotoUploadBox || (form.images || []).length > 0) && (
                    <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                          Foto Project ({(form.images || []).length} foto)
                        </span>
                        <span className="text-xs font-normal not-italic text-[#5A544C]">
                          {uploading
                            ? 'Memproses foto...'
                            : 'Foto pertama jadi sampul utama'}
                        </span>
                      </div>

                      {(form.images || []).length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {form.images.map((imgSrc, idx) => (
                            <div
                              key={`${idx}-${imgSrc.slice(0, 20)}`}
                              className="relative rounded-xl overflow-visible border border-[#1E1D1B]/15 aspect-video bg-[#EAE5DF]"
                            >
                              <img
                                src={imgSrc}
                                alt={`Foto ${idx + 1}`}
                                className="w-full h-full object-cover rounded-xl"
                              />
                              {idx === 0 && (
                                <span className="absolute top-1.5 left-1.5 bg-[#A61C24] text-white text-[10px] font-semibold uppercase tracking-[0.06em] not-italic px-2 py-0.5 rounded-full">
                                  SAMPUL
                                </span>
                              )}

                              <div className="absolute bottom-1.5 right-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenPhotoMenuIdx((prev) =>
                                      prev === idx ? null : idx
                                    )
                                  }
                                  title="Pengaturan Foto"
                                  aria-label="Pengaturan Foto"
                                  className="h-7 w-7 rounded-full bg-white/95 text-[#1E1D1B] flex items-center justify-center border border-[#1E1D1B]/20 shadow-sm hover:border-[#A61C24] hover:text-[#A61C24] transition-colors"
                                >
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>

                                {openPhotoMenuIdx === idx && (
                                  <div className="absolute bottom-8 right-0 z-20 w-44 rounded-xl bg-white border border-[#1E1D1B]/15 shadow-lg py-1 text-xs font-semibold not-italic">
                                    {idx > 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => handleSetCoverImage(idx)}
                                        className="w-full px-3 py-2 text-left text-[#1E1D1B] hover:bg-[#F7F4EF] flex items-center gap-2"
                                      >
                                        <Star className="w-3.5 h-3.5 text-[#A61C24] shrink-0" />
                                        <span>Jadikan Sampul</span>
                                      </button>
                                    ) : (
                                      <div className="w-full px-3 py-2 text-left text-[#6B6257] flex items-center gap-2">
                                        <Star className="w-3.5 h-3.5 text-[#A61C24] shrink-0" />
                                        <span>Sampul Utama</span>
                                      </div>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveImage(idx)}
                                      className="w-full px-3 py-2 text-left text-[#A61C24] hover:bg-[#F7F4EF] flex items-center gap-2"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                      <span>Hapus Foto</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={backToProjectList}
                      className="px-4 py-2 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:bg-[#EAE5DF]/60 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PER PAGE: LEGALITAS (LIST) */}
            {isFullAccess && effectiveActiveNav === 'page-legal' && legalView === 'list' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E1D1B]/12">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                      PER PAGE • LEGALITAS
                    </span>
                    <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold not-italic text-[#1E1D1B]">
                      Legalitas &amp; Dokumen Perusahaan
                    </h2>
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Kelola berkas legalitas beserta foto dokumennya agar eksistensi perusahaan tervalidasi.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={openAddLegalPage}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic hover:bg-[#A61C24] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Berkas</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Pengaturan</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] px-1">
                    Daftar Berkas Legalitas ({(siteData.about?.badges || []).length} berkas)
                  </label>

                  {(siteData.about?.badges || []).length === 0 ? (
                    <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 p-6 text-center space-y-3 text-[13px] text-[#5A544C]">
                      <p>Belum ada berkas legalitas yang tersimpan.</p>
                      <button
                        type="button"
                        onClick={openAddLegalPage}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Berkas</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 divide-y divide-[#1E1D1B]/12 overflow-hidden">
                      {(siteData.about?.badges || []).map((badge, idx) => (
                        <div
                          key={badge.id || idx}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                            <div className="w-20 h-14 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/15 overflow-hidden flex items-center justify-center shrink-0">
                              {badge.image ? (
                                <img
                                  src={badge.image}
                                  alt={badge.title || 'Dokumen Legalitas'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ShieldCheck className="w-5 h-5 text-[#6B6257]" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={badge.title || ''}
                                  onChange={(e) =>
                                    updateBadge(idx, 'title', e.target.value)
                                  }
                                  placeholder="Nama Sertifikasi / Legalitas"
                                  className="rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3 py-1.5 text-xs font-semibold not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                                />
                                {badge.docNumber && (
                                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-[#4A453E]">
                                    {badge.docNumber}
                                  </span>
                                )}
                                <span
                                  className={`text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 rounded-full ${
                                    badge.image
                                      ? 'bg-emerald-800/12 text-emerald-900'
                                      : 'bg-[#1E1D1B]/10 text-[#5A544C]'
                                  }`}
                                >
                                  {badge.image ? 'Ada Foto Berkas' : 'Tanpa Foto'}
                                </span>
                              </div>

                              <input
                                type="text"
                                value={badge.sub || ''}
                                onChange={(e) =>
                                  updateBadge(idx, 'sub', e.target.value)
                                }
                                placeholder="Keterangan singkat"
                                className="w-full rounded-xl bg-[#F7F4EF]/60 border border-[#1E1D1B]/20 px-3 py-1.5 text-[13px] font-normal not-italic text-[#4A453E] focus:outline-none focus:border-[#A61C24]"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditLegalDoc(badge, idx)}
                              className="px-3 py-1.5 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24]"
                            >
                              Edit / Foto
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBadge(idx)}
                              title="Hapus Berkas"
                              className="p-1.5 rounded-lg text-[#5A544C] hover:text-[#A61C24]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* PER PAGE: LEGALITAS (FORM TAMBAH / EDIT) */}
            {isFullAccess && effectiveActiveNav === 'page-legal' && legalView === 'form' && (
              <div className="w-full">
                <div className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-4 sm:p-6 space-y-4">
                  <input
                    ref={legalFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLegalDocImageUpload}
                    className="hidden"
                  />

                  <div className="pb-3 border-b border-[#1E1D1B]/12 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#A61C24]">
                        PER PAGE • LEGALITAS •{' '}
                        {editingLegalId ? 'EDIT BERKAS' : 'TAMBAH BERKAS'}
                      </span>
                      <h2 className="font-serif-editorial text-lg font-semibold not-italic text-[#1E1D1B] leading-tight">
                        {editingLegalId
                          ? 'Perbarui Berkas Legalitas'
                          : 'Tambah Berkas & Foto Dokumen Legalitas'}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={backToLegalList}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke Daftar</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Nama Berkas / Sertifikasi
                      </label>
                      <input
                        type="text"
                        value={legalForm.title}
                        onChange={(e) =>
                          setLegalForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Contoh: NIB / Akta Pendirian / SBU / K3"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Nomor Dokumen / Instansi (Opsional)
                      </label>
                      <input
                        type="text"
                        value={legalForm.docNumber}
                        onChange={(e) =>
                          setLegalForm((prev) => ({
                            ...prev,
                            docNumber: e.target.value,
                          }))
                        }
                        placeholder="Contoh: No. Reg / Kemenkumham / OSS"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                      Keterangan Singkat Berkas
                    </label>
                    <input
                      type="text"
                      value={legalForm.sub}
                      onChange={(e) =>
                        setLegalForm((prev) => ({ ...prev, sub: e.target.value }))
                      }
                      placeholder="Contoh: Terdaftar resmi & aktif berlaku"
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3.5 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="rounded-2xl bg-white border border-[#1E1D1B]/15 p-3.5 flex flex-wrap items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-24 h-16 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/15 overflow-hidden flex items-center justify-center shrink-0">
                        {legalForm.image ? (
                          <img
                            src={legalForm.image}
                            alt="Preview Foto Berkas Legalitas"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileText className="w-5 h-5 text-[#5A544C]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold not-italic text-[#1E1D1B]">
                          Foto / Scan Dokumen Legalitas
                        </div>
                        <p className="text-xs font-normal not-italic text-[#5A544C]">
                          {uploading
                            ? 'Mengompres & memproses gambar...'
                            : legalForm.image
                            ? 'Foto dokumen siap disimpan bersama berkas.'
                            : 'Unggah foto dokumen/sertifikat (JPG, PNG, WebP) lewat tombol di bawah.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => legalFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic hover:bg-[#A61C24] disabled:opacity-60 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>{legalForm.image ? 'Ganti Foto' : 'Pilih Foto'}</span>
                      </button>
                      {legalForm.image && (
                        <button
                          type="button"
                          onClick={() =>
                            setLegalForm((prev) => ({ ...prev, image: '' }))
                          }
                          className="px-3 py-1.5 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:text-[#A61C24]"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={backToLegalList}
                      className="px-4 py-2 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:bg-[#EAE5DF]/60 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={handleLegalPrimaryButton}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] disabled:opacity-60 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {uploading
                          ? 'Memproses...'
                          : editingLegalId
                          ? 'Simpan Perubahan Berkas'
                          : 'Tambah Berkas'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PER PAGE: TIM KAMI / EMPLOYEE (LIST VERTIKAL) */}
            {isFullAccess && effectiveActiveNav === 'page-team' && employeeView === 'list' && (
              <div className="w-full space-y-3">
                <div className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[18px] p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="flex-1 bg-white border border-[#1E1D1B]/15 rounded-xl px-3 py-1.5 flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-[#A61C24] shrink-0" />
                    <input
                      type="text"
                      value={employeeFilter}
                      onChange={(e) => setEmployeeFilter(e.target.value)}
                      placeholder="Cari nama atau jabatan tim..."
                      className="w-full bg-transparent text-[13px] font-normal not-italic text-[#1E1D1B] placeholder:text-[#6B6257] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={openAddEmployeeForm}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Tambah Employee</span>
                  </button>
                </div>

                {filteredEmployees.length === 0 ? (
                  <div className="bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[18px] p-8 text-center">
                    <p className="text-[13px] font-normal not-italic text-[#4A453E]">
                      Belum ada data employee.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredEmployees.map((emp, idx) => (
                      <div
                        key={emp.id}
                        className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[16px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {emp.photo ? (
                            <img
                              src={emp.photo}
                              alt={emp.name}
                              className="h-9 w-9 rounded-full object-cover object-top border border-[#1E1D1B]/15 shrink-0"
                            />
                          ) : (
                            <div
                              className={`h-9 w-9 rounded-full flex items-center justify-center text-[11px] font-semibold not-italic shrink-0 ${
                                emp.isLeader
                                  ? 'bg-[#A61C24] text-white'
                                  : 'bg-[#1E1D1B] text-white'
                              }`}
                            >
                              {getInitials(emp.name || emp.role)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="truncate">
                              <span className="text-[13px] font-semibold not-italic text-[#1E1D1B]">
                                {emp.name}
                              </span>
                              <span className="mx-1.5 text-[#6B6257]">•</span>
                              <span className="text-[13px] font-normal not-italic text-[#A61C24]">
                                {emp.role}
                              </span>
                            </div>
                            {emp.bio && (
                              <p className="text-xs text-[#5A544C] truncate mt-0.5">
                                {emp.bio}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveEmployee(idx, 'up')}
                            disabled={idx === 0}
                            title="Naik"
                            className="h-7 w-7 rounded-full bg-white border border-[#1E1D1B]/15 text-[#1E1D1B] flex items-center justify-center disabled:opacity-30 hover:border-[#A61C24]"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveEmployee(idx, 'down')}
                            disabled={idx === filteredEmployees.length - 1}
                            title="Turun"
                            className="h-7 w-7 rounded-full bg-white border border-[#1E1D1B]/15 text-[#1E1D1B] flex items-center justify-center disabled:opacity-30 hover:border-[#A61C24]"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditEmployee(emp)}
                            className="px-3 py-1 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEmployee(emp.id)}
                            title="Hapus"
                            className="h-7 w-7 rounded-full bg-[#A61C24]/10 text-[#A61C24] flex items-center justify-center hover:bg-[#A61C24] hover:text-white transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PER PAGE: TIM KAMI / EMPLOYEE (FORM TAMBAH / EDIT) */}
            {isFullAccess && effectiveActiveNav === 'page-team' && employeeView === 'form' && (
              <div className="w-full">
                <form
                  onSubmit={handleEmployeeSubmit}
                  className="w-full bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-[20px] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1E1D1B]/12">
                    <h2 className="text-sm font-semibold not-italic text-[#1E1D1B]">
                      {editingEmpId ? 'Edit Employee' : 'Tambah Employee'}
                    </h2>

                    <button
                      type="button"
                      onClick={backToEmployeeList}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:border-[#A61C24] hover:text-[#A61C24] transition-colors shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke Daftar</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-[#1E1D1B]/15 p-2.5">
                    <div className="flex items-center gap-2.5">
                      {empForm.photo ? (
                        <img
                          src={empForm.photo}
                          alt={empForm.name || 'Foto Tim'}
                          className="h-10 w-10 rounded-full object-cover object-top border border-[#1E1D1B]/15 shrink-0"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-[#1E1D1B] text-white flex items-center justify-center text-xs font-semibold not-italic shrink-0">
                          {getInitials(empForm.name || empForm.role)}
                        </div>
                      )}
                      <span className="text-[13px] font-normal not-italic text-[#4A453E]">
                        {uploading
                          ? 'Menghapus background...'
                          : 'Foto profil (auto hapus background)'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1E1D1B] text-white text-xs font-semibold not-italic cursor-pointer hover:bg-[#A61C24] transition-colors">
                        <ImageIcon className="w-3 h-3" />
                        <span>{empForm.photo ? 'Ganti' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleEmployeePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {empForm.photo && (
                        <button
                          type="button"
                          onClick={() => setEmpForm((prev) => ({ ...prev, photo: '' }))}
                          className="px-2.5 py-1.5 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:text-[#A61C24]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Nama
                      </label>
                      <input
                        required
                        type="text"
                        value={empForm.name}
                        onChange={(e) =>
                          setEmpForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="Nama personel / tim"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                        Jabatan / Divisi
                      </label>
                      <input
                        required
                        type="text"
                        value={empForm.role}
                        onChange={(e) =>
                          setEmpForm((prev) => ({ ...prev, role: e.target.value }))
                        }
                        placeholder="Jabatan / divisi"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] not-italic text-[#4A453E] mb-1">
                      Catatan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={empForm.bio}
                      onChange={(e) =>
                        setEmpForm((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Keterangan singkat"
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/20 px-3 py-2 text-[13px] font-normal not-italic text-[#1E1D1B] focus:outline-none focus:border-[#A61C24]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(empForm.isLeader)}
                        onChange={(e) =>
                          setEmpForm((prev) => ({ ...prev, isLeader: e.target.checked }))
                        }
                        className="accent-[#A61C24] w-3.5 h-3.5 rounded"
                      />
                      <span className="text-[13px] font-normal not-italic text-[#1E1D1B]">
                        Kepemimpinan
                      </span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={backToEmployeeList}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#1E1D1B]/15 text-xs font-semibold not-italic text-[#1E1D1B] hover:bg-[#EAE5DF]/60"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#A61C24] text-white text-xs font-semibold not-italic hover:bg-[#1E1D1B] transition-colors"
                      >
                        <span>{editingEmpId ? 'Simpan' : 'Tambah'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {isFullAccess && (isGlobalNav || isContentFormNav) && (
              <p className="px-1 text-[11px] font-normal not-italic text-[#5A544C]">
                Tip: Klik <strong>Tambah Berkas</strong> untuk membuka halaman form berkas, atau klik <strong>Simpan Pengaturan</strong> untuk menyimpan perubahan daftar.
              </p>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}