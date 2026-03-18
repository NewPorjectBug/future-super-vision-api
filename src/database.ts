import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';

let db: Database<sqlite3.Database, sqlite3.Statement> | null = null;

export async function initDatabase(): Promise<Database<sqlite3.Database, sqlite3.Statement>> {
  const dbPath = process.env.DB_PATH || './data/database.sqlite';
  
  db = await open({
    filename: path.resolve(dbPath),
    driver: sqlite3.Database
  });

  // 启用外键约束
  await db.run('PRAGMA foreign_keys = ON');

  // 创建用户表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      openid TEXT UNIQUE NOT NULL,
      unionid TEXT,
      nickname TEXT,
      avatarUrl TEXT,
      gender INTEGER,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  // 创建测算记录表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS divinations (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      keyword TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      tags TEXT NOT NULL,
      trendText TEXT NOT NULL,
      suggestions TEXT NOT NULL,
      formData TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  console.log('Database initialized successfully');
  return db;
}

export function getDb(): Database<sqlite3.Database, sqlite3.Statement> {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}
