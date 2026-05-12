import express from "express";
import { supabase } from "../db.js";

const router = express.Router();

const toTeam = (team, memberCount = 0) => ({
  id: team.team_id,
  name: team.team_name,
  location: team.region || "",
  members: memberCount,
  logo: team.team_logo_url,
  description: team.description,
  leader: team.leader_user_id,
  level: team.team_level,
  inviteCode: team.invite_code,
});

const createTempUser = async (name = "임시 리더") => {
  const timestamp = Date.now();
  const { data, error } = await supabase
    .from("users_info")
    .insert([{
      email: `temp-leader-${timestamp}@scorehub.local`,
      name,
      nickname: name,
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
  if (error) throw error;
  return data;
};

router.get("/", async (req, res) => {
  if (!supabase) {
    return res.json([]);
  }

  const { data, error } = await supabase
    .from("team_info")
    .select("team_id, team_name, team_logo_url, description, region, leader_user_id, team_level, invite_code, is_active")
    .eq("is_active", true);
  if (error) return res.status(500).json({ error: error.message });

  const { data: members, error: memberError } = await supabase
    .from("team_members")
    .select("team_id, member_status");
  if (memberError) return res.status(500).json({ error: memberError.message });

  const memberCounts = new Map();
  for (const member of members || []) {
    if (member.member_status === "탈퇴") continue;
    memberCounts.set(member.team_id, (memberCounts.get(member.team_id) || 0) + 1);
  }

  return res.json((data || []).map((team) => toTeam(team, memberCounts.get(team.team_id) || 0)));
});

router.post("/", async (req, res) => {
  if (!supabase) return res.status(503).json({ error: "Supabase is not configured." });

  try {
    const payload = req.body;
    const teamName = payload.name || payload.team_name;
    if (!teamName) return res.status(400).json({ error: "팀 이름이 필요합니다." });

    const leaderUserId =
      payload.leaderUserId ||
      payload.leader_user_id ||
      (await createTempUser(`${teamName} 리더`)).user_id;
    const { data, error } = await supabase
      .from("team_info")
      .insert([{
        team_name: teamName,
        team_logo_url: payload.logo || payload.team_logo_url || null,
        description: payload.description || null,
        region: payload.location || payload.region || "",
        leader_user_id: leaderUserId,
        team_level: payload.level || payload.team_level || 1,
        invite_code: payload.inviteCode || payload.invite_code || `TEAM-${Date.now().toString(36).toUpperCase()}`,
        is_active: true,
      }])
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });

    const { error: membershipError } = await supabase.from("team_members").insert([{
      team_id: data.team_id,
      user_id: leaderUserId,
      role: "운영진",
      member_status: "활동",
      memo: "팀 생성 시 자동 등록",
    }]);
    if (membershipError) return res.status(500).json({ error: membershipError.message });

    return res.status(201).json(toTeam(data, 1));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
