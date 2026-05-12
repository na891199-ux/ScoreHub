import express from "express";
import { supabase } from "../db.js";
import { fallbackPlayers } from "../data.js";

const router = express.Router();
let localPlayers = [...fallbackPlayers];

const toPlayer = (user, membership) => ({
  id: user.user_id,
  name: user.nickname || user.name,
  dna: user.dna_type,
  team: membership?.team_id || null,
  role: membership?.role || null,
  status: membership?.member_status || null,
  stats: {
    speed: Number(user.speed ?? 0),
    finishing: Number(user.shooting ?? 0),
    passing: Number(user.passing ?? 0),
    positioning: Number(user.movement ?? 0),
    teamwork: Number(user.teamwork ?? 0),
    physical: Number(user.physical ?? 0),
  },
});

const toUserUpdate = (player) => ({
  ...(player.email ? { email: player.email } : {}),
  ...(player.name ? { name: player.name, nickname: player.nickname || player.name } : {}),
  speed: Number(player.stats?.speed ?? 0),
  passing: Number(player.stats?.passing ?? 0),
  shooting: Number(player.stats?.finishing ?? 0),
  movement: Number(player.stats?.positioning ?? 0),
  teamwork: Number(player.stats?.teamwork ?? 0),
  physical: Number(player.stats?.physical ?? 0),
  dna_type: player.dna,
  is_active: player.is_active ?? true,
});

const toUserInsert = (player) => {
  const timestamp = Date.now();
  return {
    email: player.email || `temp-user-${timestamp}@scorehub.local`,
    name: player.name || "임시 유저",
    nickname: player.nickname || player.name || "임시 유저",
    speed: Number(player.stats?.speed ?? 5),
    passing: Number(player.stats?.passing ?? 5),
    shooting: Number(player.stats?.finishing ?? 5),
    movement: Number(player.stats?.positioning ?? 5),
    teamwork: Number(player.stats?.teamwork ?? 5),
    physical: Number(player.stats?.physical ?? 5),
    dna_type: player.dna || "밸런스형",
    is_active: true,
  };
};

router.get("/", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase
      .from("users_info")
      .select("user_id, name, nickname, speed, passing, shooting, movement, teamwork, physical, dna_type, is_active")
      .eq("is_active", true);
    if (error) return res.status(500).json({ error: error.message });

    const { data: memberships, error: membershipError } = await supabase
      .from("team_members")
      .select("user_id, team_id, role, member_status");
    if (membershipError) return res.status(500).json({ error: membershipError.message });

    const usersById = new Map((data || []).map((user) => [user.user_id, user]));
    const players = (memberships || [])
      .filter((membership) => usersById.has(membership.user_id))
      .map((membership) => toPlayer(usersById.get(membership.user_id), membership));
    const usersWithoutTeam = (data || [])
      .filter((user) => !(memberships || []).some((membership) => membership.user_id === user.user_id))
      .map((user) => toPlayer(user, null));

    return res.json([...players, ...usersWithoutTeam]);
  }

  return res.json(localPlayers);
});

router.put("/", async (req, res) => {
  const payload = req.body;
  if (supabase) {
    const players = Array.isArray(payload) ? payload : [payload];
    if (players.some((player) => !player.id)) {
      return res.status(400).json({ error: "users_info update requires player id." });
    }

    for (const player of players) {
      const { error } = await supabase.from("users_info").update(toUserUpdate(player)).eq("user_id", player.id);
      if (error) return res.status(500).json({ error: error.message });
    }

    return res.json(players);
  }

  localPlayers = Array.isArray(payload) ? payload : localPlayers.map((player) => (player.id === payload.id ? payload : player));
  return res.json(Array.isArray(payload) ? localPlayers : payload);
});

router.post("/", async (req, res) => {
  const payload = req.body;
  if (supabase) {
    try {
      const { data, error } = await supabase.from("users_info").insert([toUserInsert(payload)]).select().single();
      if (error) return res.status(500).json({ error: error.message });

      let membership = null;
      const teamId = payload.team || payload.team_id;
      if (teamId) {
        const { data: membershipData, error: membershipError } = await supabase
          .from("team_members")
          .insert([{
            team_id: teamId,
            user_id: data.user_id,
            role: payload.role || "일반회원",
            member_status: payload.status || "활동",
            memo: payload.memo || "임시 유저",
          }])
          .select()
          .single();
        if (membershipError) return res.status(500).json({ error: membershipError.message });
        membership = membershipData;
      }

      return res.status(201).json(toPlayer(data, membership));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  const player = { id: Date.now(), ...payload };
  localPlayers = [player, ...localPlayers];
  return res.status(201).json(player);
});

export default router;
