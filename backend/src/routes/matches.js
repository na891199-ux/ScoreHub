import express from "express";
import { supabase } from "../db.js";
import { fallbackMatches } from "../data.js";
import { assertExists, matchBelongsToTeam, userBelongsToTeam } from "./validation.js";

const router = express.Router();
let localMatches = [...fallbackMatches];

const toMatch = (match, squadCount = 0) => ({
  id: match.match_id,
  date: match.match_date,
  location: match.location,
  opponent: match.match_title,
  outcome: match.match_status,
  competition: match.max_team_count ? `${match.max_team_count} teams` : "Team Match",
  startTime: match.start_time,
  maxTeamCount: match.max_team_count,
  team: match.team_id,
  createdBy: match.created_by,
  squadCount,
  hasSquads: squadCount > 0,
});

const toMatchPayload = (match) => ({
  ...(match.id ? { match_id: match.id } : {}),
  team_id: match.team,
  match_title: match.opponent || match.match_title || "Team match",
  match_date: match.date,
  start_time: match.start_time || "00:00",
  location: match.location,
  match_status: match.outcome || match.match_status || "scheduled",
  max_team_count: match.max_team_count || 2,
  created_by: match.created_by,
});

const createTempMatchCreator = async (teamId) => {
  const timestamp = Date.now();
  const { data: user, error: userError } = await supabase
    .from("users_info")
    .insert([{
      email: `temp-match-${timestamp}@scorehub.local`,
      name: "임시 경기 생성자",
      nickname: "임시 경기 생성자",
      speed: 5,
      passing: 5,
      shooting: 5,
      movement: 5,
      teamwork: 5,
      physical: 5,
      dna_type: "밸런스형",
      is_active: true,
    }])
    .select()
    .single();
  if (userError) throw userError;

  const { error: memberError } = await supabase.from("team_members").insert([{
    team_id: teamId,
    user_id: user.user_id,
    role: "운영진",
    member_status: "활동",
    memo: "경기 생성용 임시 유저",
  }]);
  if (memberError) throw memberError;
  return user.user_id;
};

const resolveMatchCreator = async (teamId, requestedUserId) => {
  if (requestedUserId) return requestedUserId;

  const { data, error } = await supabase
    .from("team_members")
    .select("user_id")
    .eq("team_id", teamId)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.user_id || createTempMatchCreator(teamId);
};

router.get("/", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase.from("team_match").select("*").order("match_date", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });

    const matchIds = (data || []).map((match) => match.match_id);
    const squadCounts = new Map();
    if (matchIds.length) {
      const { data: squadRows, error: squadError } = await supabase
        .from("team_match_squad")
        .select("match_id")
        .in("match_id", matchIds);
      if (squadError) return res.status(500).json({ error: squadError.message });

      for (const row of squadRows || []) {
        squadCounts.set(row.match_id, (squadCounts.get(row.match_id) || 0) + 1);
      }
    }

    return res.json((data || []).map((match) => toMatch(match, squadCounts.get(match.match_id) || 0)));
  }
  return res.json(localMatches);
});

router.get("/:id/squads", async (req, res) => {
  if (!supabase) return res.json([]);

  const { data, error } = await supabase
    .from("team_match_squad")
    .select("squad_id, match_id, team_id, user_id, squad_no, generation_type, created_by")
    .eq("match_id", req.params.id)
    .order("squad_no", { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  return res.json(data || []);
});

router.post("/", async (req, res) => {
  const payload = req.body;
  if (supabase) {
    try {
      const matchPayload = toMatchPayload(payload);
      if (!matchPayload.team_id || !matchPayload.match_date || !matchPayload.start_time || !matchPayload.location) {
        return res.status(400).json({ error: "경기 생성에는 팀, 경기일, 시작 시간, 장소가 필요합니다." });
      }
      matchPayload.created_by = await resolveMatchCreator(matchPayload.team_id, matchPayload.created_by);

      const validationError =
        (await assertExists(supabase, "team_info", "team_id", matchPayload.team_id, "team_id")) ||
        (await assertExists(supabase, "users_info", "user_id", matchPayload.created_by, "created_by"));
      if (validationError) return res.status(400).json({ error: validationError });

      if (!(await userBelongsToTeam(supabase, matchPayload.created_by, matchPayload.team_id))) {
        return res.status(400).json({ error: "created_by is not a member of team_id." });
      }

      const { data, error } = await supabase.from("team_match").insert([matchPayload]).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(toMatch(data));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  localMatches = [payload, ...localMatches];
  return res.status(201).json(payload);
});

router.put("/:id/squads", async (req, res) => {
  if (!supabase) return res.status(503).json({ error: "Supabase is not configured." });

  try {
    const matchId = req.params.id;
    const {
      team_id: teamId,
      created_by: requestedCreator,
      generation_type: generationType = "manual",
      squads = {},
    } = req.body;
    if (!matchId || !teamId) {
      return res.status(400).json({ error: "match_id and team_id are required." });
    }

    const validationError =
      (await assertExists(supabase, "team_match", "match_id", matchId, "match_id")) ||
      (await assertExists(supabase, "team_info", "team_id", teamId, "team_id"));
    if (validationError) return res.status(400).json({ error: validationError });

    if (!(await matchBelongsToTeam(supabase, matchId, teamId))) {
      return res.status(400).json({ error: "match_id does not belong to team_id." });
    }

    const createdBy = await resolveMatchCreator(teamId, requestedCreator);
    const creatorError = await assertExists(supabase, "users_info", "user_id", createdBy, "created_by");
    if (creatorError) return res.status(400).json({ error: creatorError });

    const rows = Object.entries(squads).flatMap(([squadNo, members]) =>
      (members || []).map((member) => ({
        match_id: matchId,
        team_id: teamId,
        user_id: member.id || member.user_id,
        squad_no: squadNo,
        generation_type: generationType,
        created_by: createdBy,
      }))
    );

    for (const row of rows) {
      if (!row.user_id) return res.status(400).json({ error: "Every squad member requires user_id." });
      const memberError =
        (await assertExists(supabase, "users_info", "user_id", row.user_id, "user_id")) ||
        (!(await userBelongsToTeam(supabase, row.user_id, teamId)) ? "user_id is not a member of team_id." : null);
      if (memberError) return res.status(400).json({ error: memberError });
    }

    const { error: deleteError } = await supabase.from("team_match_squad").delete().eq("match_id", matchId);
    if (deleteError) return res.status(500).json({ error: deleteError.message });

    if (!rows.length) return res.json([]);

    const { data, error } = await supabase.from("team_match_squad").insert(rows).select();
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data || []);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
