import express from "express";
import { randomUUID } from "crypto";
import { supabase } from "../db.js";
import { fallbackRecords } from "../data.js";
import { assertExists, matchBelongsToTeam, userAssignedToMatch } from "./validation.js";

const router = express.Router();
let localRecords = [...fallbackRecords];

const toRecord = (record) => ({
  id: record.record_id,
  title: record.scorer_user_id ? `Goal by ${record.scorer_user_id}` : `Quarter ${record.quarter_no} record`,
  score: record.score_team_c === null || record.score_team_c === undefined
    ? `${record.score_team_a ?? 0}-${record.score_team_b ?? 0}`
    : `${record.score_team_a ?? 0}-${record.score_team_b ?? 0}-${record.score_team_c ?? 0}`,
  date: record.created_at,
  category: record.assist_user_id ? "Assist" : "Goal",
  team: record.team_id,
  match: record.match_id,
  quarterNo: record.quarter_no,
  matchTeamCode: record.match_team_code,
  scorerUserId: record.scorer_user_id,
  assistUserId: record.assist_user_id,
  scoreTeamA: record.score_team_a ?? 0,
  scoreTeamB: record.score_team_b ?? 0,
  scoreTeamC: record.score_team_c ?? null,
  recordOrder: record.record_order,
  recordTimeSeconds: record.record_time_seconds ?? null,
});

const toRecordPayload = (record) => ({
  ...(record.id ? { record_id: record.id } : {}),
  match_id: record.match,
  team_id: record.team,
  quarter_no: record.quarter_no || 1,
  match_team_code: record.match_team_code || "A",
  scorer_user_id: record.scorer_user_id,
  assist_user_id: record.assist_user_id || null,
  score_team_a: record.score_team_a ?? 0,
  score_team_b: record.score_team_b ?? 0,
  score_team_c: record.score_team_c ?? null,
  record_order: record.record_order || 1,
  record_time_seconds: record.record_time_seconds ?? record.recordTimeSeconds ?? null,
  created_by: record.created_by,
});

const validateRecordPayload = async (recordPayload) => {
  if (!recordPayload.match_id || !recordPayload.team_id || !recordPayload.scorer_user_id || !recordPayload.created_by) {
    return "team_match_record requires match, team, scorer_user_id, and created_by.";
  }

  const existsError =
    (await assertExists(supabase, "team_match", "match_id", recordPayload.match_id, "match_id")) ||
    (await assertExists(supabase, "team_info", "team_id", recordPayload.team_id, "team_id")) ||
    (await assertExists(supabase, "users_info", "user_id", recordPayload.scorer_user_id, "scorer_user_id")) ||
    (await assertExists(supabase, "users_info", "user_id", recordPayload.created_by, "created_by"));
  if (existsError) return existsError;

  if (recordPayload.assist_user_id) {
    const assistError = await assertExists(supabase, "users_info", "user_id", recordPayload.assist_user_id, "assist_user_id");
    if (assistError) return assistError;
  }

  if (!(await matchBelongsToTeam(supabase, recordPayload.match_id, recordPayload.team_id))) {
    return "match_id does not belong to team_id.";
  }

  if (!(await userAssignedToMatch(supabase, recordPayload.match_id, recordPayload.scorer_user_id, recordPayload.match_team_code))) {
    return "scorer_user_id is not assigned to match_team_code for this match_id.";
  }

  if (recordPayload.assist_user_id && !(await userAssignedToMatch(supabase, recordPayload.match_id, recordPayload.assist_user_id))) {
    return "assist_user_id is not assigned to this match_id.";
  }

  return null;
};

router.get("/", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase.from("team_match_record").select("*").order("created_at", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json((data || []).map(toRecord));
  }
  res.json(localRecords);
});

router.post("/", async (req, res) => {
  const payload = req.body;
  if (supabase) {
    try {
      const recordPayload = {
        ...toRecordPayload(payload),
        record_id: payload.id || randomUUID(),
      };
      const validationError = await validateRecordPayload(recordPayload);
      if (validationError) return res.status(400).json({ error: validationError });

      const { data, error } = await supabase.from("team_match_record").insert([recordPayload]).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(toRecord(data));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  localRecords = [payload, ...localRecords];
  res.status(201).json(payload);
});

router.put("/:id", async (req, res) => {
  const payload = req.body;
  const { id } = req.params;
  if (supabase) {
    try {
      const { record_id, ...recordPayload } = toRecordPayload({ ...payload, id });
      const validationError = await validateRecordPayload(recordPayload);
      if (validationError) return res.status(400).json({ error: validationError });

      const { data, error } = await supabase
        .from("team_match_record")
        .update(recordPayload)
        .eq("record_id", id)
        .select()
        .single();
      if (error) return res.status(500).json({ error: error.message });
      return res.json(toRecord(data));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  localRecords = localRecords.map((record) => (record.id === id ? payload : record));
  const updated = localRecords.find((record) => record.id === id);
  res.json(updated || payload);
});

export default router;
