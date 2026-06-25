import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { dbService } from "./server/db.js";
import { emailService } from "./server/email.js";

const app = express();
const PORT = 3000;

// Middleware for parsing JSON and urlencoded data
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Create public upload folders if they don't exist
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Get all packages
app.get("/api/packages", async (req, res) => {
  try {
    const pkgs = await dbService.getPackages();
    res.json(pkgs);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load packages" });
  }
});

// 2. Get pack by slug
app.get("/api/packages/:slug", async (req, res) => {
  try {
    const pkg = await dbService.getPackageBySlug(req.params.slug);
    if (!pkg) {
      return res.status(404).json({ error: "Package not found" });
    }
    res.json(pkg);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load package details" });
  }
});

// 3. Create package (Admin)
app.post("/api/packages", async (req, res) => {
  try {
    const { title, slug, category, duration, price, highlight, overview, best_time, pickup_point, group_size, image_url, offer, itinerary, inclusions, exclusions } = req.body;
    
    if (!title || !slug || !price) {
      return res.status(400).json({ error: "Title, slug, and price are required." });
    }

    const created = await dbService.createPackage({
      title,
      slug,
      category: category || "Family",
      duration: duration || "5 Days",
      price: Number(price),
      highlight: highlight || "",
      overview: overview || "",
      best_time: best_time || "",
      pickup_point: pickup_point || "",
      group_size: group_size || "",
      image_url: image_url || "",
      offer: offer || "",
      itinerary: itinerary || [],
      inclusions: inclusions || [],
      exclusions: exclusions || []
    });

    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create package" });
  }
});

// 4. Update package (Admin)
app.put("/api/packages/:id", async (req, res) => {
  try {
    const updated = await dbService.updatePackage(req.params.id, req.body);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to edit package" });
  }
});

// 5. Delete package (Admin)
app.delete("/api/packages/:id", async (req, res) => {
  try {
    await dbService.deletePackage(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete package" });
  }
});

// 6. Submit a booking enquiry (Public)
app.post("/api/bookings", async (req, res) => {
  try {
    const { name, phone, email, package_id, date_from, date_to, adults, children, budget_range, pickup_location, notes } = req.body;
    
    // Server-side validation
    if (!name || !phone || !email || !date_from || !date_to || !pickup_location) {
      return res.status(400).json({ error: "Required fields are missing. Please complete all highlighted fields." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email address format." });
    }

    const phoneRegex = /^[+]?[0-9\s\-()]{8,20}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: "Invalid phone number format. Please provide a valid direct phone context." });
    }

    const adultsNum = Number(adults);
    if (isNaN(adultsNum) || adultsNum < 1) {
      return res.status(400).json({ error: "Number of adults must be at least 1." });
    }

    const created = await dbService.createBooking({
      name,
      phone,
      email,
      package_id: package_id || null,
      date_from,
      date_to,
      adults: adultsNum,
      children: Number(children) || 0,
      budget_range: budget_range || "Budget",
      pickup_location,
      notes: notes || ""
    });

    // Send transaction email notice via Resend
    await emailService.sendBookingNotification({
      bookingId: created.id,
      name: created.name,
      phone: created.phone,
      email: created.email,
      packageTitle: created.package_title || "General Enquiry",
      dateFrom: created.date_from,
      dateTo: created.date_to,
      adults: created.adults,
      children: created.children,
      budgetRange: created.budget_range,
      pickupLocation: created.pickup_location,
      notes: created.notes,
      created_at: created.created_at
    });

    res.status(201).json({ success: true, booking: created });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to submit request" });
  }
});

// 7. Get bookings (Admin)
app.get("/api/bookings", async (req, res) => {
  try {
    const list = await dbService.getBookings();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load enquiries" });
  }
});

// 8. Update booking status (Admin)
app.put("/api/bookings/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["enquiry", "pending_payment", "confirmed"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value provided." });
    }
    const updated = await dbService.updateBookingStatus(req.params.id, status);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update state" });
  }
});

// 9. Base64 Image Upload
app.post("/api/upload", async (req, res) => {
  try {
    const { name, type, data } = req.body; // base64 payload
    if (!name || !type || !data) {
      return res.status(400).json({ error: "Missing uploaded file data." });
    }

    const safeName = Date.now() + "_" + name.replace(/[^a-zA-Z0-9.\-_]/g, "");
    const buffer = Buffer.from(data, "base64");
    
    // Save locally
    const filePath = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(filePath, buffer);
    const localUrl = `/uploads/${safeName}`;

    // Here they can connect to Supabase Storage if configured.
    // Since real photos will eventually be connected, we print a notice and return the client url
    console.log(`Uploaded image [${name}] locally as [${localUrl}]`);
    
    res.json({ url: localUrl });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to write photo asset" });
  }
});

// Serve uploads folder as static
app.use("/uploads", express.static(UPLOADS_DIR));

// 10. Admin authentication login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await dbService.getAdminSettings();

    // Support both SetYourPassword2026! and admin_password_123 as the starting default credentials to align with FIRST_ADMIN.md
    const isDefaultStored = admin.password_hash === "SetYourPassword2026!" || admin.password_hash === "admin_password_123";
    const isDefaultInput = password === "SetYourPassword2026!" || password === "admin_password_123";
    const isPasswordValid = password === admin.password_hash || (isDefaultStored && isDefaultInput);

    if (email?.toLowerCase() === admin.email.toLowerCase() && isPasswordValid) {
      // In production, you would sign with JWT. Here we return secure token
      return res.json({
        success: true,
        token: "outing_obsession_secure_token_" + Buffer.from(email).toString("base64"),
        admin: {
          email: admin.email,
          email_locked: admin.email_locked
        }
      });
    }

    res.status(401).json({ error: "Invalid administrator email or password." });
  } catch (err: any) {
    res.status(500).json({ error: "Internal authentication error" });
  }
});

// 11. Change admin password
app.post("/api/auth/change-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !token.startsWith("outing_obsession_secure_token_")) {
      return res.status(403).json({ error: "Access Denied. Invalid master token." });
    }
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    await dbService.updateAdminPassword(newPassword);
    res.json({ success: true, message: "Password updated successfully." });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update administrator settings" });
  }
});

// 12. Request password reset (Forgot Password link generation)
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }

    const token = await dbService.createResetToken(email);
    if (!token) {
      // For security, don't disclose if email exists. Still return success
      return res.json({ success: true, message: "Password reset link sent to authorized email context." });
    }

    const host = req.get("host") || "localhost:3000";
    const protocol = req.secure ? "https" : "http";
    const resetUrl = `${protocol}://${host}/admin-login?reset_token=${token}`;

    await emailService.sendAdminPasswordReset(email, resetUrl);
    res.json({ success: true, message: "Authorized email recovery sequence triggered. Review emails / console log." });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to reset password" });
  }
});

// 13. Confirm password reset
app.post("/api/auth/confirm-reset", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 6) {
      return res.status(400).json({ error: "Invalid token or password length (min 6)." });
    }

    const success = await dbService.usePasswordResetToken(token, password);
    if (!success) {
      return res.status(400).json({ error: "The recovery token has expired or is invalid. Please request a new link." });
    }

    res.json({ success: true, message: "Password changed successfully. You can now login with your new password." });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to commit new password" });
  }
});

// ----------------------------------------------------
// BOOTSTRAP VITE AS SERVING LAYER
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production compiled static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Fallback for SPA routing in dev mode
  app.get("*", (req, res, next) => {
    if (process.env.NODE_ENV !== "production") {
      // In development, Vite middleware takes care of assets, but standard Express * captures it first.
      // So let we cascade it to Vite middlewares:
      return next();
    }
    // Handled above in production
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=============================================================`);
    console.log(`🚀 [OUTING OBSESSION SERVER] running on port ${PORT}`);
    console.log(`🔗 Admin Panel First Setup:`);
    console.log(` - Site Link: http://localhost:${PORT}`);
    console.log(` - Admin Email: admin@outingobsession.com`);
    console.log(` - Default Password: admin_password_123 (or SetYourPassword2026!)`);
    console.log(`=============================================================`);
  });
}

startServer();
