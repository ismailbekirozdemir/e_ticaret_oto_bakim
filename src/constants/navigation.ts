export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  badgeColor?: 'accent' | 'red' | 'green';
  highlight?: boolean;
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string; badge?: string }[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Bakım Paketleri', href: '#bakim-paketleri' },
  { label: 'Nasıl Çalışır?', href: '#nasil-calisir' },
  { label: 'Sıkça Sorulan Sorular', href: '#sss' },
  { label: 'Şasi ile Doğrula', href: '#sasi-sorgula', highlight: true },
];

export const POPULAR_VEHICLE_BRANDS = [
  { name: 'Renault' },
  { name: 'Volkswagen' },
  { name: 'Fiat' },
  { name: 'Ford' },
  { name: 'Opel' },
  { name: 'Toyota' },
  { name: 'Hyundai' },
  { name: 'Peugeot' },
  { name: 'BMW' },
  { name: 'Mercedes-Benz' },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Sayfa Bölümleri',
    links: [
      { label: 'Periyodik Bakım Paketleri', href: '#bakim-paketleri' },
      { label: '3 Adımda Nasıl Çalışır?', href: '#nasil-calisir' },
      { label: 'Sıkça Sorulan Sorular', href: '#sss' },
    ],
  },
  {
    title: 'Araç & Parça İşlemleri',
    links: [
      { label: 'Araç Kataloğundan Seçim', href: '#bakim-paketleri' },
      { label: 'Şasi (VIN) ile Parça Teyidi', href: '#sasi-sorgula' },
      { label: 'Motor Yağı ve Filtre Grupları', href: '#bakim-paketleri' },
    ],
  },
  {
    title: 'Bilgilendirme & Yasal',
    links: [
      { label: 'Hakkımızda', href: '#hakkimizda' },
      { label: 'Gizlilik ve Çerez Politikası', href: '#gizlilik' },
      { label: 'Mesafeli Satış Sözleşmesi', href: '#sozlesme' },
      { label: 'Kişisel Verilerin Korunması (KVKK)', href: '#kvkk' },
    ],
  },
];
