import React, { useState } from 'react';
import {
  ChevronDown,
  Car,
  FileSearch,
  Package,
  SlidersHorizontal,
  CheckCircle2,
  HelpCircle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  highlight?: string;
  icon: React.ReactNode;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Aracıma uygun bakım paketini nasıl bulabilirim?',
    answer:
      'Ana sayfadaki araç seçim sihirbazından aracınızın marka, model, üretim yılı ve motor tipini belirleyerek kataloğumuzdaki filtre ve motor yağı paketlerini listeleyebilirsiniz. Paketler, aracınızın motor hacmi ve teknik sıvı gereksinimlerine göre filtrelenir.',
    highlight: 'Katalog seçiminizde motor hacmi, yakıt türü ve motor koduna uygun paketler sunulur.',
    icon: <Car className="w-5 h-5 text-primary-600" />,
  },
  {
    id: 'faq-2',
    question: 'Şasi numarası (VIN) ile sorgulama nasıl çalışır?',
    answer:
      'Araç ruhsatınızın "E" bendinde bulunan 17 haneli şasi numarasını (VIN) girerek sistemimizdeki üretici eşleşmelerini kontrol edebilirsiniz. Ayrıca sipariş tamamlama aşamasında şasi numaranızı ekleyerek parça eşleşmesinin sipariş kaydınızda yer almasını sağlayabilirsiniz.',
    highlight: '17 haneli şasi numarası araç ruhsatınızda "E" bendinde yer alır.',
    icon: <FileSearch className="w-5 h-5 text-primary-600" />,
  },
  {
    id: 'faq-3',
    question: 'Bakım paketlerinin içeriğinde hangi parçalar yer alır?',
    answer:
      'Standart periyodik bakım paketlerimiz; hava filtresi, yağ filtresi, kabin polen filtresi (varsa yakıt/mazot filtresi) ve aracınızın fabrika karter dolum hacmine uygun miktarda motor yağından oluşur. Tüm parça marka ve kod detayları paket kartlarında ve detay modalında açıkça listelenir.',
    highlight: 'Filtre grubu parça kodları ve motor yağı viskozitesi paket detaylarında belirtilir.',
    icon: <Package className="w-5 h-5 text-primary-600" />,
  },
  {
    id: 'faq-4',
    question: 'Opsiyonel ek parçalar (Add-on) ne işe yarar?',
    answer:
      'Paket detay modalında aracınız için buji takımı, ön silecek takımı, karter tapası ve antifrizli cam suyu gibi isteğe bağlı ek parçalar sunulur. İhtiyaç duyduğunuz parçaları işaretlediğinizde sepet tutarı anlık olarak hesaplanır ve paketinize dahil edilir.',
    highlight: 'İsteğe bağlı ek parçalar seçilen pakete ilave edilerek sepete aktarılır.',
    icon: <SlidersHorizontal className="w-5 h-5 text-primary-600" />,
  },
  {
    id: 'faq-5',
    question: 'Sipariş ve ödeme süreci nasıl işler?',
    answer:
      'Sepetinizdeki ürünleri kontrol edip satın alma adımına geçtiğinizde; teslimat ve fatura bilgilerinizi girip ardından Banka/Kredi Kartı veya Havale/EFT yöntemlerinden birini tercih ederek siparişinizi güvenle oluşturabilirsiniz.',
    highlight: 'Sipariş adımında isteğe bağlı olarak şasi teyit notu ekleyebilirsiniz.',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
  },
];

export const FAQSection: React.FC = () => {
  const [openIds, setOpenIds] = useState<string[]>(['faq-1']);

  const toggleFAQ = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleScrollToChassis = () => {
    const el = document.getElementById('sasi-sorgula');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleScrollToPackages = () => {
    const el = document.getElementById('bakim-paketleri');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="sss" className="scroll-mt-24 py-14 sm:py-20 bg-surface-muted/40 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Üst Başlık & Giriş */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200/60 text-primary-700 text-xs font-semibold tracking-wide uppercase">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Bilgi Merkezi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Sıkça Sorulan Sorular
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Araç seçimi, bakım paketlerinin içeriği, şasi numarası kontrolü ve sipariş adımlarına dair merak edilen konular.
          </p>
        </div>

        {/* 2 Sütunlu Düzen: Sol tarafta Bilgilendirme Kartı, Sağ tarafta Akordiyon */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol Kolon: Bilgilendirme ve Hızlı Yönlendirme (4 Kolon) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-surface rounded-2xl p-6 border border-border shadow-xs space-y-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-text-primary">
                  Araç & Paket Seçimi Yardımı
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Doğru parçaları bulmak için katalog adımlarını takip edebilir veya şasi numaranızla sorgulama yapabilirsiniz.
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-border text-xs text-text-secondary">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                  <span>Motor hacmi ve yakıt türüne özel filtrelenen bakım paketleri</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                  <span>Karter kapasitesine uygun litrede motor yağı eşleşmesi</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                  <span>Ruhsattaki 17 haneli şasi (VIN) numarası ile teyit imkânı</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleScrollToPackages}
                  className="w-full justify-center text-xs font-semibold"
                >
                  Paketleri İncele
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleScrollToChassis}
                  leftIcon={<FileSearch className="w-3.5 h-3.5" />}
                  className="w-full justify-center text-xs font-semibold"
                >
                  Şasi ile Sorgula
                </Button>
              </div>
            </div>
          </div>

          {/* Sağ Kolon: İnteraktif Akordiyon Listesi (8 Kolon) */}
          <div className="lg:col-span-8 space-y-3">
            {FAQ_DATA.map((faq) => {
              const isOpen = openIds.includes(faq.id);

              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden bg-surface ${
                    isOpen
                      ? 'border-border-strong shadow-xs'
                      : 'border-border hover:border-border-strong'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFAQ(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${faq.id}`}
                    id={`faq-button-${faq.id}`}
                    className="w-full p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 text-left cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isOpen ? 'bg-primary-50 text-primary-600' : 'bg-surface-muted text-text-secondary'
                        }`}
                      >
                        {faq.icon}
                      </div>
                      <span className="text-sm sm:text-base font-bold text-text-primary leading-snug">
                        {faq.question}
                      </span>
                    </div>

                    <div
                      className={`p-1.5 rounded-lg text-text-muted transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-primary-600 bg-primary-50' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      id={`faq-answer-${faq.id}`}
                      role="region"
                      aria-labelledby={`faq-button-${faq.id}`}
                      className="px-5 pb-5 pt-1 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border space-y-2.5"
                    >
                      <p>{faq.answer}</p>
                      {faq.highlight && (
                        <div className="flex items-center gap-2 text-xs font-medium text-text-primary bg-surface-muted p-2.5 rounded-xl border border-border">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                          <span>{faq.highlight}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
