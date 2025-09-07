import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure WebSocket constructor for Neon
neonConfig.webSocketConstructor = ws;

// Database configuration
const DATABASE_CONFIG = {
  // Supabase connection:
  EXTERNAL_URL: "postgresql://postgres.ifffmtqcqcmatahwajit:Erma9enF1ash@aws-1-eu-north-1.pooler.supabase.com:6543/postgres",
  
  // Or use Replit's built-in database (recommended for security):
  REPLIT_URL: process.env.DATABASE_URL,
};

// Choose which database to use (приоритет Supabase)
const connectionString = DATABASE_CONFIG.EXTERNAL_URL || DATABASE_CONFIG.REPLIT_URL;

if (!connectionString) {
  throw new Error(
    "No database connection configured. Please set up DATABASE_URL or configure EXTERNAL_URL in server/config/database.ts",
  );
}

// Create connection pool
export const pool = new Pool({ connectionString });

// Create Drizzle database instance
export const db = drizzle({ client: pool, schema });

// Connection info for debugging
console.log(`🗄️  Connected to database: ${connectionString.includes('supabase') ? 'Supabase' : 'Replit PostgreSQL'}`);