import pkg from 'pg';
const { Pool } = pkg;

// This is a template for connecting to a PostgreSQL database.
// You can provide your connection string via the DATABASE_URL environment variable.
// Example: DATABASE_URL="postgresql://user:password@localhost:5432/dbname"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});

export const query = (text: string, params?: any[]) => {
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL not found. Running in mock mode.");
    // Return mock data for development if no DB is connected
    return Promise.resolve({ rows: [] });
  }
  return pool.query(text, params);
};

export default pool;
