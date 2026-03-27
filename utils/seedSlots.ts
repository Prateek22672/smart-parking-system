// utils/seedSlots.ts
import { ref, set } from 'firebase/database';
import { database } from '../firebaseConfig';

export async function seedSlots() {
  const slots: Record<string, {
    zone: 'CP' | 'MT';
    type: '2W' | '4W';
    isOccupied: boolean;
    row: string;
  }> = {};

  // ── Central Parking (CP) — 20 slots ──────────────────────
  // Row A: 8 × 2W
  for (let i = 1; i <= 8; i++) {
    slots[`CP-A${i}`] = { zone: 'CP', type: '2W', isOccupied: false, row: 'A' };
  }
  // Row B: 7 × 4W
  for (let i = 1; i <= 7; i++) {
    slots[`CP-B${i}`] = { zone: 'CP', type: '4W', isOccupied: false, row: 'B' };
  }
  // Row C: 5 × 4W
  for (let i = 1; i <= 5; i++) {
    slots[`CP-C${i}`] = { zone: 'CP', type: '4W', isOccupied: false, row: 'C' };
  }

  // ── Mother Teresa Rd (MT) — 18 slots ─────────────────────
  // Row A: 8 × 2W
  for (let i = 1; i <= 8; i++) {
    slots[`MT-A${i}`] = { zone: 'MT', type: '2W', isOccupied: false, row: 'A' };
  }
  // Row B: 6 × 2W
  for (let i = 1; i <= 6; i++) {
    slots[`MT-B${i}`] = { zone: 'MT', type: '2W', isOccupied: false, row: 'B' };
  }
  // Row C: 4 × 4W
  for (let i = 1; i <= 4; i++) {
    slots[`MT-C${i}`] = { zone: 'MT', type: '4W', isOccupied: false, row: 'C' };
  }

  await set(ref(database, 'parking/slots'), slots);
  console.log('✅ Seeded', Object.keys(slots).length, 'slots');
}