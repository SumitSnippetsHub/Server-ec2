import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import dotenv from "dotenv";
import { client } from "@repo/db";

// ESM replacement for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env so Prisma can read DATABASE_URL
dotenv.config({
  path: path.resolve(__dirname, "../../../.env"),
});

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Hi there demo");
});

app.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await client.user.create({
      data: {
        username,
        password,
      },
    });

    res.json({
      message: "Signup successful",
      id: user.id,
    });
  } catch (err) {
    console.error("Signup failed:", err);
    res.status(500).json({ error: "Signup failed" });
  }
});

// Global error handler
app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
);

const PORT = 3002;

async function start() {
  try {
    if (!process.env.DATABASE_URL) {
      console.error("DATABASE_URL is not set. Ensure .env is loaded.");
      process.exit(1);
    }

    await client.$connect();

    app.listen(PORT, () => {
      console.log(`HTTP server listening on ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
