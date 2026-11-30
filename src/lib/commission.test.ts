/**
 * Unit Test untuk Logika Komisi 10% dan Validasi Fee
 */
import { calculateCommission, COMMISSION_CONFIG, formatRupiah } from './commission';

function runUnitTests() {
  console.log('--- MENJALANKAN UNIT TEST KOMISI BANTUIN ---');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // Test 1: Contoh spesifikasi prompt Rp50.000 -> Komisi Rp5.000 -> Helper Rp45.000
  const test1 = calculateCommission(50000);
  assert(test1.isValid === true, 'Fee Rp50.000 valid');
  assert(test1.commissionFee === 5000, 'Komisi 10% dari Rp50.000 adalah Rp5.000');
  assert(test1.helperEarnings === 45000, 'Helper menerima Rp45.000 dari fee Rp50.000');
  assert(test1.commissionFee + test1.helperEarnings === 50000, 'Jumlah komisi + pendapatan helper tepat sama dengan fee');

  // Test 2: Fee minimum Rp10.000 -> Komisi Rp1.000 -> Helper Rp9.000
  const test2 = calculateCommission(10000);
  assert(test2.isValid === true, 'Fee Rp10.000 (batas bawah) valid');
  assert(test2.commissionFee === 1000, 'Komisi Rp10.000 adalah Rp1.000');
  assert(test2.helperEarnings === 9000, 'Helper menerima Rp9.000');

  // Test 3: Nilai ganjil / tidak bulat (contoh Rp35.750)
  const test3 = calculateCommission(35750);
  assert(test3.isValid === true, 'Fee Rp35.750 valid');
  assert(test3.commissionFee === 3575, 'Komisi 10% dari Rp35.750 adalah Rp3.575');
  assert(test3.helperEarnings === 32175, 'Helper menerima Rp32.175');
  assert(test3.commissionFee + test3.helperEarnings === 35750, 'Konsistensi jumlah total pada nilai ganjil');

  // Test 4: Fee di bawah batas minimum (< Rp10.000)
  const test4 = calculateCommission(9999);
  assert(test4.isValid === false, 'Fee Rp9.999 tidak valid (di bawah batas minimum)');
  assert(Boolean(test4.errorMessage && test4.errorMessage.includes('Rp10.000')), 'Pesan error menginfokan batas minimum');

  // Test 5: Fee 0 atau negatif
  const test5 = calculateCommission(0);
  assert(test5.isValid === false, 'Fee Rp0 tidak valid');
  const testNeg = calculateCommission(-50000);
  assert(testNeg.isValid === false, 'Fee negatif tidak valid');

  // Test 6: Input invalid (NaN)
  const testNan = calculateCommission(Number.NaN);
  assert(testNan.isValid === false, 'Input NaN tidak valid');

  // Test 7: Format Rupiah
  const formatted = formatRupiah(50000);
  assert(formatted.includes('50.000'), `Format rupiah mencantumkan 50.000 (${formatted})`);

  console.log(`\nHASIL: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) {
    process.exit(1);
  }
}

runUnitTests();
