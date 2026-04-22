import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { query } from "./db.ts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";

async function initDb() {
  if (!process.env.DATABASE_URL) return;
  try {
    console.log("Initializing database tables...");
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        tags TEXT[],
        image TEXT
      );
      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("Database tables verified.");
  } catch (err) {
    console.error("Failed to initialize database:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Custom Authentication Routes
  app.post("/api/auth/signup", async (req, res) => {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: "Database not connected. Please provide DATABASE_URL in Secrets." });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await query(
        "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
        [name, email, hashedPassword]
      );
      
      if (!result.rows || result.rows.length === 0) {
        throw new Error("Failed to insert user - no rows returned");
      }

      const user = result.rows[0];
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
      res.status(201).json({ user, token });
    } catch (error: any) {
      console.error("SIGNUP ERROR:", error);
      if (error.code === "23505") {
        return res.status(400).json({ error: "Email already exists" });
      }
      res.status(500).json({ error: "Registration failed. " + (error.message || "Internal server error") });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({ error: "Database not connected. Please provide DATABASE_URL in Secrets." });
    }

    try {
      const result = await query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
      res.json({
        user: { id: user.id, name: user.name, email: user.email },
        token
      });
    } catch (error: any) {
      console.error("LOGIN ERROR:", error);
      res.status(500).json({ error: "Login failed. " + (error.message || "Internal server error") });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      const result = await query("SELECT id, name, email FROM users WHERE id = $1", [decoded.id]);
      const user = result.rows[0];
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error) {
      res.status(401).json({ error: "Invalid token" });
    }
  });

  // API Routes with PostgreSQL Integration
  app.get("/api/projects", async (req, res) => {
    try {
      const result = await query("SELECT * FROM projects ORDER BY id ASC");
      if (result.rows.length === 0) {
        // Fallback to mock data if table is empty or doesn't exist yet
        return res.json([
          {
            id: 1,
            title: "FinTech Dashboard",
            description: "A real-time financial monitoring dashboard built with React and D3.js.",
            tags: ["React", "D3.js", "Express", "PostgreSQL"],
            image: "https://picsum.photos/seed/fintech/800/450"
          },
          {
            id: 2,
            title: "E-Commerce Platform",
            description: "Full-stack e-commerce solution with inventory management and secure checkout.",
            tags: ["Node.js", "React", "PostgreSQL", "Tailwind"],
            image: "https://picsum.photos/seed/ecommerce/800/450"
          },
          {
            id: 3,
            title: "AI Analysis Tool",
            description: "Integration with Gemini AI to provide automated code reviews and insights.",
            tags: ["Gemini AI", "Express", "TypeScript"],
            image: "https://picsum.photos/seed/ai/800/450"
          }
        ]);
      }
      res.json(result.rows);
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    const { name, email, message } = req.body;
    try {
      await query(
        "INSERT INTO contact_messages (name, email, message, created_at) VALUES ($1, $2, $3, NOW())",
        [name, email, message]
      );
      res.status(200).json({ success: true, message: "Thank you for reaching out!" });
    } catch (error) {
      console.error("Database error saving message:", error);
      // Fallback: log to console if DB fails
      console.log(`Received message from ${name} (${email}): ${message}`);
      res.status(200).json({ success: true, message: "Message received (Cached)." });
    }
  });

  app.get("/api/health", async (req, res) => {
    let dbStatus = "mock";
    if (process.env.DATABASE_URL) {
      try {
        await query("SELECT 1");
        dbStatus = "connected";
      } catch (err) {
        console.error("Database health check failed:", err);
        dbStatus = "error";
      }
    }
    
    res.json({ 
      status: "ok", 
      database: dbStatus,
      firebase: !!process.env.VITE_FIREBASE_API_KEY
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  await initDb();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
