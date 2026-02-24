import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";

declare module "express-session" {
  interface SessionData {
    user: { id: number; username: string };
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("news.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    image_url TEXT,
    category_id INTEGER,
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
`);

// Seed categories and admin user if empty
const catCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
if (catCount.count === 0) {
  const insertCat = db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)");
  insertCat.run("سياسة", "politics");
  insertCat.run("اقتصاد", "economy");
  insertCat.run("رياضة", "sports");
  insertCat.run("فن", "entertainment");
  insertCat.run("تكنولوجيا", "technology");

  const upsertSetting = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
  upsertSetting.run("site_name", "LexBridge");

  // Default admin: admin / admin123
  db.prepare("INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)").run("admin", "admin123");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(session({
    secret: "lexbridge-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 
    }
  }));

  // Auth Middleware
  const isAdmin = (req: any, res: any, next: any) => {
    if (req.session.user) {
      next();
    } else {
      res.status(401).json({ error: "Unauthorized" });
    }
  };

  // Auth Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    
    if (user) {
      req.session.user = { id: user.id, username: user.username };
      res.json({ success: true, user: req.session.user });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/check-auth", (req, res) => {
    if (req.session.user) {
      res.json({ authenticated: true, user: req.session.user });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // Public API Routes
  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  app.get("/api/articles", (req, res) => {
    const { category, limit = 10 } = req.query;
    let query = `
      SELECT a.*, c.name as category_name 
      FROM articles a 
      LEFT JOIN categories c ON a.category_id = c.id
    `;
    const params = [];

    if (category) {
      query += " WHERE c.slug = ?";
      params.push(category);
    }

    query += " ORDER BY a.created_at DESC LIMIT ?";
    params.push(Number(limit));

    const articles = db.prepare(query).all(...params);
    res.json(articles);
  });

  app.get("/api/articles/:id", (req, res) => {
    const article = db.prepare(`
      SELECT a.*, c.name as category_name 
      FROM articles a 
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `).get(req.params.id);
    
    if (article) {
      db.prepare("UPDATE articles SET views = views + 1 WHERE id = ?").run(req.params.id);
      res.json(article);
    } else {
      res.status(404).json({ error: "Article not found" });
    }
  });

  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsMap = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsMap);
  });

  // Protected API Routes
  app.post("/api/articles", isAdmin, (req, res) => {
    const { title, content, summary, image_url, category_id } = req.body;
    const result = db.prepare(`
      INSERT INTO articles (title, content, summary, image_url, category_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, content, summary, image_url, category_id);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/articles/:id", isAdmin, (req, res) => {
    const { title, content, summary, image_url, category_id } = req.body;
    db.prepare(`
      UPDATE articles 
      SET title = ?, content = ?, summary = ?, image_url = ?, category_id = ?
      WHERE id = ?
    `).run(title, content, summary, image_url, category_id, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/articles/:id", isAdmin, (req, res) => {
    db.prepare("DELETE FROM articles WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/settings", isAdmin, (req, res) => {
    const { adsense_code, site_name } = req.body;
    const upsert = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
    if (adsense_code !== undefined) upsert.run("adsense_code", adsense_code);
    if (site_name !== undefined) upsert.run("site_name", site_name);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
