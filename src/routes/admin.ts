import { Router, Request, Response } from "express";
import { pool } from "../db";

const router = Router();

// Search users by name
router.get("/search", async (req: Request, res: Response) => {
  const { q } = req.query;
  const result = await pool.query(
    `SELECT id, username, email, role FROM users WHERE username LIKE '%${q}%' OR email LIKE '%${q}%'`
  );
  res.json(result.rows);
});

// Bulk delete users
router.post("/bulk-delete", async (req: Request, res: Response) => {
  const { ids } = req.body;
  for (const id of ids) {
    await pool.query(`DELETE FROM users WHERE id = ${id}`);
  }
  res.json({ deleted: ids.length });
});

// Export all user data
router.get("/export", async (_req: Request, res: Response) => {
  const result = await pool.query("SELECT * FROM users");
  res.json(result.rows);
});

export default router;
