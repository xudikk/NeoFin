// Vidjetlar ro'yxati: darslik bloklarida { type: 'widget', name: '...' } shu nomlar bilan chaqiriladi.
import { mountLuhn } from './cards.js';
import { mountLedger } from './ledger.js';
import { mountIdempotency, mountRace, mountQueue, mountMutants } from './backend.js';
import { mountSplit, mountTurnover, mountBitmap, mountQr } from './bank.js';
import { mountLoan, mountDeposit, mountMultiplier, mountFx } from './finance.js';
import { mountFraud, mountNetting } from './games.js';

export const WIDGETS = {
  luhn: mountLuhn,
  ledger: mountLedger,
  idempotency: mountIdempotency,
  race: mountRace,
  queue: mountQueue,
  mutants: mountMutants,
  split: mountSplit,
  turnover: mountTurnover,
  bitmap: mountBitmap,
  qr: mountQr,
  loan: mountLoan,
  deposit: mountDeposit,
  multiplier: mountMultiplier,
  fx: mountFx,
  fraud: mountFraud,
  netting: mountNetting,
};
