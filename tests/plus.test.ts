import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { authoritativeItems, estimate, orderMessage, type MenuItem } from '../lib/domain.ts';

const tumpeng: MenuItem = {
  id: 'menu-tumpeng', name: 'Tumpeng Nasi Kuning', description: 'Nasi kuning',
  category: 'Tumpeng', price: 0, minQty: 1, imageUrl: '/assets/tumpeng.webp',
  available: true, isDemo: true,
};

test('a quote for tumpeng is separate from the priced boxes', () => {
  const snack = { ...tumpeng, id: 'snack', name: 'Snack Box', category: 'Snack box', price: 20000, minQty: 20 };
  const items = authoritativeItems([
    { menuId: tumpeng.id, quantity: 40 },
    { menuId: snack.id, quantity: 20 },
  ], [tumpeng, snack]);
  assert.equal(items[0].quote, true);
  assert.equal(items[1].subtotal, 400000);
  assert.doesNotMatch(estimate(0, true), /Rp/);
  const summary = orderMessage('SR-TEST', {
    name: 'Tes', phone: '08123456789', date: '2030-01-01', time: '12:00', address: 'Alamat uji', occasion: 'Kantor', notes: '',
  }, items, 400000);
  assert.match(summary, /40 tamu/);
  assert.match(summary, /400.000/);
  assert.doesNotMatch(summary, /Rp\s*0\b/);
});

test('the A+ migration only replaces the unchanged sample once', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync('drizzle/0000_amazing_loki.sql', 'utf8'));
    const migrate = readFileSync('drizzle/0001_demo_tumpeng.sql', 'utf8');
    db.exec(`INSERT INTO menus VALUES ('menu-prasmanan','Prasmanan Hangat',
      'Pilihan nasi, lauk utama, dan sayur untuk dinikmati bersama di satu meja.',
      'Prasmanan',75000,30,'/assets/menu-prasmanan.png',1,1,2,NULL,'a','b')`);
    db.exec(migrate);
    assert.equal(db.prepare('SELECT id FROM menus').get()?.id, 'menu-prasmanan');
    db.exec("UPDATE menus SET updated_at=created_at");
    db.exec(migrate);
    db.exec(migrate);
    assert.deepEqual(db.prepare('SELECT id FROM menus').all().map(row => row.id), ['menu-tumpeng']);
  } finally {
    db.close();
  }
});
