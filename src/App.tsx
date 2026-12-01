import React, { useState, useEffect } from 'react';
import { CartProvider, useCart } from '@/context/CartContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { HomePage } from '@/pages/HomePage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { AdminPage } from '@/pages/AdminPage';
import type { SelectedVehicle } from '@/types/vehicle';

const AppContent: React.FC = () => {
  const [selectedVehicle, setSelectedVehicle] = useState<SelectedVehicle | undefined>();
  const [isChassisModalOpen, setIsChassisModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'checkout' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const search = window.location.search;
      if (path === '/admin' || hash === '#/admin' || search.includes('view=admin')) {
        return 'admin';
      }
      if (path === '/checkout' || hash === '#/checkout') {
        return 'checkout';
      }
    }
    return 'home';
  });

  const { closeCart } = useCart();

  useEffect(() => {
    const handleUrlChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const search = window.location.search;
      if (path === '/admin' || hash === '#/admin' || search.includes('view=admin')) {
        setCurrentView('admin');
      } else if (path === '/checkout' || hash === '#/checkout') {
        setCurrentView('checkout');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  const handleSelectVehicle = (vehicle: SelectedVehicle) => {
    console.log('[App] Araç Seçildi:', vehicle);
    setSelectedVehicle(vehicle);
  };

  const handleClearVehicle = () => {
    console.log('[App] Araç Seçimi Sıfırlandı');
    setSelectedVehicle(undefined);
  };

  const handleProceedToCheckout = () => {
    closeCart();
    setCurrentView('checkout');
    window.history.pushState(null, '', '/checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToShopping = () => {
    setCurrentView('home');
    window.history.pushState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateAdmin = () => {
    closeCart();
    setCurrentView('admin');
    window.history.pushState(null, '', '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentView === 'admin') {
    return <AdminPage onBackToStore={handleBackToShopping} />;
  }

  return (
    <MainLayout
      selectedVehicle={selectedVehicle}
      onSelectVehicle={handleSelectVehicle}
      isChassisModalOpen={isChassisModalOpen}
      onOpenChassisModal={() => setIsChassisModalOpen(true)}
      onCloseChassisModal={() => setIsChassisModalOpen(false)}
      onProceedToCheckout={handleProceedToCheckout}
      onNavigateHome={handleBackToShopping}
      onNavigateAdmin={handleNavigateAdmin}
    >
      {currentView === 'checkout' ? (
        <CheckoutPage onBackToShopping={handleBackToShopping} />
      ) : (
        <HomePage
          selectedVehicle={selectedVehicle}
          onSelectVehicle={handleSelectVehicle}
          onOpenChassisModal={() => setIsChassisModalOpen(true)}
          onClearVehicle={handleClearVehicle}
        />
      )}
    </MainLayout>
  );
};

export const App: React.FC = () => {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
};

export default App;
