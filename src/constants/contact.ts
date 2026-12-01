/**
 * Merkezi Site, Marka ve İletişim Konfigürasyonu
 * 
 * NOT: Nihai marka adı ve resmi iletişim bilgileri henüz belirlenmemiştir.
 * Bileşenler içerisine marka adı ve iletişim bilgileri kesinlikle hard-code edilmemeli,
 * bu merkezi yapı üzerinden tüketilmelidir.
 */

export interface SiteBrandingConfig {
  /** Placeholder / geçici marka adı. Nihai marka belirlendiğinde tek noktadan değiştirilebilir. */
  brandName: string;
  name: string;
  shortName: string;
  tagline: string;
  badge?: string;

  /** İletişim Bilgileri (Gerçek bilgiler belirlenene kadar null tutulur; sahte/uydurma bilgi girilmez) */
  phone: string | null;
  phoneFormatted: string | null;
  whatsapp: string | null;
  whatsappUrl: string | null;
  email: string | null;
  address: string | null;
  workingHours: string | null;

  /** E-Ticaret ve Kargo Kuralları */
  freeShippingLimit: number;
}

export const SITE_CONFIG: SiteBrandingConfig = {
  // 1. Marka Alanı (Merkezi Geçici Placeholder)
  brandName: 'OtoBakım',
  name: 'OtoBakım',
  shortName: 'OtoBakım',
  tagline: 'Otomotiv Periyodik Bakım ve Filtre Çözümleri',
  badge: undefined,

  // 2. İletişim Bilgileri (Sahte bilgiler temizlendi; gerçek bilgiler tanımlanana kadar null)
  phone: null,
  phoneFormatted: null,
  whatsapp: null,
  whatsappUrl: null,
  email: null,
  address: null,
  workingHours: null,

  // 3. E-Ticaret / İş Kuralları
  freeShippingLimit: 1500,
};

export const BRANDING = SITE_CONFIG;
