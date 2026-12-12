import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.warn('Warning: DATABASE_URL is not set. Configure server/.env for Neon DB.');
}

export const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
