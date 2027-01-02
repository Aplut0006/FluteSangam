import 'dotenv/config';
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { renderRouteHtml } from "./src/seo/renderRouteHtml";

const distPath = path.join(process.cwd(), 'dist');
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();
  const PORT = 3000;
  let vite: any = null;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/razorpay/pricing", async (req, res) => {
    try {
      const { onRequestGet } = await import("./functions/api/razorpay/pricing");
      const headers = new Headers();
      if (req.headers["cf-ipcountry"]) {
        headers.set("cf-ipcountry", String(req.headers["cf-ipcountry"]));
      }
      const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
      const request = new Request(`http://localhost:${PORT}/api/razorpay/pricing${query}`, {
        method: "GET",
        headers,
      });
      const response = await onRequestGet({ request, env: process.env });
      const text = await response.text();
      res.status(response.status).type("application/json").send(text);
    } catch {
      res.status(500).json({ currency: "INR", amount: 9900, displayPrice: "₹99", receiptLabel: "₹99 INR", country: null });
    }
  });

  app.post("/api/razorpay/create-order", async (req, res) => {
    try {
      const { onRequestPost } = await import("./functions/api/razorpay/create-order");
      const headers = new Headers({ "content-type": "application/json" });
      if (req.headers["cf-ipcountry"]) {
        headers.set("cf-ipcountry", String(req.headers["cf-ipcountry"]));
      }
      const request = new Request(`http://localhost:${PORT}/api/razorpay/create-order`, {
        method: "POST",
        headers,
        body: JSON.stringify(req.body || {}),
      });
      const response = await onRequestPost({ request, env: process.env });
      const text = await response.text();
      res.status(response.status).type("application/json").send(text);
    } catch {
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  app.post("/api/razorpay/verify", async (req, res) => {
    try {
      const { onRequestPost } = await import("./functions/api/razorpay/verify");
      const request = new Request(`http://localhost:${PORT}/api/razorpay/verify`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(req.body || {}),
      });
      const response = await onRequestPost({ request, env: process.env });
      const text = await response.text();
      res.status(response.status).type("application/json").send(text);
    } catch {
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  app.post("/api/razorpay/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    try {
      const { onRequestPost } = await import("./functions/api/razorpay/webhook");
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : JSON.stringify(req.body || {});
      const sig = String(req.headers["x-razorpay-signature"] || "");
      const request = new Request(`http://localhost:${PORT}/api/razorpay/webhook`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-razorpay-signature": sig,
        },
        body: rawBody,
      });
      const response = await onRequestPost({ request, env: process.env });
      const text = await response.text();
      res.status(response.status).type("application/json").send(text);
    } catch {
      res.status(500).json({ ok: false, error: "Internal server error" });
    }
  });

  app.post("/api/request-song", (req, res) => {
    try {
      const { movieName, songName, description, email, name } = req.body || {};
      console.log(`[Song Request] Received request for "${songName}" (${movieName}) from ${email || name || 'Anonymous'}: ${description}`);
      res.json({ 
        success: true, 
        message: "Your request has been submitted. You will receive a response from us within a few days." 
      });
    } catch {
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  // 301/302 Redirects for legacy and alias URLs
  app.get(['/faq/music-theory-and-tuning', '/faq/music-theory-and-tuning/'], (req, res) => {
    res.redirect(301, '/faq/music-theory');
  });
  app.get(['/faq/flute-tuning-and-pitch', '/faq/flute-tuning-and-pitch/'], (req, res) => {
    res.redirect(301, '/faq/tuning-and-pitch');
  });
  app.get(['/practice', '/practice/', '/learn/daily-practice', '/learn/daily-practice/'], (req, res) => {
    res.redirect(301, '/learn/daily-practice-guide');
  });
  app.get(['/ragas', '/ragas/'], (req, res) => {
    res.redirect(301, '/learn/raagas');
  });
  app.get(['/privacy', '/privacy/'], (req, res) => {
    res.redirect(301, '/privacy-policy');
  });
  app.get(['/terms', '/terms/'], (req, res) => {
    res.redirect(301, '/terms-of-service');
  });
  app.get('/raag/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim().replace(/\/+$/, '');
    if (slug) {
      return res.redirect(301, `/learn/raga-${slug}`);
    }
    res.redirect(301, '/learn/raagas');
  });
  app.get(/^\/raag-([a-z0-9-]+)\/?$/i, (req, res) => {
    const slug = req.params[0];
    res.redirect(301, `/learn/raga-${slug}`);
  });
  app.get(['/notations/hothon-se-chhu-lo-tum-flute-notes', '/notations/hothon-se-chhu-lo-tum-flute-notes/'], (req, res) => {
    res.redirect(301, '/notations/hothon-se-chhoo-lo-tum-flute-notes');
  });

  // Specific static routes with explicit MIME and Cache-Control headers
  app.get('/sitemap.xml', (req, res) => {
    const publicSitemap = path.join(process.cwd(), 'public', 'sitemap.xml');
    const distSitemap = path.join(distPath, 'sitemap.xml');
    const targetPath = fs.existsSync(publicSitemap) ? publicSitemap : distSitemap;
    
    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.sendFile(targetPath);
    }
    res.status(404).send('Sitemap not found');
  });

  app.get(['/ads.txt', '/app-ads.txt'], (req, res) => {
    const filename = req.path.replace('/', '');
    const publicFile = path.join(process.cwd(), 'public', filename);
    const distFile = path.join(distPath, filename);
    const targetPath = fs.existsSync(publicFile) ? publicFile : distFile;
    
    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.sendFile(targetPath);
    }
    res.status(404).send(`${filename} not found`);
  });

  app.get('/robots.txt', (req, res) => {
    const publicRobots = path.join(process.cwd(), 'public', 'robots.txt');
    const distRobots = path.join(distPath, 'robots.txt');
    const targetPath = fs.existsSync(publicRobots) ? publicRobots : distRobots;
    
    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.sendFile(targetPath);
    }
    res.status(404).send('robots.txt not found');
  });

  // Serve static files in production mode with extensions & cache control
  if (isProduction) {
    app.use(express.static(distPath, {
      maxAge: '1d',
      extensions: ['html'],
      setHeaders: (res, filePath) => {
        if (filePath.includes('/assets/') || filePath.match(/\.[a-f0-9]{8,}\.(js|css|woff2?|png|jpg|webp|svg)$/)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        } else if (filePath.match(/\.(png|jpg|jpeg|gif|webp|svg|ico|mp3|wav|woff2?)$/i)) {
          res.setHeader('Cache-Control', 'public, max-age=2592000');
        }
      }
    }));
  } else {
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
    app.use(vite.middlewares);
  }

  // Dynamic / Prerendered HTML Page Fallback for both production and dev
  app.get('*', async (req, res, next) => {
    try {
      // Skip asset or API files
      if (req.path.includes('.') && !req.path.endsWith('.html')) {
        return next();
      }

      const cleanPath = req.path;
      
      if (isProduction) {
        if (cleanPath === '/404' || cleanPath === '/404.html') {
          const possible404s = [
            path.join(distPath, '404', 'index.html'),
            path.join(distPath, '404.html'),
          ];
          for (const filePath of possible404s) {
            if (fs.existsSync(filePath)) {
              return res.status(404).sendFile(filePath);
            }
          }
        }

        // Check if pre-rendered HTML file exists in dist
        const possibleFiles = [
          path.join(distPath, cleanPath, 'index.html'),
          path.join(distPath, `${cleanPath.replace(/^\//, '')}.html`),
        ];

        for (const filePath of possibleFiles) {
          if (fs.existsSync(filePath)) {
            return res.sendFile(filePath);
          }
        }

        const templatePath = path.join(distPath, 'index.html');
        if (fs.existsSync(templatePath)) {
          const templateHtml = fs.readFileSync(templatePath, 'utf-8');
          const { html, is404 } = await renderRouteHtml(cleanPath, templateHtml);
          return res.status(is404 ? 404 : 200).setHeader('Content-Type', 'text/html').send(html);
        }
      } else {
        // Development mode: use Vite to transform index.html
        const templatePath = path.join(process.cwd(), 'index.html');
        if (fs.existsSync(templatePath)) {
          let templateHtml = fs.readFileSync(templatePath, 'utf-8');
          if (vite) {
            templateHtml = await vite.transformIndexHtml(req.originalUrl || cleanPath, templateHtml);
          }
          const { html, is404 } = await renderRouteHtml(cleanPath, templateHtml);
          return res.status(is404 ? 404 : 200).setHeader('Content-Type', 'text/html').send(html);
        }
      }

      next();
    } catch (err) {
      next(err);
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
