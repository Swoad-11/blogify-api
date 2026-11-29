// Vercel serverless entry point. Local dev still uses src/server.js.
import mongoose from "mongoose";
import { config } from "../src/config.js";
import app from "../src/app.js";

// Reused across warm invocations so each request doesn't open a new connection.
let connection;

export default async function handler(req, res) {
  try {
    connection ??= mongoose.connect(config.mongoUri);
    await connection;
  } catch (err) {
    connection = undefined; // retry on the next request
    console.error("Could not connect to MongoDB:", err.message);
    res.writeHead(503, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Database unavailable", message: "Database unavailable" }));
  }
  return app(req, res);
}
