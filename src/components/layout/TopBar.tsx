import React from 'react';
import { BookOpen } from 'lucide-react';

export interface TopBarProps {
  onNavigateAdmin?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onNavigateAdmin }) => {
  return (
    <aside aria-label="Hızlı Bilgilendirme" className="bg-slate-900 text-slate-300 text-[11px] sm:text-xs border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-8 sm:h-8.5">
          {/* Sol: Bilgilendirme */}
          <div className="flex items-center gap-3 sm:gap-5 overflow-hidden">
            <div className="flex items-center gap-2 text-slate-300 whitespace-nowrap">
              <BookOpen className="w-3.5 h-3.5 text-primary-400 shrink-0" />
              <span>Periyodik Bakım & Parça Kataloğu</span>
            </div>
          </div>

          {/* Sağ: Gerçek Bölüm Bağlantıları */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-slate-400 text-[11px]">
            <a
              href="#nasil-calisir"
              className="hover:text-slate-100 transition-colors hidden sm:inline"
            >
              Nasıl Çalışır?
            </a>
            <span className="hidden sm:inline">·</span>
            <a
              href="#sss"
              className="hover:text-slate-100 transition-colors"
            >
              Sıkça Sorulan Sorular
            </a>
            {onNavigateAdmin && (
              <>
                <span>·</span>
                <button
                  type="button"
                  onClick={onNavigateAdmin}
                  className="hover:text-primary-400 transition-colors cursor-pointer text-slate-400"
                  title="Yönetici Paneli"
                >
                  Yönetici
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
