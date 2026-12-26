-- Only replace the unchanged sample. Old cart IDs must never order another dish.
UPDATE menus SET id='menu-tumpeng', name='Tumpeng Nasi Kuning',
  description='Nasi kuning, ayam goreng, telur dadar, orek tempe, dan urap.',
  category='Tumpeng', price=0, min_qty=1, image_url='/assets/tumpeng.webp'
WHERE id='menu-prasmanan' AND name='Prasmanan Hangat' AND is_demo=1
  AND deleted_at IS NULL AND available=1 AND created_at=updated_at
  AND NOT EXISTS (SELECT 1 FROM menus WHERE category='Tumpeng' OR id='menu-tumpeng');
