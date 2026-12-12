import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
let connection: DatabaseSync;
export function db() {
  if (connection) return connection;
  const dir = process.env.TUTOR_DATA_DIR || path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  connection = new DatabaseSync(path.join(dir, "tutor.db"));
  connection.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS progress(id TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS lessons(id TEXT PRIMARY KEY,body TEXT NOT NULL,model TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS chat(seq INTEGER PRIMARY KEY,topic TEXT NOT NULL,question TEXT NOT NULL,answer TEXT NOT NULL);`);
  return connection;
}
export function setting(k: string) {
  return db().prepare("SELECT v FROM settings WHERE k=?").get(k)?.v || "";
}
export function setSetting(k: string, v: string) {
  db().prepare("INSERT OR REPLACE INTO settings VALUES(?,?)").run(k, v);
}
