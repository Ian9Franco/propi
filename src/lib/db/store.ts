import fs from "fs/promises";
import path from "path";
import { buildSeedData, type LocalDbSchema } from "../seed";

const DB_FILE = path.join(process.cwd(), "data", "propi-db.json");

/**
 * Cola de escritura en memoria para serializar mutaciones sobre el archivo JSON
 * local y evitar condiciones de carrera entre requests concurrentes.
 */
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<LocalDbSchema> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as LocalDbSchema;
  } catch {
    const seed = buildSeedData();
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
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
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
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
