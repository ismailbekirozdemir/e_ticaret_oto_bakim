import React from 'react';
import { ChevronRight } from 'lucide-react';
import { FOOTER_COLUMNS, POPULAR_VEHICLE_BRANDS } from '@/constants/navigation';
import { SITE_CONFIG } from '@/constants/branding';

export interface FooterProps {
  onNavigateAdmin?: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC<FooterProps> = ({ onNavigateAdmin }) => {

  return (
    <footer className="bg-slate-950 text-slate-400 mt-auto border-t border-slate-800">
      {/* 1. ANA FOOTER İÇERİĞİ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 sm:gap-12">
          {/* Kolon 1 & 2: Platform Bilgisi */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
                {SITE_CONFIG.brandName.charAt(0)}
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                {SITE_CONFIG.brandName}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Aracınızın motor hacmi, yakıt türü ve teknik gereksinimlerine göre listelenen periyodik bakım paketleri, filtre setleri ve motor yağları kataloğu.
            </p>

            {/* Gerçek iletişim bilgileri girildiğinde gösterilecek dinamik alan */}
            {(SITE_CONFIG.address || SITE_CONFIG.phone || SITE_CONFIG.email) && (
              <div className="pt-2 space-y-2 text-xs text-slate-400 border-t border-slate-800/80">
                {SITE_CONFIG.address && (
                  <p>{SITE_CONFIG.address}</p>
                )}
                {SITE_CONFIG.phone && (
                  <p>
                    <a
                      href={`tel:${SITE_CONFIG.phoneFormatted || SITE_CONFIG.phone}`}
                      className="hover:text-white transition-colors"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </p>
                )}
                {SITE_CONFIG.email && (
                  <p>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="hover:text-white transition-colors"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Kolon 3, 4, 5: Dinamik Navigasyon Kolonları */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                {col.title}
              </h4>
              <ul className="space-y-2.5 text-xs">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                    >
                      <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-primary-500 transition-colors" />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Popüler Araç Markaları Hızlı Etiketleri */}
        <div className="mt-12 pt-8 border-t border-slate-800/80">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Popüler Araç Markaları:
          </div>
          <div className="flex flex-wrap gap-2">
            {POPULAR_VEHICLE_BRANDS.map((item) => (
              <a
                key={item.name}
                href="#bakim-paketleri"
                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <span className="font-medium">{item.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 2. ALT TELİF & YÖNETİM BARI */}
      <div className="border-t border-slate-800/80 bg-slate-950 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div>
              © {CURRENT_YEAR} {SITE_CONFIG.brandName}. Tüm hakları saklıdır.
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="text-slate-400">
                Periyodik Bakım Kataloğu
              </span>
              {onNavigateAdmin && (
                <>
                  <span className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={onNavigateAdmin}
                    className="text-slate-400 hover:text-slate-300 transition-colors cursor-pointer text-xs"
                    title="Yönetici Paneli Girişi"
                  >
                    Yönetici Paneli
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
