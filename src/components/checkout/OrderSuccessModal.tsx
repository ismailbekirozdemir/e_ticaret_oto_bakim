import React from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import {
  CheckCircle2,
  Package,
  Home,
  FileText,
} from 'lucide-react';

export interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  customerName?: string;
  totalAmount: number;
  deliveryAddress?: string;
  vinNote?: string;
  onContinueShopping: () => void;
  onTrackOrder?: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  isOpen,
  onClose,
  orderNumber,
  customerName,
  totalAmount,
  deliveryAddress,
  vinNote,
  onContinueShopping,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={
        <div className="flex items-center gap-2.5 text-text-primary">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg">Siparişiniz Alındı</h3>
            <p className="text-xs text-text-secondary font-normal">
              Sipariş kaydınız başarıyla oluşturuldu
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Sipariş Numarası ve Tutar Kartı */}
        <div className="p-4 sm:p-5 rounded-xl bg-surface-muted/60 border border-border flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-surface text-primary-600 border border-border flex items-center justify-center shrink-0 shadow-xs">
            <Package className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-text-muted">Sipariş Numarası</div>
            <div className="font-mono font-bold text-lg text-text-primary">
              {orderNumber}
            </div>
            <div className="text-xs text-text-secondary">
              Toplam Tutar: <strong className="text-text-primary font-bold">{totalAmount.toLocaleString('tr-TR')} TL</strong> (KDV Dahil)
            </div>
          </div>
        </div>

        {/* Sipariş Detayları */}
        <div className="space-y-2 text-xs text-text-secondary p-3.5 rounded-xl border border-border bg-surface">
          {customerName && (
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <span className="text-text-muted">Teslim Alacak Kişi:</span>
              <span className="font-semibold text-text-primary">{customerName}</span>
            </div>
          )}

          {deliveryAddress && (
            <div className="flex items-start justify-between gap-4 pb-2 border-b border-border-subtle">
              <span className="text-text-muted shrink-0">Teslimat Adresi:</span>
              <span className="font-medium text-text-primary text-right truncate">
                {deliveryAddress}
              </span>
            </div>
          )}

          {vinNote && (
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <span className="text-text-muted flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                Şasi Numarası:
              </span>
              <span className="font-mono font-bold text-text-primary">{vinNote}</span>
            </div>
          )}

          <div className="pt-1 text-[11px] text-text-muted leading-relaxed">
            Sipariş detaylarınız kayıt altına alınmıştır. Paketiniz hazırlandığında e-posta üzerinden bilgilendirme yapılacaktır.
          </div>
        </div>

        {/* Buton */}
        <div className="pt-2 border-t border-border flex justify-end">
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => {
              onClose();
              onContinueShopping();
            }}
            leftIcon={<Home className="w-4 h-4" />}
            className="font-bold text-sm"
          >
            Alışverişe Devam Et
          </Button>
        </div>
      </div>
    </Modal>
  );
};
