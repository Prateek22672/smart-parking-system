// scripts/seedSlots.ts  — run with: npx ts-node scripts/seedSlots.ts
import { ref, set } from 'firebase/database';
import { database } from '../firebaseConfig';

/*
  CP (Central Parking) — 20 slots
    Row A: CP-A1 … CP-A8  (8 slots, 2W)
    Row B: CP-B1 … CP-B7  (7 slots, 4W)
    Row C: CP-C1 … CP-C5  (5 slots, 4W)

  MT (Mother Teresa Road) — 18 slots
    Row A: MT-A1 … MT-A8  (8 slots, 2W)
    Row B: MT-B1 … MT-B6  (6 slots, 2W)
    Row C: MT-C1 … MT-C4  (4 slots, 4W)
*/

function makeSlots() {
  const slots: Record<string, { zone: string; type: '2W' | '4W'; isOccupied: boolean; row: string }> = {};

  const layout = [
    // CP
    ...Array.from({ length: 8 }, (_, i) => ({ id: `CP-A${i + 1}`, zone: 'CP', type: '2W' as const, row: 'A' })),
    ...Array.from({ length: 7 }, (_, i) => ({ id: `CP-B${i + 1}`, zone: 'CP', type: '4W' as const, row: 'B' })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: `CP-C${i + 1}`, zone: 'CP', type: '4W' as const, row: 'C' })),
    // MT
    ...Array.from({ length: 8 }, (_, i) => ({ id: `MT-A${i + 1}`, zone: 'MT', type: '2W' as const, row: 'A' })),
    ...Array.from({ length: 6 }, (_, i) => ({ id: `MT-B${i + 1}`, zone: 'MT', type: '2W' as const, row: 'B' })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `MT-C${i + 1}`, zone: 'MT', type: '4W' as const, row: 'C' })),
  ];

  layout.forEach(({ id, zone, type, row }) => {
    slots[id] = { zone, type, isOccupied: false, row };
  });

  return slots;
}

set(ref(database, 'parking/slots'), makeSlots()).then(() => {
  console.log('✅ Slots seeded successfully');
});