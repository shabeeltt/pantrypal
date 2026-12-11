import { type SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";

// each step changes the database once, in order.
// never edit a step after it's released, add a new one at the end instead.
const migrations = [
  // 1: the items table
  `CREATE TABLE items (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    quantity REAL NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'pcs',
    category TEXT NOT NULL DEFAULT 'Fridge',
    expiry_date TEXT,
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );`,
];

// runs the steps this phone hasn't run yet
export async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const current = row?.user_version ?? 0;

  for (let i = current; i < migrations.length; i++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[i]);
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }
}

// what the form gives us
export type NewItem = {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate: string | null;
  notes: string;
};

// puts one new item into the items table
export async function addItem(db: SQLiteDatabase, item: NewItem) {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO items (id, name, quantity, unit, category, expiry_date, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    randomUUID(),
    item.name,
    item.quantity,
    item.unit,
    item.category,
    item.expiryDate,
    item.notes,
    now,
    now,
  );
}

// one row from the items table
export type Item = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expiry_date: string | null;
  notes: string;
};

// all items still in the pantry, soonest expiry first.
// reading is sync: a small table answers in well under a millisecond,
// so screens get their data straight away with no loading step
export function getItems(db: SQLiteDatabase) {
  return db.getAllSync<Item>(
    `SELECT * FROM items
     WHERE deleted_at IS NULL AND status = 'active'
     ORDER BY expiry_date IS NULL, expiry_date`,
  );
}

// one item by its id, or null if it's gone
export function getItem(db: SQLiteDatabase, id: string) {
  return db.getFirstSync<Item>(
    "SELECT * FROM items WHERE id = ? AND deleted_at IS NULL",
    id,
  );
}

// saves changes to an existing item
export async function updateItem(
  db: SQLiteDatabase,
  id: string,
  item: NewItem,
) {
  await db.runAsync(
    `UPDATE items
     SET name = ?, quantity = ?, unit = ?, category = ?, expiry_date = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    item.name,
    item.quantity,
    item.unit,
    item.category,
    item.expiryDate,
    item.notes,
    new Date().toISOString(),
    id,
  );
}

// soft delete: the row stays, but deleted_at marks it as gone
export async function deleteItem(db: SQLiteDatabase, id: string) {
  const now = new Date().toISOString();
  await db.runAsync(
    "UPDATE items SET deleted_at = ?, updated_at = ? WHERE id = ?",
    now,
    now,
    id,
  );
}
