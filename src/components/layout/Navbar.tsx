import React from 'react';

export interface NavbarProps {
  onOpenVehiclePicker?: () => void;
  onOpenChassisModal?: () => void;
}

/**
 * Global Navigasyon Mimarisi Notu:
 * 
 * Referans sitedeki gereksiz 3. katman koyu bar ve çalışmayan sahte linkler
 * (Fren balata, ateşleme, silecek, triger vb.) tamamen kaldırılmıştır.
 * Gerçek ve fonksiyonel navigasyon bağlantıları Header bileşeni ile birleştirilmiştir.
 */
export const Navbar: React.FC<NavbarProps> = () => {
  return null;
};
