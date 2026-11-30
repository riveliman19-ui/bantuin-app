/**
 * Konfigurasi dan perhitungan komisi BantuIn
 */

export const COMMISSION_CONFIG = {
  RATE: 0.10, // 10%
  MINIMUM_FEE: 10000, // Rp10.000 minimum fee per task
  CURRENCY: 'IDR',
  NAME: 'BantuIn'
};

export interface FeeCalculation {
  fee: number;
  commissionRate: number;
  commissionFee: number;
  helperEarnings: number;
  isValid: boolean;
  errorMessage?: string;
}

/**
 * Menghitung rincian komisi platform dan pendapatan bersih helper.
 * Selalu dibulatkan ke bilangan bulat terdekat (IDR tidak memiliki desimal).
 */
export function calculateCommission(fee: number): FeeCalculation {
  if (typeof fee !== 'number' || isNaN(fee)) {
    return {
      fee: 0,
      commissionRate: COMMISSION_CONFIG.RATE,
      commissionFee: 0,
      helperEarnings: 0,
      isValid: false,
      errorMessage: 'Nominal fee harus berupa angka yang valid.'
    };
  }

  const roundedFee = Math.round(fee);

  if (roundedFee < COMMISSION_CONFIG.MINIMUM_FEE) {
    return {
      fee: roundedFee,
      commissionRate: COMMISSION_CONFIG.RATE,
      commissionFee: 0,
      helperEarnings: 0,
      isValid: false,
      errorMessage: `Fee minimal adalah Rp${COMMISSION_CONFIG.MINIMUM_FEE.toLocaleString('id-ID')}.`
    };
  }

  const commissionFee = Math.round(roundedFee * COMMISSION_CONFIG.RATE);
  const helperEarnings = roundedFee - commissionFee;

  return {
    fee: roundedFee,
    commissionRate: COMMISSION_CONFIG.RATE,
    commissionFee,
    helperEarnings,
    isValid: true
  };
}

/**
 * Format angka ke mata uang Rupiah
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount);
}
