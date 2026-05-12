import express from "express";
import { supabase } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  if (!supabase) return res.json([]);

  const { data, error } = await supabase
    .from("team_match_record")
    .select("scorer_user_id, assist_user_id, team_id, match_id");
  if (error) return res.status(500).json({ error: error.message });

  const stats = new Map();
  const ensure = (userId) => {
    if (!stats.has(userId)) {
      stats.set(userId, { user_id: userId, goals: 0, assists: 0, matches: new Set(), teams: new Set() });
    }
    return stats.get(userId);
  };

  for (const record of data || []) {
    if (record.scorer_user_id) {
      const scorer = ensure(record.scorer_user_id);
      scorer.goals += 1;
      scorer.matches.add(record.match_id);
      scorer.teams.add(record.team_id);
    }

    if (record.assist_user_id) {
      const assister = ensure(record.assist_user_id);
      assister.assists += 1;
      assister.matches.add(record.match_id);
      assister.teams.add(record.team_id);
    }
  }

  res.json(
    Array.from(stats.values()).map((item) => ({
      user_id: item.user_id,
      goals: item.goals,
      assists: item.assists,
      matches: item.matches.size,
      teams: item.teams.size,
    }))
  );
});

export default router;
