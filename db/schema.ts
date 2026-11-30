import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const menus = sqliteTable('menus', {
  id: text('id').primaryKey(), name: text('name').notNull(), description: text('description').notNull(),
  category: text('category').notNull(), price: integer('price').notNull(), minQty: integer('min_qty').notNull().default(1),
  imageUrl: text('image_url').notNull(), available: integer('available', { mode: 'boolean' }).notNull().default(true),
  isDemo: integer('is_demo', { mode: 'boolean' }).notNull().default(false), sortOrder: integer('sort_order').notNull().default(0),
  deletedAt: text('deleted_at'), createdAt: text('created_at').notNull(), updatedAt: text('updated_at').notNull(),
});
export const settings = sqliteTable('settings', { key: text('key').primaryKey(), value: text('value').notNull() });
export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(), reference: text('reference').notNull().unique(), idempotencyKey: text('idempotency_key').notNull().unique(),
  customerName: text('customer_name').notNull(), phone: text('phone').notNull(), eventDate: text('event_date').notNull(),
  eventTime: text('event_time').notNull(), address: text('address').notNull(), occasion: text('occasion').notNull(), notes: text('notes').notNull(),
  itemsJson: text('items_json').notNull(), total: integer('total').notNull(), status: text('status').notNull().default('baru'),
  isDemo: integer('is_demo', {mode:'boolean'}).notNull().default(false), createdAt: text('created_at').notNull(), updatedAt: text('updated_at').notNull(),
});
