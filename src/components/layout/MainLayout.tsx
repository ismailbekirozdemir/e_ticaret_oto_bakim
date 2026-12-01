import React, { useState } from 'react';
import { TopBar } from './TopBar';
import { Header } from './Header';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileMenu } from './MobileMenu';
import { MobileBottomBar } from './MobileBottomBar';
import { VehicleQuickPickerModal } from '@/components/vehicle/VehicleQuickPickerModal';
import { ChassisModal } from '@/components/chassis/ChassisModal';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { useCart } from '@/context/CartContext';
import type { SelectedVehicle } from '@/types/vehicle';

export interface MainLayoutProps {
  children: React.ReactNode;
  selectedVehicle?: SelectedVehicle;
  onSelectVehicle?: (vehicle: SelectedVehicle) => void;
  cartCount?: number;
  cartTotal?: number;
  isChassisModalOpen?: boolean;
  onOpenChassisModal?: () => void;
  onCloseChassisModal?: () => void;
  onProceedToCheckout?: () => void;
  onNavigateHome?: () => void;
  onNavigateAdmin?: () => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  selectedVehicle: initialSelectedVehicle,
  onSelectVehicle,
  isChassisModalOpen: externalIsChassisOpen,
  onOpenChassisModal: externalOnOpenChassis,
  onCloseChassisModal: externalOnCloseChassis,
  onProceedToCheckout,
  onNavigateHome,
  onNavigateAdmin,
}) => {
  const { summary, openCart } = useCart();

  const [internalVehicle, setInternalVehicle] = useState<SelectedVehicle | undefined>(
    initialSelectedVehicle
  );
  const [isVehiclePickerOpen, setIsVehiclePickerOpen] = useState(false);
  const [internalIsChassisOpen, setInternalIsChassisOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeVehicle = initialSelectedVehicle !== undefined ? initialSelectedVehicle : internalVehicle;
  const isChassisOpen = externalIsChassisOpen !== undefined ? externalIsChassisOpen : internalIsChassisOpen;

  const handleOpenChassis = () => {
    if (externalOnOpenChassis) {
      externalOnOpenChassis();
    } else {
      setInternalIsChassisOpen(true);
    }
  };

  const handleCloseChassis = () => {
    if (externalOnCloseChassis) {
      externalOnCloseChassis();
    } else {
      setInternalIsChassisOpen(false);
    }
  };

  const handleVehicleSelect = (vehicle: SelectedVehicle) => {
    setInternalVehicle(vehicle);
    if (onSelectVehicle) {
      onSelectVehicle(vehicle);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary font-sans antialiased selection:bg-primary-600 selection:text-white pb-16 lg:pb-0">
      {/* 1. Üst Bilgilendirme ve Hızlı Navigasyon Barı */}
      <TopBar onNavigateAdmin={onNavigateAdmin} />

      {/* 2. Ana Header: Logo, Araç Seçici, Şasi CTA, Sepet */}
      <Header
        selectedVehicle={activeVehicle}
        cartCount={summary.itemCount}
        cartTotal={summary.total}
        onOpenVehiclePicker={() => setIsVehiclePickerOpen(true)}
        onOpenChassisModal={handleOpenChassis}
        onOpenCart={openCart}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        onLogoClick={onNavigateHome}
      />

      {/* 3. Kategori Gezinti Çubuğu */}
      <Navbar
        onOpenVehiclePicker={() => setIsVehiclePickerOpen(true)}
        onOpenChassisModal={handleOpenChassis}
      />

      {/* 4. Ana Sayfa İçeriği */}
      <main className="flex-1 w-full">{children}</main>

      {/* 5. Footer: Güven Rozetleri, Kolonlar, Bülten & Telif */}
      <Footer onNavigateAdmin={onNavigateAdmin} />

      {/* 6. Mobil Sabit Alt Gezinme Barı (Fixed Mobile Bottom Navigation) */}
      <MobileBottomBar
        selectedVehicle={activeVehicle}
        onOpenVehiclePicker={() => setIsVehiclePickerOpen(true)}
        onOpenChassisModal={handleOpenChassis}
        onOpenCart={openCart}
        cartCount={summary.itemCount}
      />

      {/* 7. Açılır Mini Sepet Paneli (Slide-Over Drawer) */}
      <CartDrawer
        onStartShopping={() => {
          setIsVehiclePickerOpen(true);
        }}
        onProceedToCheckout={onProceedToCheckout}
      />

      {/* Modallar ve Mobil Çekmece */}
      <VehicleQuickPickerModal
        isOpen={isVehiclePickerOpen}
        onClose={() => setIsVehiclePickerOpen(false)}
        currentVehicle={activeVehicle}
        onSelectVehicle={handleVehicleSelect}
      />

      <ChassisModal
        isOpen={isChassisOpen}
        onClose={handleCloseChassis}
        onVehicleResolved={(matchedVehicle) => {
          handleVehicleSelect(matchedVehicle);
        }}
      />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        selectedVehicle={activeVehicle}
        onOpenVehiclePicker={() => setIsVehiclePickerOpen(true)}
        onOpenChassisModal={handleOpenChassis}
      />
    </div>
  );
};
