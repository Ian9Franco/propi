import fs from "fs/promises";
import os from "os";
import path from "path";
import { buildSeedData, type LocalDbSchema } from "../seed";

const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_FILE = IS_VERCEL
  ? path.join(os.tmpdir(), "propi-db.json")
  : path.join(process.cwd(), "data", "propi-db.json");

/**
 * Caché en memoria como respaldo seguro en entornos serverless/read-only.
 */
let memoryDb: LocalDbSchema | null = null;

/**
 * Cola de escritura en memoria para serializar mutaciones sobre el archivo JSON
 * local y evitar condiciones de carrera entre requests concurrentes.
 */
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<LocalDbSchema> {
  if (memoryDb && IS_VERCEL) {
    return memoryDb;
  }

  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalDbSchema;
    memoryDb = parsed;
    return parsed;
  } catch {
    const seed = memoryDb ?? buildSeedData();
    memoryDb = seed;
    try {
      await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
      await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    } catch {
      // Entorno de solo lectura: seguimos operando con memoryDb.
    }
    return seed;
  }
}

export async function readDb(): Promise<LocalDbSchema> {
  return ensureDbFile();
}

export async function mutateDb<T>(mutator: (db: LocalDbSchema) => T): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await ensureDbFile();
    result = mutator(db);
    memoryDb = db;
    try {
      await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
      await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
    } catch {
      // Entorno de solo lectura: los cambios quedan en memoryDb durante la vida del lambda.
    }
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

/**
 * Indica si el entorno tiene configurada una base PostgreSQL externa
 * (`DATABASE_URL`) o está operando con persistencia local JSON.
 */
export function getDatabaseMode(): "postgres" | "local-json" {
  return process.env.DATABASE_URL ? "postgres" : "local-json";
}
