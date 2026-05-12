import express from "express";
import { supabase } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  if (!supabase) return res.json([]);

  const { data, error } = await supabase
    .from("scores")
    .select("id, player_name, score, created_at")
    .order("score", { ascending: false })
    .limit(20);

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "점수를 가져오는 중 오류가 발생했습니다." });
  }

  return res.json(data);
});

router.post("/", async (req, res) => {
  if (!supabase) return res.status(503).json({ error: "Supabase is not configured." });

  const { player_name, score } = req.body;

  if (!player_name || typeof score !== "number") {
    return res.status(400).json({ error: "player_name과 score를 모두 제공해야 합니다." });
  }

  const { data, error } = await supabase
    .from("scores")
    .insert({ player_name, score })
    .select("id, player_name, score, created_at")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "점수 등록 중 오류가 발생했습니다." });
  }

  return res.status(201).json(data);
});

export default router;
