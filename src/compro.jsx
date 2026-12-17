import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Building2,
  Users,
  Award,
  ShieldCheck,
  Search,
  X,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Home,
  Layers,
  Briefcase,
  Compass,
  Send,
  Hexagon,
  Landmark,
  UserCheck,
  Target,
  FileCheck2,
  Scale,
} from 'lucide-react';
import {
  getProjects,
  getCompanyLogo,
  getSiteData,
  updateDynamicSEOSchema,
  normalizeProject,
} from './storage.js';

const PAGES = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'services', label: 'Tentang Kami', icon: Briefcase },
  { id: 'projects', label: 'Project', icon: Layers },
  { id: 'legal', label: 'Legalitas', icon: Scale },
  { id: 'team', label: 'Tim Kami', icon: Users },
  { id: 'contact', label: 'Kontak', icon: Mail },
];

const ACTIVE_PAGE_STORAGE_KEY = 'pthpk-active-page';
const TEAM_SLIDE_INTERVAL_MS = 2000;
const SCROLL_HIDE_NAV_Y = 48;
const SCROLL_SHOW_NAV_Y = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

const INITIAL_RFQ = {
  picName: '',
  company: '',
  contactInfo: '',
  serviceType: '',
  summary: '',
};

const DEFAULT_GLOBAL_BG = {
  mode: 'architectural',
  image: '',
  overlayOpacity: 0.55,
  blurPx: 2,
};

function normalizePhoneDigits(raw = '') {
  const digitsOnly = String(raw).replace(/\D+/g, '');
  if (!digitsOnly) return '';
  if (digitsOnly.startsWith('0')) {
    return `62${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}

function detectContactChannel(rawInput = '') {
  const trimmed = String(rawInput).trim();
  if (!trimmed) {
    return { mode: 'default', normalizedPhone: '', email: '' };
  }

  if (EMAIL_REGEX.test(trimmed)) {
    return { mode: 'email', normalizedPhone: '', email: trimmed };
  }

  const digits = trimmed.replace(/\D+/g, '');
  const hasLetters = /[a-z]/i.test(trimmed.replace(/@.*/, ''));
  if (!hasLetters && digits.length >= 8 && digits.length <= 15) {
    return {
      mode: 'whatsapp',
      normalizedPhone: normalizePhoneDigits(digits),
      email: '',
    };
  }

  return { mode: 'default', normalizedPhone: '', email: '' };
}

function getDestinationContact(fallbackSiteData) {
  let latestContact = fallbackSiteData?.contact || {};
  try {
    const freshSite = getSiteData();
    if (freshSite?.contact) {
      latestContact = freshSite.contact;
    }
  } catch {
    // Gunakan fallbackSiteData jika getSiteData gagal diakses
  }

  const rawPhone = String(latestContact.phone || '').trim();
  const rawEmail = String(latestContact.email || '').trim();
  const whatsappNumber = normalizePhoneDigits(rawPhone);
  const officialEmail = rawEmail;

  return {
    phone: rawPhone,
    whatsappNumber,
    email: officialEmail,
  };
}

function normalizeGlobalBackground(rawBg) {
  return {
    mode: rawBg?.mode || DEFAULT_GLOBAL_BG.mode,
    image: rawBg?.image || DEFAULT_GLOBAL_BG.image,
    overlayOpacity:
      typeof rawBg?.overlayOpacity === 'number'
        ? rawBg.overlayOpacity
        : DEFAULT_GLOBAL_BG.overlayOpacity,
    blurPx:
      typeof rawBg?.blurPx === 'number'
        ? rawBg.blurPx
        : DEFAULT_GLOBAL_BG.blurPx,
  };
}

function getSavedPage() {
  try {
    const saved = window.localStorage.getItem(ACTIVE_PAGE_STORAGE_KEY);
    if (saved && PAGES.some((p) => p.id === saved)) {
      return saved;
    }
    if (saved === 'about') {
      return 'legal';
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return 'home';
}

function getInitials(text = '') {
  const clean = text.replace(/\(.*?\)/g, '').trim();
  const words = clean.split(/[\s,;/&-]+/).filter(Boolean);
  if (words.length === 0) return 'HK';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function buildTeamSlides(siteData = {}) {
  const leadershipKeywords = [
    'komisaris',
    'direktur',
    'direktur utama',
    'wakil direktur',
  ];

  if (Array.isArray(siteData?.employees) && siteData.employees.length > 0) {
    return siteData.employees.map((emp, idx) => {
      const personName = (emp.name || emp.role || 'Anggota Tim').trim();
      const role = (emp.role || 'Unit Organisasi').trim();
      const isLeader =
        typeof emp.isLeader === 'boolean'
          ? emp.isLeader
          : leadershipKeywords.some((kw) => role.toLowerCase().includes(kw));

      return {
        id: emp.id || `emp-${idx}`,
        personName,
        role,
        bio: (emp.bio || '').trim(),
        photo: emp.photo || '',
        groupName: personName,
        isLeader,
        initials: getInitials(personName || role),
      };
    });
  }

  const orgStructure = Array.isArray(siteData?.about?.orgStructure)
    ? siteData.about.orgStructure
    : [];
  const slides = [];

  orgStructure.forEach((item, groupIdx) => {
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
      slides.push({
        id: `${groupIdx}-0`,
        personName: rawName || role,
        role,
        bio: '',
        photo: item.photo || '',
        groupName: rawName || role,
        isLeader,
        initials: getInitials(rawName || role),
      });
    } else {
      parts.forEach((person, pIdx) => {
        slides.push({
          id: `${groupIdx}-${pIdx}`,
          personName: person,
          role,
          bio: '',
          photo: item.photo || '',
          groupName: rawName,
          isLeader,
          initials: getInitials(person),
        });
      });
    }
  });

  return slides;
}

function AboutPrinciplesShowcase({ siteData, onNavigate }) {
  const companyName = siteData.companyName || 'PT Hakka Perkasa Konstruksi';

  const pillars = [
    {
      key: 'safety',
      label: 'Keselamatan (K3)',
      icon: ShieldCheck,
    },
    {
      key: 'efficient',
      label: 'Efisiensi Proyek',
      icon: Compass,
    },
    {
      key: 'precision',
      label: 'Presisi Mutu',
      icon: Target,
    },
    {
      key: 'innovation',
      label: 'Rekayasa Andal',
      icon: Award,
    },
  ];

  const principleCards = [
    {
      key: 'vision',
      title: 'Visi',
      desc:
        siteData.about?.vision ||
        'Menjadi perusahaan kontraktor umum dan rekayasa industri terpercaya yang unggul dalam kualitas pekerjaan, keselamatan kerja, dan ketepatan waktu.',
      icon: Target,
    },
    {
      key: 'mission',
      title: 'Misi',
      desc:
        siteData.about?.mission ||
        'Menyediakan solusi konstruksi sipil, arsitektur, mekanikal, elektrikal, dan fasilitas industri yang aman, efisien, dan bernilai tambah bagi setiap klien.',
      icon: Compass,
    },
    {
      key: 'quality',
      title: 'Kebijakan Mutu',
      desc:
        siteData.about?.qualityPolicy ||
        'Mengutamakan zero accident, kepatuhan terhadap spesifikasi teknis dan regulasi K3, serta perbaikan berkelanjutan di setiap tahap proyek.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="w-full py-3 space-y-8">
      <div className="bg-[#F7F4EF] text-[#1E1D1B] border border-[#1E1D1B]/12 rounded-[32px] p-6 sm:p-10 lg:p-12 shadow-lg">
        {/* Baris Atas: 4 Pilar Utama */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-[#1E1D1B]/12">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="group/pil flex flex-col items-center text-center gap-3 py-1"
              >
                <div className="h-12 w-12 rounded-2xl bg-white border border-[#1E1D1B]/12 text-[#1E1D1B] flex items-center justify-center shadow-2xs transition-all duration-300 group-hover/pil:border-[#A61C24] group-hover/pil:text-[#A61C24] group-hover/pil:-translate-y-0.5">
                  <Icon className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <span className="text-sm font-medium text-[#1E1D1B]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Baris Bawah: Kiri (Tentang Kami) & Kanan (Kartu Vertikal Visi, Misi, Kebijakan Mutu) */}
        <div className="pt-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4 space-y-4 lg:pt-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#A61C24]">
              {companyName}
            </span>

            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#1E1D1B] leading-tight">
              Tentang Kami
            </h1>

            <p className="text-sm text-[#4A453E] leading-relaxed">
              {siteData.about?.description ||
                'Perusahaan kontraktor umum dan rekayasa industri yang menangani proyek sipil, struktur, mekanikal, elektrikal, serta fasilitas pabrik dengan pengawasan mutu ketat dan standar K3.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate?.('legal', 'next')}
                className="inline-flex items-center justify-center rounded-xl bg-[#1E1D1B] hover:bg-[#A61C24] text-white text-xs sm:text-sm font-medium px-5 py-3 transition-colors duration-300 shadow-xs"
              >
                Lihat Legalitas
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.('projects', 'next')}
                className="inline-flex items-center justify-center rounded-xl bg-white hover:bg-[#EAE5DF] text-[#1E1D1B] border border-[#1E1D1B]/15 text-xs sm:text-sm font-medium px-4 py-3 transition-colors duration-300"
              >
                Portofolio
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {principleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.key}
                  className="group/card rounded-[24px] bg-[#F0ECE6] border border-[#1E1D1B]/10 hover:border-[#A61C24]/35 p-6 sm:p-7 min-h-[270px] sm:min-h-[320px] flex flex-col justify-start transition-all duration-300 hover:bg-white hover:shadow-md"
                >
                  <div className="h-14 w-14 rounded-2xl bg-white border border-[#1E1D1B]/10 text-[#A61C24] flex items-center justify-center mb-6 shadow-2xs transition-transform duration-300 group-hover/card:scale-105">
                    <Icon className="w-7 h-7" strokeWidth={1.8} />
                  </div>

                  <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#1E1D1B] mb-2.5 group-hover/card:text-[#A61C24] transition-colors">
                    {card.title}
                  </h2>

                  <p className="text-xs sm:text-[13px] text-[#4A453E] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Layanan Utama di Bawahnya */}
      {Array.isArray(siteData.services) && siteData.services.length > 0 && (
        <div>
          <div className="mb-5 max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#A61C24]">
              LAYANAN UTAMA
            </p>
            <h2 className="mt-1 font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#1E1D1B] leading-tight">
              Layanan Teknik &amp; Konstruksi
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {siteData.services.map((srv, idx) => (
              <TiltBentoCard
                key={srv.id || srv.num || idx}
                className="group/srv bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-[24px] p-6 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <h3 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#1E1D1B] group-hover/srv:text-[#A61C24] transition-colors duration-300">
                    {srv.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#4A453E] leading-relaxed">
                    {srv.desc}
                  </p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-[#1E1D1B]/12 flex items-center gap-2 text-xs font-semibold text-[#1E1D1B]">
                  <CheckCircle2 className="w-4 h-4 text-[#A61C24] shrink-0" />
                  <span>{srv.note || 'Standar Industri & K3 Tersertifikasi'}</span>
                </div>
              </TiltBentoCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Menyesuaikan gaya background secara otomatis berdasarkan dimensi asli gambar
 * dan dimensi frame layar/container agar tidak terlalu besar atau terpotong parah.
 */
function resolveSmartBackgroundLayout(natW, natH, boxW, boxH) {
  if (!natW || !natH || !boxW || !boxH) {
    return {
      useAmbientContain: false,
      coverScale: 1,
    };
  }

  const imgRatio = natW / natH;
  const boxRatio = boxW / boxH;
  const ratioDiff = Math.max(imgRatio / boxRatio, boxRatio / imgRatio);

  // Jika gambar cenderung lebar/banner (mis. >= 1.42) atau rasio berbeda jauh (> 1.25)
  // dari frame, pakai mode 'fit' (object-contain + ambient blur) agar utuh nge-fit.
  const useAmbientContain = imgRatio >= 1.42 || ratioDiff > 1.25;

  // Hitung batas zoom aman jika memakai cover pada foto dengan rasio mirip frame.
  const rawCoverRatio =
    boxRatio > imgRatio ? boxRatio / imgRatio : imgRatio / boxRatio;
  const coverScale = Math.min(Math.max(rawCoverRatio, 1), 1.18);

  return {
    useAmbientContain,
    coverScale,
  };
}

function GlobalBackgroundStage({ bgConfig }) {
  const containerRef = useRef(null);
  const [imgMeta, setImgMeta] = useState({ width: 0, height: 0 });
  const [smartLayout, setSmartLayout] = useState({
    useAmbientContain: false,
    coverScale: 1,
  });

  const evaluateSmartLayout = useCallback((natW, natH) => {
    const box = containerRef.current;
    if (!natW || !natH || !box) {
      setSmartLayout({ useAmbientContain: false, coverScale: 1 });
      return;
    }

    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    setSmartLayout(
      resolveSmartBackgroundLayout(natW, natH, rect.width, rect.height)
    );
  }, []);

  useEffect(() => {
    setImgMeta({ width: 0, height: 0 });
    setSmartLayout({ useAmbientContain: false, coverScale: 1 });
  }, [bgConfig.image, bgConfig.mode]);

  useEffect(() => {
    if (bgConfig.mode !== 'custom-image' || !bgConfig.image) return;

    const handleViewportChange = () => {
      if (imgMeta.width && imgMeta.height) {
        evaluateSmartLayout(imgMeta.width, imgMeta.height);
      }
    };

    window.addEventListener('resize', handleViewportChange, { passive: true });

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleViewportChange();
      });
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleViewportChange);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [bgConfig.mode, bgConfig.image, imgMeta.width, imgMeta.height, evaluateSmartLayout]);

  const blurPx = Math.max(0, Number(bgConfig.blurPx ?? 2));
  const overlayOpacity = Math.min(
    1,
    Math.max(0, Number(bgConfig.overlayOpacity ?? 0.55))
  );
  const blurScaleBoost = blurPx > 0 ? 1 + blurPx * 0.01 : 1;
  const effectiveCoverScale = Number(
    (smartLayout.coverScale * blurScaleBoost).toFixed(3)
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#EAE5DF]"
    >
      {bgConfig.mode === 'solid-warm' && (
        <div className="absolute inset-0 bg-[#EAE5DF]" />
      )}

      {bgConfig.mode === 'dark-charcoal' && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 15% 15%, rgba(166, 28, 36, 0.16) 0%, transparent 45%), linear-gradient(180deg, #24221F 0%, #1E1D1B 60%, #171614 100%)',
          }}
        />
      )}

      {bgConfig.mode === 'custom-image' && bgConfig.image && (
        <>
          {smartLayout.useAmbientContain ? (
            <>
              <img
                src={bgConfig.image}
                alt=""
                style={{
                  filter: `blur(${Math.max(blurPx + 18, 22)}px)`,
                  transform: 'scale(1.14)',
                }}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
              />
              <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-4">
                <img
                  src={bgConfig.image}
                  alt=""
                  onLoad={(e) => {
                    const w = e.currentTarget.naturalWidth;
                    const h = e.currentTarget.naturalHeight;
                    setImgMeta({ width: w, height: h });
                    evaluateSmartLayout(w, h);
                  }}
                  style={{
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                    transform: blurPx > 0 ? `scale(${blurScaleBoost})` : 'scale(1)',
                  }}
                  className="max-w-full max-h-full w-auto h-auto object-contain object-center transition-transform duration-300"
                />
              </div>
            </>
          ) : (
            <img
              src={bgConfig.image}
              alt=""
              onLoad={(e) => {
                const w = e.currentTarget.naturalWidth;
                const h = e.currentTarget.naturalHeight;
                setImgMeta({ width: w, height: h });
                evaluateSmartLayout(w, h);
              }}
              style={{
                filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                transform: `scale(${effectiveCoverScale})`,
              }}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300"
            />
          )}

          <div
            style={{
              backgroundColor: `rgba(234, 229, 223, ${overlayOpacity})`,
            }}
            className="absolute inset-0"
          />
        </>
      )}

      {bgConfig.mode === 'custom-image' && !bgConfig.image && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 12% 14%, rgba(166, 28, 36, 0.085) 0%, transparent 44%), radial-gradient(circle at 88% 82%, rgba(30, 29, 27, 0.08) 0%, transparent 48%), linear-gradient(180deg, #EFECE6 0%, #EAE5DF 55%, #E3DDD4 100%)',
          }}
        />
      )}

      {(!bgConfig.mode || bgConfig.mode === 'architectural') && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 12% 14%, rgba(166, 28, 36, 0.085) 0%, transparent 44%), radial-gradient(circle at 88% 82%, rgba(30, 29, 27, 0.08) 0%, transparent 48%), linear-gradient(180deg, #EFECE6 0%, #EAE5DF 55%, #E3DDD4 100%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-65"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(30, 29, 27, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 29, 27, 0.032) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
          <div
            className="absolute -top-28 -right-28 w-[420px] h-[420px] rounded-full blur-3xl opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(166, 28, 36, 0.14) 0%, transparent 70%)',
            }}
          />
        </>
      )}
    </div>
  );
}

function Organization3DStage({ siteData }) {
  const slides = buildTeamSlides(siteData);
  const [activeIdx, setActiveIdx] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (activeIdx >= slides.length) {
      setActiveIdx(0);
    }
  }, [activeIdx, slides.length]);

  const goToSlide = useCallback(
    (targetIdx, direction) => {
      if (!slides.length) return;
      const normalized =
        ((targetIdx % slides.length) + slides.length) % slides.length;
      if (normalized === activeIdx) return;

      const resolvedDir =
        direction ||
        (normalized > activeIdx ||
        (activeIdx === slides.length - 1 && normalized === 0)
          ? 'next'
          : 'prev');

      setSlideDir(resolvedDir);
      setActiveIdx(normalized);
    },
    [activeIdx, slides.length]
  );

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setSlideDir('next');
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, TEAM_SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const handleSpotlightMouseEnter = () => {
    setIsPaused(true);
  };

  const handleSpotlightMouseMove = (e) => {
    if (!spotlightRef.current) return;
    const rect = spotlightRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: (-ny * 4).toFixed(2),
      ry: (nx * 5.5).toFixed(2),
    });
  };

  const handleSpotlightMouseLeave = () => {
    setIsPaused(false);
    setTilt({ rx: 0, ry: 0 });
  };

  if (!slides.length) return null;

  const current = slides[activeIdx] || slides[0];
  const enterAnimClass =
    slideDir === 'prev' ? 'spotlight-glide-prev' : 'spotlight-glide-next';

  return (
    <div className="bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-[32px] p-6 sm:p-10 shadow-lg space-y-6 overflow-visible">
      <style>{`
        @keyframes spotlightGlideNext {
          0% {
            opacity: 0;
            transform: translate3d(28px, 0, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @keyframes spotlightGlidePrev {
          0% {
            opacity: 0;
            transform: translate3d(-28px, 0, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @keyframes badgeFloatSmooth {
          0% {
            opacity: 0;
            transform: translate3d(0, 8px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .spotlight-glide-next {
          animation: spotlightGlideNext 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .spotlight-glide-prev {
          animation: spotlightGlidePrev 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .badge-float-smooth {
          animation: badgeFloatSmooth 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A61C24]">
            <Landmark className="w-4 h-4" />
            <span>TIM KAMI</span>
          </div>
          <h2 className="mt-1.5 font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#1E1D1B]">
            Susunan Pengurus &amp; Divisi Operasional
          </h2>
        </div>
      </div>

      <div
        ref={spotlightRef}
        onMouseEnter={handleSpotlightMouseEnter}
        onMouseMove={handleSpotlightMouseMove}
        onMouseLeave={handleSpotlightMouseLeave}
        style={{
          background:
            'radial-gradient(circle at 72% 38%, rgba(166, 28, 36, 0.08) 0%, rgba(30, 29, 27, 0.025) 55%, transparent 82%)',
        }}
        className="relative mt-14 sm:mt-20 rounded-[26px] border border-[#1E1D1B]/12 bg-white px-5 py-7 sm:px-14 sm:py-9 overflow-visible"
      >
        <button
          type="button"
          aria-label="Profil Sebelumnya"
          onClick={() => goToSlide(activeIdx - 1, 'prev')}
          className="hidden sm:flex h-10 w-10 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-[#1E1D1B] items-center justify-center hover:bg-[#A61C24] hover:border-[#A61C24] hover:text-white transition-all duration-300 shadow-sm absolute left-3 top-1/2 -translate-y-1/2 z-30"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Profil Berikutnya"
          onClick={() => goToSlide(activeIdx + 1, 'next')}
          className="hidden sm:flex h-10 w-10 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-[#1E1D1B] items-center justify-center hover:bg-[#A61C24] hover:border-[#A61C24] hover:text-white transition-all duration-300 shadow-sm absolute right-3 top-1/2 -translate-y-1/2 z-30"
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        <div
          key={current.id}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`${enterAnimClass} grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
        >
          <div className="relative z-20 lg:col-span-7 space-y-3.5 py-2 sm:py-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#A61C24]">
              <UserCheck className="w-4 h-4" />
              <span>{current.role}</span>
            </div>

            <h3 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[52px] font-semibold text-[#1E1D1B] leading-[1.06]">
              {current.personName}
            </h3>

            <p className="text-sm sm:text-base text-[#4A453E] leading-relaxed max-w-2xl">
              {current.bio
                ? current.bio
                : current.isLeader
                  ? `Bagian dari jajaran kepemimpinan ${current.role} yang mengarahkan strategi, tata kelola, dan ketepatan eksekusi proyek konstruksi serta engineering.`
                  : `Personel unit ${current.role} (${current.groupName}) yang mendukung perencanaan teknis, koordinasi lapangan, keselamatan kerja, dan administrasi proyek.`}
            </p>

            <div className="flex sm:hidden items-center gap-2.5 pt-2">
              <button
                type="button"
                aria-label="Sebelumnya"
                onClick={() => goToSlide(activeIdx - 1, 'prev')}
                className="h-9 w-9 rounded-full bg-[#F7F4EF] border border-[#1E1D1B]/15 text-[#1E1D1B] flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Berikutnya"
                onClick={() => goToSlide(activeIdx + 1, 'next')}
                className="h-9 w-9 rounded-full bg-[#1E1D1B] text-white flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative lg:col-span-5 h-[260px] sm:h-[300px] flex flex-col items-center justify-end overflow-visible">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden rounded-[22px]"
            >
              <span className="font-serif-editorial font-bold tracking-tighter leading-none text-[160px] sm:text-[210px] text-[#1E1D1B]/[0.06]">
                {String(activeIdx + 1).padStart(2, '0')}
              </span>
            </div>

            <div className="badge-float-smooth relative z-20 w-full flex items-end justify-center pointer-events-none">
              {current.photo ? (
                <img
                  src={current.photo}
                  alt={current.personName}
                  className="h-[370px] sm:h-[430px] lg:h-[465px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_24px_30px_rgba(30,29,27,0.30)] transition-all duration-500"
                />
              ) : (
                <div
                  className={`h-52 w-52 sm:h-60 sm:w-60 rounded-full flex flex-col items-center justify-center border-4 shadow-[0_24px_45px_-14px_rgba(30,29,27,0.32)] mb-1 transition-all duration-500 ${
                    current.isLeader
                      ? 'bg-gradient-to-br from-[#A61C24] via-[#88151C] to-[#1E1D1B] text-white border-white'
                      : 'bg-gradient-to-br from-[#1E1D1B] via-[#2F2D2A] to-[#4A453E] text-white border-[#F7F4EF]'
                  }`}
                >
                  <span className="font-serif-editorial text-5xl font-bold tracking-tight">
                    {current.initials}
                  </span>
                  <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 px-3 text-center line-clamp-1">
                    {current.role}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AutoFramedImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading,
  onClick,
  title,
  priorityFocal = 'auto',
}) {
  const containerRef = useRef(null);
  const [frameMode, setFrameMode] = useState('cover-center');

  const handleLoad = useCallback(
    (e) => {
      const img = e.currentTarget;
      const box = containerRef.current;
      if (!img.naturalWidth || !img.naturalHeight || !box) return;

      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = rect.width / rect.height;
      const ratioDiff = Math.max(imgRatio / boxRatio, boxRatio / imgRatio);

      if (ratioDiff > 1.65) {
        setFrameMode('ambient-contain');
      } else if (priorityFocal === 'top' || img.naturalHeight > img.naturalWidth * 1.15) {
        setFrameMode('cover-top');
      } else {
        setFrameMode('cover-center');
      }
    },
    [priorityFocal]
  );

  const focalClass =
    frameMode === 'cover-top'
      ? 'object-cover object-[50%_20%]'
      : 'object-cover object-center';

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      title={title}
      className={`relative overflow-hidden ${className}`}
    >
      {frameMode === 'ambient-contain' && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 select-none"
        />
      )}

      <img
        src={src}
        alt={alt}
        loading={loading}
        onLoad={handleLoad}
        className={`relative z-[1] w-full h-full ${
          frameMode === 'ambient-contain' ? 'object-contain' : focalClass
        } ${imgClassName}`}
      />
    </div>
  );
}

function StatIcon({ name }) {
  if (name === 'users') {
    return (
      <Users className="w-5 h-5 mx-auto text-[#A61C24] mb-2 transition-transform duration-300 group-hover/stat:scale-110" />
    );
  }
  if (name === 'award') {
    return (
      <Award className="w-5 h-5 mx-auto text-[#A61C24] mb-2 transition-transform duration-300 group-hover/stat:scale-110" />
    );
  }
  return (
    <Building2 className="w-5 h-5 mx-auto text-[#A61C24] mb-2 transition-transform duration-300 group-hover/stat:scale-110" />
  );
}

function MagneticButton({ children, onClick, className = '', type = 'button', ariaLabel }) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x, y });
  };

  return (
    <button
      ref={btnRef}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition:
          offset.x === 0
            ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={className}
    >
      {children}
    </button>
  );
}

function TiltBentoCard({ children, className = '', onClick }) {
  const cardRef = useRef(null);
  const [hover, setHover] = useState({
    rotateX: 0,
    rotateY: 0,
    liftY: 0,
    glareX: 50,
    glareY: 50,
    opacity: 0,
  });

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setHover({
      rotateX: (0.5 - py) * 4.5,
      rotateY: (px - 0.5) * 4.5,
      liftY: -3,
      glareX: px * 100,
      glareY: py * 100,
      opacity: 0.24,
    });
  };

  const handleMouseLeave = () => {
    setHover({
      rotateX: 0,
      rotateY: 0,
      liftY: 0,
      glareX: 50,
      glareY: 50,
      opacity: 0,
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `translate3d(0, ${hover.liftY}px, 0) rotateX(${hover.rotateX.toFixed(2)}deg) rotateY(${hover.rotateY.toFixed(2)}deg)`,
        transition:
          hover.opacity === 0
            ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease'
            : 'transform 0.15s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease',
      }}
      className={`relative overflow-hidden hover:shadow-xl ${className}`}
    >
      <span
        className="pointer-events-none absolute top-3 left-3 z-20 w-3.5 h-3.5 border-t-2 border-l-2 border-[#A61C24] transition-opacity duration-300"
        style={{ opacity: hover.opacity > 0 ? 1 : 0 }}
      />
      <span
        className="pointer-events-none absolute bottom-3 right-3 z-20 w-3.5 h-3.5 border-b-2 border-r-2 border-[#A61C24] transition-opacity duration-300"
        style={{ opacity: hover.opacity > 0 ? 1 : 0 }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: hover.opacity,
          background: `radial-gradient(circle at ${hover.glareX}% ${hover.glareY}%, rgba(255,255,255,0.5), transparent 60%)`,
        }}
      />
      {children}
    </div>
  );
}

function ProjectCardCarousel({ project, onOpenDetail }) {
  const norm = normalizeProject(project);
  const imgs = norm.images;
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [norm.id, imgs.length]);

  const prevSlide = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + imgs.length) % imgs.length);
  };

  const nextSlide = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % imgs.length);
  };

  return (
    <TiltBentoCard
      onClick={() => onOpenDetail(norm, slideIdx)}
      className="group/proj bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-[28px] overflow-hidden cursor-pointer shadow-md flex flex-col justify-between"
    >
      <div>
        <div className="relative h-72 sm:h-80 overflow-hidden bg-[#1E1D1B]">
          <AutoFramedImage
            src={imgs[slideIdx] || norm.image}
            alt={`${norm.title} — foto ${slideIdx + 1}`}
            loading="lazy"
            className="w-full h-full"
            imgClassName="transition-transform duration-500 ease-out"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 z-10 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 z-10 bg-gradient-to-t from-black/65 to-transparent" />

          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <span className="bg-[#A61C24] text-white text-[11px] font-semibold tracking-wide px-3.5 py-1 rounded-full shadow-sm">
              {norm.category}
            </span>
            <span className="bg-[#F7F4EF] text-[#1E1D1B] border border-[#1E1D1B]/15 text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
              {norm.year}
            </span>
          </div>

          {imgs.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Foto Sebelumnya"
                onClick={prevSlide}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-[#1E1D1B]/80 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors shadow-md"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                aria-label="Foto Berikutnya"
                onClick={nextSlide}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-[#1E1D1B]/80 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors shadow-md"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="absolute bottom-3.5 inset-x-0 z-20 flex items-center justify-center gap-1.5">
                {imgs.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlideIdx(i);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-6 sm:p-7 pb-4">
          <div className="flex items-center justify-between text-xs text-[#6B6257] mb-3 gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#A61C24] shrink-0" />
              {norm.location}
            </span>
            <span className="text-right font-mono text-[11px] bg-[#EAE5DF] text-[#4A453E] px-2.5 py-0.5 rounded-full shrink-0">
              {norm.area}
            </span>
          </div>

          <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1E1D1B] leading-snug group-hover/proj:text-[#A61C24] transition-colors duration-300">
            {norm.title}
          </h3>

          <p className="mt-2.5 text-sm text-[#4A453E] line-clamp-2 leading-relaxed">
            {norm.description}
          </p>
        </div>
      </div>

      <div className="px-6 sm:px-7 py-4 border-t border-[#1E1D1B]/12 flex items-center justify-between text-xs font-semibold gap-3 bg-[#F7F4EF]">
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#787066]">
            Klien
          </span>
          <span className="block truncate text-[#1E1D1B] mt-0.5">{norm.client}</span>
        </div>

        <span className="inline-flex items-center gap-1 text-[#A61C24] shrink-0">
          Lihat Detail
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/proj:translate-x-1 group-hover/proj:-translate-y-1" />
        </span>
      </div>
    </TiltBentoCard>
  );
}

function AnimatedCounter({ target, suffix = '+' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    setCount(0);
    const duration = 1150;
    const startTime = performance.now();
    let frame;

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(eased * Number(target || 0)));
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

export default function ComproPage() {
  const [siteData, setSiteData] = useState(() => getSiteData());
  const [projects, setProjects] = useState(() =>
    getProjects()
      .filter((p) => !p.hidden)
      .map(normalizeProject)
  );
  const [logo, setLogo] = useState(() => getCompanyLogo());
  const [activePage, setActivePage] = useState(() => getSavedPage());
  const [isScrolled, setIsScrolled] = useState(false);
  const [orbitPhase, setOrbitPhase] = useState('idle');
  const [orbitDir, setOrbitDir] = useState('next');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [modalSlideIdx, setModalSlideIdx] = useState(0);
  const [fullScreenIdx, setFullScreenIdx] = useState(null);
  const [rfqSent, setRfqSent] = useState(false);
  const [rfqForm, setRfqForm] = useState(INITIAL_RFQ);
  const navTimerRef = useRef(null);
  const scrollLockRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      setIsScrolled((prev) => {
        if (!prev && y > SCROLL_HIDE_NAV_Y) return true;
        if (prev && y <= SCROLL_SHOW_NAV_Y) return false;
        return prev;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_PAGE_STORAGE_KEY, activePage);
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, [activePage]);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const pct = Math.min(Math.round(((now - start) / 620) * 100), 100);
      setLoadProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPreloaderDone(true), 140);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const syncData = () => {
      const nextSite = getSiteData();
      const visible = getProjects()
        .filter((p) => !p.hidden)
        .map(normalizeProject);
      const currentLogo = getCompanyLogo();
      setSiteData(nextSite);
      setProjects(visible);
      setLogo(currentLogo);
      setFeaturedIdx((prev) =>
        visible.length === 0 ? 0 : Math.min(prev, visible.length - 1)
      );
      updateDynamicSEOSchema(visible, currentLogo);
    };
    syncData();
    window.addEventListener('pthpk-storage-updated', syncData);
    window.addEventListener('storage', syncData);
    return () => {
      window.removeEventListener('pthpk-storage-updated', syncData);
      window.removeEventListener('storage', syncData);
    };
  }, []);

  useEffect(() => {
    if (!rfqForm.serviceType && siteData.contact?.serviceOptions?.length) {
      setRfqForm((prev) => ({
        ...prev,
        serviceType: siteData.contact.serviceOptions[0],
      }));
    }
  }, [siteData.contact?.serviceOptions, rfqForm.serviceType]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const openProjectModal = (proj, startIdx = 0) => {
    const norm = normalizeProject(proj);
    setSelectedProject(norm);
    setModalSlideIdx(Math.min(startIdx, norm.images.length - 1));
    setFullScreenIdx(null);
  };

  const navigateToPage = useCallback(
    (targetPage, direction = 'next') => {
      const currentIdx = PAGES.findIndex((p) => p.id === activePage);
      const targetIdx = PAGES.findIndex((p) => p.id === targetPage);
      const resolvedDir =
        targetIdx !== -1 && currentIdx !== -1 && targetIdx !== currentIdx
          ? targetIdx > currentIdx
            ? 'next'
            : 'prev'
          : direction;

      if (targetPage === activePage) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIsScrolled(false);
        return;
      }

      if (navTimerRef.current) clearTimeout(navTimerRef.current);

      scrollLockRef.current = Date.now() + 920;
      setOrbitDir(resolvedDir);
      setOrbitPhase('orbit-exit');

      navTimerRef.current = setTimeout(() => {
        setActivePage(targetPage);
        const nextTop =
          resolvedDir === 'prev'
            ? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
            : 0;
        window.scrollTo({
          top: nextTop,
          behavior: 'auto',
        });
        setIsScrolled(nextTop > SCROLL_HIDE_NAV_Y);
        setOrbitPhase('orbit-enter');

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setOrbitPhase('idle');
          });
        });
      }, 300);
    },
    [activePage]
  );

  useEffect(() => {
    if (!preloaderDone) return;

    const handleWheel = (e) => {
      if (selectedProject || searchOpen || fullScreenIdx !== null) return;
      if (Math.abs(e.deltaY) < 24) return;

      const activeEl = document.activeElement;
      const isTyping =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT');
      if (isTyping) return;

      if (Date.now() < scrollLockRef.current || orbitPhase !== 'idle') return;

      const currentIdx = PAGES.findIndex((p) => p.id === activePage);
      if (currentIdx === -1) return;

      const scrollTop = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const isAtTop = scrollTop <= 8;
      const isAtBottom = scrollTop + winHeight >= docHeight - 36;

      if (e.deltaY > 0) {
        if (!isAtBottom) return;
        const nextIdx = Math.min(currentIdx + 1, PAGES.length - 1);
        if (nextIdx !== currentIdx) {
          e.preventDefault();
          navigateToPage(PAGES[nextIdx].id, 'next');
        }
      } else if (e.deltaY < 0) {
        if (!isAtTop) return;
        const prevIdx = Math.max(currentIdx - 1, 0);
        if (prevIdx !== currentIdx) {
          e.preventDefault();
          navigateToPage(PAGES[prevIdx].id, 'prev');
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [
    activePage,
    fullScreenIdx,
    navigateToPage,
    orbitPhase,
    preloaderDone,
    searchOpen,
    selectedProject,
  ]);

  const bgConfig = normalizeGlobalBackground(siteData?.globalBackground);
  const isDarkBg = bgConfig.mode === 'dark-charcoal';

  const featuredProject = projects[featuredIdx] || projects[0];
  const categories = [
    'Semua',
    ...Array.from(new Set(projects.map((p) => p.category))),
  ];

  const filteredProjects = projects.filter((p) => {
    const matchCat = activeCategory === 'Semua' || p.category === activeCategory;
    const matchQuery =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.client || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const getOrbitStyle = () => {
    if (orbitPhase === 'orbit-exit') {
      const xShift = orbitDir === 'prev' ? '28px' : '-28px';
      const yShift = orbitDir === 'prev' ? '-4px' : '4px';
      const rotY = orbitDir === 'prev' ? '-3deg' : '3deg';
      return {
        transform: `perspective(2200px) translate3d(${xShift}, ${yShift}, -32px) rotateY(${rotY}) scale(0.992)`,
        transformOrigin: '50% 50%',
        opacity: 0,
        transition:
          'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)',
      };
    }
    if (orbitPhase === 'orbit-enter') {
      const xShift = orbitDir === 'prev' ? '-28px' : '28px';
      const yShift = orbitDir === 'prev' ? '4px' : '-4px';
      const rotY = orbitDir === 'prev' ? '3deg' : '-3deg';
      return {
        transform: `perspective(2200px) translate3d(${xShift}, ${yShift}, -32px) rotateY(${rotY}) scale(0.992)`,
        transformOrigin: '50% 50%',
        opacity: 0,
        transition: 'none',
      };
    }
    return {
      transform:
        'perspective(2200px) translate3d(0, 0, 0) rotateY(0deg) scale(1)',
      transformOrigin: '50% 50%',
      opacity: 1,
      transition:
        'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  };

  const contactChannel = detectContactChannel(rfqForm.contactInfo);
  const submitButtonLabel =
    contactChannel.mode === 'email'
      ? 'Kirim Penawaran via Email'
      : contactChannel.mode === 'whatsapp'
        ? 'Kirim Permintaan Penawaran via WhatsApp'
        : 'Kirim Permintaan Penawaran';

  const handleRfqSubmit = (e) => {
    e.preventDefault();

    const latestDest = getDestinationContact(siteData);
    const channel = detectContactChannel(rfqForm.contactInfo);

    const messageLines = [
      `Halo ${siteData.companyName || 'Tim'}, saya ingin mengajukan permintaan penawaran / survei:`,
      `• Nama: ${rfqForm.picName.trim()}`,
      `• Perusahaan / Instansi: ${rfqForm.company.trim()}`,
      `• Kontak Pengirim: ${rfqForm.contactInfo.trim()}`,
      `• Lingkup Pekerjaan: ${rfqForm.serviceType || '-'}`,
      `• Kebutuhan: ${rfqForm.summary.trim()}`,
    ];
    const bodyText = messageLines.join('\n');

    if (channel.mode === 'email' && latestDest.email) {
      const subject = encodeURIComponent(
        `Permintaan Penawaran (${rfqForm.serviceType || 'Proyek'}) - ${
          rfqForm.company.trim() || rfqForm.picName.trim()
        }`
      );
      const body = encodeURIComponent(bodyText);
      window.location.href = `mailto:${encodeURIComponent(
        latestDest.email
      )}?subject=${subject}&body=${body}`;
    } else if (channel.mode === 'whatsapp' && latestDest.whatsappNumber) {
      const waUrl = `https://wa.me/${latestDest.whatsappNumber}?text=${encodeURIComponent(
        bodyText
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    setRfqSent(true);
    setRfqForm({
      ...INITIAL_RFQ,
      serviceType: siteData.contact?.serviceOptions?.[0] || '',
    });
  };

  const modalImages = selectedProject ? normalizeProject(selectedProject).images : [];

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e) => {
      if (fullScreenIdx !== null) {
        if (e.key === 'Escape') {
          e.stopPropagation();
          setFullScreenIdx(null);
        } else if (modalImages.length > 1 && e.key === 'ArrowLeft') {
          setFullScreenIdx((prev) => (prev - 1 + modalImages.length) % modalImages.length);
        } else if (modalImages.length > 1 && e.key === 'ArrowRight') {
          setFullScreenIdx((prev) => (prev + 1) % modalImages.length);
        }
        return;
      }

      if (e.key === 'Escape') {
        setSelectedProject(null);
      } else if (modalImages.length > 1 && e.key === 'ArrowLeft') {
        setModalSlideIdx((prev) => (prev - 1 + modalImages.length) % modalImages.length);
      } else if (modalImages.length > 1 && e.key === 'ArrowRight') {
        setModalSlideIdx((prev) => (prev + 1) % modalImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, modalImages.length, fullScreenIdx]);

  const legalItems =
    Array.isArray(siteData.legalities) && siteData.legalities.length > 0
      ? siteData.legalities
      : Array.isArray(siteData.about?.badges)
        ? siteData.about.badges
        : [];

  return (
    <div
      style={{
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
      }}
      className={`w-full min-h-screen bg-transparent ${
        isDarkBg ? 'text-[#F5F2EC]' : 'text-[#1E1D1B]'
      } relative flex flex-col justify-between overflow-x-clip transition-colors duration-300`}
    >
      <GlobalBackgroundStage bgConfig={bgConfig} />

      {/* Architectural Curtain Preloader */}
      <div
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1E1D1B] text-[#EAE5DF] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          preloaderDone
            ? 'pointer-events-none opacity-0 -translate-y-full'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex items-center gap-3 mb-6">
          {logo ? (
            <img
              src={logo}
              alt={`Logo ${siteData.companyName}`}
              className="h-12 w-auto object-contain"
            />
          ) : (
            <div className="h-11 w-11 rounded-xl bg-[#A61C24] flex items-center justify-center font-serif-editorial text-xl font-bold text-white shadow-md">
              HK
            </div>
          )}
          <span className="text-xs tracking-[0.26em] uppercase text-[#EAE5DF] font-semibold">
            {siteData.companyName}
          </span>
        </div>
        <div className="w-64 h-[2px] bg-white/15 overflow-hidden relative">
          <div
            className="h-full bg-[#A61C24] transition-all duration-150"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
        <span className="mt-3 font-mono text-xs text-[#FF8A80]">
          {loadProgress}% — {siteData.tagline || 'COMPANY PROFILE 2026'}
        </span>
      </div>

      {/* Floating Vertical Left Dock */}
      <aside
        aria-label="Navigasi Halaman"
        className={`hidden xl:flex fixed left-3.5 top-1/2 -translate-y-1/2 z-30 w-14 flex-col items-center gap-2.5 p-2 rounded-full bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 shadow-lg transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? 'opacity-100 translate-x-0 pointer-events-auto'
            : 'opacity-0 -translate-x-5 pointer-events-none'
        }`}
      >
        {PAGES.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigateToPage(item.id)}
              title={item.label}
              className={`h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                isActive
                  ? 'bg-[#A61C24] text-white shadow-md scale-105'
                  : 'text-[#4A453E] hover:bg-[#A61C24]/15 hover:text-[#A61C24]'
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </aside>

      {/* Top Floating Pill Navbar */}
      <header
        className={`fixed top-4 inset-x-0 z-40 px-4 sm:px-8 lg:px-10 transition-all duration-420 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? 'opacity-0 -translate-y-4 pointer-events-none'
            : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
      >
        <div className="w-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateToPage('home', 'prev')}
            title={siteData.companyName || siteData.shortName}
            aria-label={siteData.companyName || siteData.shortName}
            className="group flex items-center gap-3 bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 px-4 py-2 rounded-full shadow-sm hover:bg-white transition-all duration-300"
          >
            {logo ? (
              <img
                src={logo}
                alt={siteData.companyName}
                className="h-8 w-auto max-w-[130px] object-contain transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-[#A61C24] text-white flex items-center justify-center font-serif-editorial text-sm font-bold transition-colors duration-300 group-hover:bg-[#1E1D1B]">
                HK
              </div>
            )}
            <span className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#1E1D1B] whitespace-nowrap">
              {siteData.companyName || siteData.shortName}
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 p-1.5 rounded-full shadow-sm">
            {PAGES.map((nav) => {
              const isActive = activePage === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => navigateToPage(nav.id)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-[#A61C24] text-white shadow-sm'
                      : 'text-[#4A453E] hover:text-[#1E1D1B] hover:bg-white'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari Proyek"
              className="h-11 w-11 rounded-full bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 flex items-center justify-center text-[#1E1D1B] hover:bg-white transition-all duration-300"
            >
              <Search className="w-4 h-4" />
            </button>

            <MagneticButton
              onClick={() => navigateToPage('contact', 'next')}
              className="group flex items-center gap-2.5 bg-[#A61C24] text-white pl-5 pr-2 py-1.5 rounded-full text-xs font-medium shadow-md hover:bg-[#1E1D1B] transition-colors duration-300"
            >
              <span>Mulai Proyek</span>
              <span className="h-8 w-8 rounded-full bg-white text-[#A61C24] flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </MagneticButton>
          </div>
        </div>

        {searchOpen && (
          <div className="max-w-3xl mx-auto mt-3 bg-[#F7F4EF] border border-[#1E1D1B]/15 rounded-2xl p-3 shadow-xl flex items-center gap-3">
            <Search className="w-4 h-4 text-[#A61C24] ml-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activePage !== 'projects') navigateToPage('projects');
              }}
              placeholder="Cari proyek, klien (Maxxis, LG, Sampoerna, Wika Kobe, Bridgestone), atau lokasi..."
              className="w-full bg-transparent text-sm focus:outline-none text-[#1E1D1B]"
              autoFocus
            />
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              className="p-1.5 rounded-full hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* MAIN VIEW FULL SIZE DENGAN ORBITAL CAMERA TRANSITION */}
      <main
        key={activePage}
        style={{
          ...getOrbitStyle(),
          willChange: 'transform, opacity',
        }}
        className="relative z-10 w-full flex-1 pt-24 pb-8 px-3 sm:px-6 lg:px-10 xl:pl-24"
      >
        {/* HALAMAN 1: BERANDA FULL SIZE */}
        {activePage === 'home' && (
          <div className="w-full relative rounded-[28px] overflow-hidden shadow-2xl border border-[#1E1D1B]/15 min-h-[calc(100vh-8.5rem)] flex flex-col justify-between p-6 sm:p-10 lg:p-14">
            <div className="absolute inset-0 -z-10">
              <AutoFramedImage
                src={siteData.hero.image}
                alt={`Konstruksi Industri ${siteData.companyName}`}
                className="w-full h-full"
              />
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#1E1D1B]/92 via-[#1E1D1B]/72 to-[#1E1D1B]/25" />
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    'radial-gradient(circle at 18% 32%, rgba(20, 19, 17, 0.72) 0%, rgba(20, 19, 17, 0.25) 52%, transparent 78%)',
                }}
              />
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#1E1D1B]/65 via-transparent to-[#1E1D1B]/20" />
            </div>

            <div className="pt-8 sm:pt-12 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#FF8A80] mb-4 drop-shadow-sm">
                <Hexagon className="w-3.5 h-3.5 fill-[#A61C24]/40 text-[#FF8A80]" />
                <span>{siteData.hero.eyebrow}</span>
              </div>

              <h1 className="font-serif-editorial text-5xl sm:text-7xl lg:text-8xl font-semibold leading-[1.02] text-white tracking-tight drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
                {siteData.hero.title}
              </h1>

              <p className="mt-5 text-sm sm:text-base lg:text-lg text-[#F2ECE4] max-w-2xl leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
                {siteData.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <MagneticButton
                  onClick={() => navigateToPage('projects', 'next')}
                  className="group flex items-center gap-3 bg-[#A61C24] text-white px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium shadow-lg hover:bg-white hover:text-[#1E1D1B] transition-colors duration-300"
                >
                  <span>{siteData.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </MagneticButton>

                <button
                  onClick={() => navigateToPage('services', 'next')}
                  className="bg-[#F7F4EF] border border-white/25 px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium text-[#1E1D1B] shadow-md hover:bg-white transition-all duration-300"
                >
                  {siteData.hero.secondaryCta}
                </button>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {featuredProject && (
                <TiltBentoCard className="group/card lg:col-span-5 bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 rounded-[26px] p-4 flex flex-col sm:flex-row gap-4 shadow-lg">
                  <div className="relative w-full sm:w-48 h-40 sm:h-auto rounded-2xl overflow-hidden shrink-0">
                    <AutoFramedImage
                      src={featuredProject.image}
                      alt={featuredProject.title}
                      className="w-full h-full"
                    />
                    <span className="absolute top-2.5 left-2.5 z-20 bg-[#A61C24] text-white text-[10px] font-medium px-2.5 py-1 rounded-full">
                      {featuredProject.year}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between flex-1 py-1">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-[#787066]">
                        <span>PROYEK TERCATAT</span>
                        <span className="font-mono text-[#A61C24]">
                          {String(featuredIdx + 1).padStart(2, '0')} /{' '}
                          {String(projects.length).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-serif-editorial text-2xl font-semibold text-[#1E1D1B] leading-snug group-hover/card:text-[#A61C24] transition-colors duration-300">
                        {featuredProject.title}
                      </h3>

                      <p className="mt-1 text-xs text-[#4A453E] line-clamp-2 leading-relaxed">
                        {featuredProject.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <button
                        onClick={() => openProjectModal(featuredProject, 0)}
                        className="group/btn inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1D1B] hover:text-[#A61C24] transition-colors"
                      >
                        <span>Detail Proyek</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          aria-label="Proyek Sebelumnya"
                          onClick={() =>
                            setFeaturedIdx(
                              (prev) => (prev - 1 + projects.length) % projects.length
                            )
                          }
                          className="h-8 w-8 rounded-full border border-[#1E1D1B]/25 flex items-center justify-center hover:bg-[#A61C24] hover:border-[#A61C24] hover:text-white transition-all duration-200"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          aria-label="Proyek Berikutnya"
                          onClick={() =>
                            setFeaturedIdx((prev) => (prev + 1) % projects.length)
                          }
                          className="h-8 w-8 rounded-full bg-[#1E1D1B] text-white flex items-center justify-center hover:bg-[#A61C24] transition-all duration-200"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </TiltBentoCard>
              )}

              <TiltBentoCard className="group/stat lg:col-span-4 bg-[#F7F4EF]/95 border border-[#1E1D1B]/12 rounded-[26px] p-6 flex items-center justify-between gap-3 shadow-lg">
                {siteData.stats.map((st, idx) => (
                  <React.Fragment key={st.id || idx}>
                    {idx > 0 && <div className="h-12 w-[1px] bg-[#1E1D1B]/15" />}
                    <div className="text-center flex-1">
                      <StatIcon name={st.icon} />
                      <div className="font-serif-editorial text-3xl font-bold text-[#1E1D1B]">
                        <AnimatedCounter target={st.target} suffix={st.suffix} />
                      </div>
                      <p className="text-[11px] text-[#4A453E] mt-0.5">{st.label}</p>
                    </div>
                  </React.Fragment>
                ))}
              </TiltBentoCard>

              <TiltBentoCard
                onClick={() => navigateToPage('contact', 'next')}
                className="group/cta lg:col-span-3 bg-[#A61C24] border border-white/10 text-white rounded-[26px] p-6 flex flex-col justify-between cursor-pointer shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-white/85 font-semibold">
                    {siteData.promoCard.badge}
                  </span>
                  <span className="h-9 w-9 rounded-full bg-white text-[#A61C24] flex items-center justify-center transition-all duration-300 group-hover/cta:bg-[#1E1D1B] group-hover/cta:text-white group-hover/cta:rotate-45">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className="mt-4 transition-transform duration-300 group-hover/cta:translate-x-1">
                  <h3 className="font-serif-editorial text-2xl font-semibold leading-snug text-white">
                    {siteData.promoCard.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-white/85 leading-relaxed">
                    {siteData.promoCard.description}
                  </p>
                </div>
              </TiltBentoCard>
            </div>
          </div>
        )}

        {/* TENTANG KAMI (PILARS + VISI, MISI, KEBIJAKAN MUTU + LAYANAN) */}
        {activePage === 'services' && (
          <AboutPrinciplesShowcase
            siteData={siteData}
            onNavigate={navigateToPage}
          />
        )}

        {/* PORTOFOLIO PROJECT */}
        {activePage === 'projects' && (
          <div className="w-full py-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p
                  className={`text-xs font-semibold tracking-[0.22em] uppercase ${
                    isDarkBg ? 'text-[#FF8A80]' : 'text-[#A61C24]'
                  }`}
                >
                  REKAM JEJAK &amp; KLIEN
                </p>
                <h1
                  className={`mt-2 font-serif-editorial text-4xl sm:text-6xl font-semibold ${
                    isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                  }`}
                >
                  Portofolio Project Terpilih
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                      activeCategory === cat
                        ? 'bg-[#A61C24] text-white shadow-sm'
                        : 'bg-[#F7F4EF] border border-[#1E1D1B]/12 text-[#4A453E] hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-3xl p-12 text-center text-[#6B6257]">
                Tidak ada proyek yang sesuai dengan filter saat ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                {filteredProjects.map((project) => (
                  <ProjectCardCarousel
                    key={project.id}
                    project={project}
                    onOpenDetail={openProjectModal}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* HALAMAN KHUSUS LEGALITAS & SERTIFIKASI */}
        {activePage === 'legal' && (
          <div className="w-full py-4">
            <section className="bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-[32px] p-6 sm:p-10 lg:p-12 shadow-lg space-y-8">
              <div className="max-w-3xl pb-7 border-b border-[#1E1D1B]/10">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A61C24]">
                  <FileCheck2 className="w-4 h-4" />
                  <span>LEGALITAS &amp; SERTIFIKASI</span>
                </div>

                <h1 className="mt-2.5 font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#1E1D1B] leading-[1.12]">
                  Standar Kepatuhan &amp; Jaminan Mutu
                </h1>

                <p className="mt-3.5 text-sm sm:text-base text-[#4A453E] leading-relaxed max-w-2xl">
                  Seluruh operasional proyek dijalankan sesuai ketentuan regulasi, sistem manajemen mutu, dan standar keselamatan kerja industri. Dokumen legalitas maupun sertifikasi tambahan dapat ditambahkan secara berkala.
                </p>
              </div>

              {legalItems.length === 0 ? (
                <div className="rounded-[24px] bg-white border border-[#1E1D1B]/12 p-10 text-center text-sm text-[#6B6257]">
                  Belum ada dokumen legalitas atau sertifikasi yang ditambahkan.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  {legalItems.map((badge, idx) => (
                    <TiltBentoCard
                      key={badge.id || badge.title || idx}
                      className="group/legal rounded-[24px] bg-white text-[#1E1D1B] border border-[#1E1D1B]/12 p-6 flex flex-col justify-between min-h-[215px] hover:border-[#A61C24]/45"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <h2 className="font-serif-editorial text-2xl font-semibold text-[#1E1D1B] leading-snug group-hover/legal:text-[#A61C24] transition-colors">
                            {badge.title}
                          </h2>

                          <span className="h-9 w-9 rounded-xl bg-[#F7F4EF] border border-[#1E1D1B]/10 text-[#A61C24] flex items-center justify-center shrink-0 transition-all duration-300 group-hover/legal:bg-[#A61C24] group-hover/legal:text-white">
                            <ShieldCheck className="w-4 h-4" />
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#4A453E] leading-relaxed">
                          {badge.sub || badge.description || ''}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#1E1D1B]/10 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B6257]">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#A61C24] shrink-0" />
                          <span>Terverifikasi</span>
                        </span>
                        <span className="font-mono text-[10px] text-[#787066]">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </TiltBentoCard>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB TIM KAMI */}
        {activePage === 'team' && (
          <div className="w-full py-4 space-y-6">
            <div>
              <p
                className={`text-xs font-semibold tracking-[0.22em] uppercase ${
                  isDarkBg ? 'text-[#FF8A80]' : 'text-[#A61C24]'
                }`}
              >
                TIM {siteData.companyName}
              </p>
              <h1
                className={`mt-2 font-serif-editorial text-4xl sm:text-6xl font-semibold ${
                  isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                }`}
              >
                Tim Kami
              </h1>
            </div>

            {buildTeamSlides(siteData).length > 0 ? (
              <Organization3DStage siteData={siteData} />
            ) : (
              <div className="bg-[#F7F4EF] border border-[#1E1D1B]/12 rounded-3xl p-12 text-center text-[#6B6257]">
                Data struktur tim belum tersedia.
              </div>
            )}
          </div>
        )}

        {/* KONTAK & RFQ */}
        {activePage === 'contact' && (
          <div className="w-full py-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-9">
              <div>
                <p
                  className={`text-xs font-semibold tracking-[0.22em] uppercase ${
                    isDarkBg ? 'text-[#FF8A80]' : 'text-[#A61C24]'
                  }`}
                >
                  INFORMASI PERUSAHAAN
                </p>
                <h1
                  className={`mt-2 font-serif-editorial text-4xl sm:text-5xl font-semibold leading-tight ${
                    isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                  }`}
                >
                  {siteData.contact.title}
                </h1>
                <p
                  className={`mt-4 text-sm sm:text-base leading-relaxed ${
                    isDarkBg ? 'text-[#D6CFC5]' : 'text-[#4A453E]'
                  }`}
                >
                  {siteData.contact.description}
                </p>
              </div>

              <div className="space-y-5">
                <div className="group/info flex items-start gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-[#F7F4EF] border border-[#1E1D1B]/15 flex items-center justify-center text-[#A61C24] shrink-0 shadow-sm transition-all duration-300 group-hover/info:bg-[#A61C24] group-hover/info:text-white">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="pt-0.5">
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-wider ${
                        isDarkBg ? 'text-[#B5ADA2]' : 'text-[#787066]'
                      }`}
                    >
                      Kantor &amp; Workshop
                    </span>
                    <span
                      className={`block mt-0.5 text-sm font-medium leading-relaxed ${
                        isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                      }`}
                    >
                      {siteData.contact.address}
                    </span>
                  </div>
                </div>

                <div className="group/info flex items-center gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-[#F7F4EF] border border-[#1E1D1B]/15 flex items-center justify-center text-[#A61C24] shrink-0 shadow-sm transition-all duration-300 group-hover/info:bg-[#A61C24] group-hover/info:text-white">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-wider ${
                        isDarkBg ? 'text-[#B5ADA2]' : 'text-[#787066]'
                      }`}
                    >
                      Telepon / WhatsApp
                    </span>
                    <span
                      className={`block mt-0.5 text-sm sm:text-base font-semibold ${
                        isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                      }`}
                    >
                      {siteData.contact.phone}
                    </span>
                  </div>
                </div>

                <div className="group/info flex items-center gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-[#F7F4EF] border border-[#1E1D1B]/15 flex items-center justify-center text-[#A61C24] shrink-0 shadow-sm transition-all duration-300 group-hover/info:bg-[#A61C24] group-hover/info:text-white">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-wider ${
                        isDarkBg ? 'text-[#B5ADA2]' : 'text-[#787066]'
                      }`}
                    >
                      Email Resmi
                    </span>
                    <span
                      className={`block mt-0.5 text-sm sm:text-base font-semibold break-all ${
                        isDarkBg ? 'text-white' : 'text-[#1E1D1B]'
                      }`}
                    >
                      {siteData.contact.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F7F4EF] text-[#1E1D1B] border border-[#1E1D1B]/12 rounded-[32px] p-6 sm:p-8 lg:p-9 shadow-lg">
              {rfqSent ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#A61C24] mx-auto mb-3" />
                  <h3 className="font-serif-editorial text-3xl font-semibold">
                    {siteData.contact.successTitle}
                  </h3>
                  <p className="mt-2 text-sm text-[#4A453E] max-w-md mx-auto leading-relaxed">
                    {siteData.contact.successMessage}
                  </p>
                  <button
                    onClick={() => setRfqSent(false)}
                    className="mt-6 px-6 py-2.5 rounded-full bg-[#A61C24] text-white text-xs font-semibold hover:bg-[#1E1D1B] transition-colors"
                  >
                    Kirim Permintaan Lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRfqSubmit} className="space-y-4">
                  <div className="pb-2 border-b border-[#1E1D1B]/10">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A61C24]">
                      REQUEST FOR QUOTATION
                    </span>
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#1E1D1B] mt-0.5">
                      Form Permintaan Penawaran &amp; Survei
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4A453E] mb-1.5">
                        Nama
                      </label>
                      <input
                        required
                        type="text"
                        value={rfqForm.picName}
                        onChange={(e) =>
                          setRfqForm((prev) => ({ ...prev, picName: e.target.value }))
                        }
                        placeholder="Nama Anda"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#A61C24] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4A453E] mb-1.5">
                        Perusahaan / Instansi
                      </label>
                      <input
                        required
                        type="text"
                        value={rfqForm.company}
                        onChange={(e) =>
                          setRfqForm((prev) => ({ ...prev, company: e.target.value }))
                        }
                        placeholder="Perusahaan Anda"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#A61C24] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4A453E] mb-1.5">
                        Email / No. WhatsApp
                      </label>
                      <input
                        required
                        type="text"
                        value={rfqForm.contactInfo}
                        onChange={(e) =>
                          setRfqForm((prev) => ({
                            ...prev,
                            contactInfo: e.target.value,
                          }))
                        }
                        placeholder="Email atau No. WhatsApp Anda"
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#A61C24] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4A453E] mb-1.5">
                        Lingkup Pekerjaan
                      </label>
                      <select
                        value={rfqForm.serviceType}
                        onChange={(e) =>
                          setRfqForm((prev) => ({
                            ...prev,
                            serviceType: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-white border border-[#1E1D1B]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#A61C24] transition-colors"
                      >
                        {siteData.contact.serviceOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#4A453E] mb-1.5">
                      Kebutuhan Anda
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={rfqForm.summary}
                      onChange={(e) =>
                        setRfqForm((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="Kebutuhan Anda"
                      className="w-full rounded-xl bg-white border border-[#1E1D1B]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#A61C24] transition-colors"
                    />
                  </div>

                  <div className="pt-1">
                    <MagneticButton
                      type="submit"
                      className="group/send inline-flex items-center gap-2.5 bg-[#A61C24] text-white px-7 py-3.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-[#1E1D1B] transition-colors duration-300 shadow-sm"
                    >
                      <Send className="w-4 h-4 transition-transform duration-300 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5" />
                      <span>{submitButtonLabel}</span>
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER FULL WIDTH */}
      <footer
        className={`relative z-10 w-full border-t py-8 px-4 sm:px-8 lg:px-12 text-xs ${
          isDarkBg
            ? 'border-white/12 text-[#C7BEB2]'
            : 'border-[#1E1D1B]/12 text-[#5A544C]'
        }`}
      >
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {logo && <img src={logo} alt="Logo" className="h-6 w-auto object-contain" />}
            <span className={`font-semibold ${isDarkBg ? 'text-white' : 'text-[#1E1D1B]'}`}>
              {siteData.companyName}
            </span>
          </div>
          <p>
            © {new Date().getFullYear()} {siteData.companyName}. {siteData.footer.copyright}
          </p>
        </div>
      </footer>

      {/* MODAL DETAIL PROYEK DENGAN CAROUSEL */}
      {selectedProject && (
        <div
          onClick={() => {
            setFullScreenIdx(null);
            setSelectedProject(null);
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F7F4EF] text-[#1E1D1B] max-w-2xl w-full rounded-[28px] overflow-hidden shadow-2xl border border-[#1E1D1B]/15"
          >
            <div className="relative h-80 sm:h-96 bg-[#1E1D1B]">
              <img
                src={modalImages[modalSlideIdx] || selectedProject.image}
                alt={`${selectedProject.title} — foto ${modalSlideIdx + 1}`}
                onClick={() => setFullScreenIdx(modalSlideIdx)}
                className="w-full h-full object-cover cursor-zoom-in"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-10 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

              <button
                type="button"
                aria-label="Tutup Modal"
                onClick={() => {
                  setFullScreenIdx(null);
                  setSelectedProject(null);
                }}
                className="absolute top-4 right-4 z-20 h-10 w-10 rounded-full bg-[#A61C24] text-white flex items-center justify-center hover:bg-[#1E1D1B] transition-colors shadow-md"
              >
                <X className="w-4 h-4" />
              </button>

              {modalImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Slide Sebelumnya"
                    onClick={() =>
                      setModalSlideIdx(
                        (prev) => (prev - 1 + modalImages.length) % modalImages.length
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-[#1E1D1B]/80 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors shadow-md"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Slide Berikutnya"
                    onClick={() =>
                      setModalSlideIdx((prev) => (prev + 1) % modalImages.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-[#1E1D1B]/80 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors shadow-md"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3.5 inset-x-0 z-20 flex items-center justify-center gap-1.5 bg-[#1E1D1B]/75 px-3 py-1.5 rounded-full w-fit mx-auto">
                    {modalImages.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Pilih Foto ${i + 1}`}
                        onClick={() => setModalSlideIdx(i)}
                        className={`h-2 rounded-full transition-all ${
                          i === modalSlideIdx
                            ? 'w-5 bg-white'
                            : 'w-2 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {modalImages.length > 1 && (
              <div className="px-6 sm:px-8 pt-4 flex items-center gap-2 overflow-x-auto">
                {modalImages.map((imgSrc, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Thumbnail Foto ${i + 1}`}
                    onClick={() => setModalSlideIdx(i)}
                    className={`relative h-14 w-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      i === modalSlideIdx
                        ? 'border-[#A61C24] scale-[1.02]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <AutoFramedImage
                      src={imgSrc}
                      alt={`${selectedProject.title} thumbnail ${i + 1}`}
                      className="w-full h-full"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#6B6257] mb-2">
                <span className="text-[#A61C24] font-semibold">
                  {selectedProject.category}
                </span>
                <span aria-hidden="true">•</span>
                <span>Tahun {selectedProject.year}</span>
                <span aria-hidden="true">•</span>
                <span>{selectedProject.location}</span>
              </div>

              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1E1D1B] leading-tight">
                {selectedProject.title}
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] text-[#4A453E] leading-relaxed">
                {selectedProject.description}
              </p>

              <div className="mt-6 rounded-2xl bg-white/85 border border-[#1E1D1B]/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787066] block">
                    Klien / Pemberi Tugas
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#1E1D1B]">
                    {selectedProject.client}
                  </span>
                </div>
                <div className="sm:border-l sm:border-[#1E1D1B]/10 sm:pl-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787066] block">
                    Lingkup / Area Proyek
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#1E1D1B]">
                    {selectedProject.area}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN LIGHTBOX VIEWER FOTO CAROUSEL */}
      {selectedProject && fullScreenIdx !== null && (
        <div
          onClick={() => setFullScreenIdx(null)}
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-8 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex items-center justify-between gap-4 text-white mb-4"
          >
            <div className="min-w-0">
              <p className="font-serif-editorial text-lg sm:text-2xl font-semibold truncate">
                {selectedProject.title}
              </p>
              <p className="text-xs text-white/70 truncate">
                {selectedProject.location} • Tahun {selectedProject.year}
              </p>
            </div>

            <button
              type="button"
              aria-label="Tutup Full Screen"
              onClick={() => setFullScreenIdx(null)}
              className="h-10 w-10 rounded-full bg-[#A61C24] text-white flex items-center justify-center hover:bg-white hover:text-[#1E1D1B] transition-colors shadow-md shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl flex-1 max-h-[78vh] flex items-center justify-center"
          >
            <img
              src={modalImages[fullScreenIdx] || selectedProject.image}
              alt={`${selectedProject.title} — full screen foto ${fullScreenIdx + 1}`}
              className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl"
            />

            {modalImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto Sebelumnya Full Screen"
                  onClick={() => {
                    const next =
                      (fullScreenIdx - 1 + modalImages.length) % modalImages.length;
                    setFullScreenIdx(next);
                    setModalSlideIdx(next);
                  }}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/70 border border-white/15 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Foto Berikutnya Full Screen"
                  onClick={() => {
                    const next = (fullScreenIdx + 1) % modalImages.length;
                    setFullScreenIdx(next);
                    setModalSlideIdx(next);
                  }}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/70 border border-white/15 text-white flex items-center justify-center hover:bg-[#A61C24] transition-colors"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {modalImages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex items-center gap-2 overflow-x-auto max-w-full pb-1"
            >
              {modalImages.map((imgSrc, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Pilih Foto Full Screen ${i + 1}`}
                  onClick={() => {
                    setFullScreenIdx(i);
                    setModalSlideIdx(i);
                  }}
                  className={`relative h-12 w-18 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    i === fullScreenIdx
                      ? 'border-[#A61C24] scale-105'
                      : 'border-transparent opacity-55 hover:opacity-100'
                  }`}
                >
                  <AutoFramedImage
                    src={imgSrc}
                    alt={`${selectedProject.title} full screen thumb ${i + 1}`}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}