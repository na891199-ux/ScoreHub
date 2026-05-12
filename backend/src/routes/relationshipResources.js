import express from "express";
import { supabase } from "../db.js";
import {
  assertExists,
  duplicateExists,
  matchBelongsToTeam,
  requiredFields,
  userBelongsToTeam,
} from "./validation.js";

const createListRouter = ({
  table,
  idColumn,
  orderColumn = "created_at",
  mapRow = (row) => row,
  validateCreate,
  validateUpdate,
}) => {
  const router = express.Router();

  router.get("/", async (req, res) => {
    if (!supabase) return res.json([]);

    let query = supabase.from(table).select("*");
    for (const [key, value] of Object.entries(req.query)) {
      query = query.eq(key, value);
    }

    if (orderColumn) {
      query = query.order(orderColumn, { ascending: false });
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.json((data || []).map(mapRow));
  });

  router.post("/", async (req, res) => {
    if (!supabase) return res.status(503).json({ error: "Supabase is not configured." });

    try {
      if (validateCreate) {
        const validationError = await validateCreate(req.body);
        if (validationError) return res.status(400).json({ error: validationError });
      }

      const { data, error } = await supabase.from(table).insert([req.body]).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(mapRow(data));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  });

  router.put("/:id", async (req, res) => {
    if (!supabase) return res.status(503).json({ error: "Supabase is not configured." });

    try {
      if (validateUpdate) {
        const validationError = await validateUpdate(req.body, req.params.id);
        if (validationError) return res.status(400).json({ error: validationError });
      }

      const { data, error } = await supabase
        .from(table)
        .update(req.body)
        .eq(idColumn, req.params.id)
        .select()
        .single();
      if (error) return res.status(500).json({ error: error.message });
      return res.json(mapRow(data));
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  });

  return router;
};

const validateUserTeam = async (payload) => {
  const missing = requiredFields(payload, ["team_id", "user_id"]);
  if (missing) return missing;

  return (
    (await assertExists(supabase, "team_info", "team_id", payload.team_id, "team_id")) ||
    (await assertExists(supabase, "users_info", "user_id", payload.user_id, "user_id"))
  );
};

const validateMatchUserTeam = async (payload) => {
  const missing = requiredFields(payload, ["match_id", "team_id", "user_id"]);
  if (missing) return missing;

  const existsError =
    (await assertExists(supabase, "team_match", "match_id", payload.match_id, "match_id")) ||
    (await assertExists(supabase, "team_info", "team_id", payload.team_id, "team_id")) ||
    (await assertExists(supabase, "users_info", "user_id", payload.user_id, "user_id"));
  if (existsError) return existsError;

  if (!(await matchBelongsToTeam(supabase, payload.match_id, payload.team_id))) {
    return "match_id does not belong to team_id.";
  }
  if (!(await userBelongsToTeam(supabase, payload.user_id, payload.team_id))) {
    return "user_id is not a member of team_id.";
  }

  return null;
};

export const joinRequestsRouter = createListRouter({
  table: "team_joinregist",
  idColumn: "join_request_id",
  validateCreate: async (payload) => {
    const baseError = await validateUserTeam(payload);
    if (baseError) return baseError;
    if (await userBelongsToTeam(supabase, payload.user_id, payload.team_id)) {
      return "user_id is already a member of team_id.";
    }
    return null;
  },
});

export const matchVotesRouter = createListRouter({
  table: "team_match_vote",
  idColumn: "vote_id",
  validateCreate: async (payload) => {
    const baseError = await validateMatchUserTeam(payload);
    if (baseError) return baseError;
    if (await duplicateExists(supabase, "team_match_vote", { match_id: payload.match_id, user_id: payload.user_id })) {
      return "A vote already exists for this match_id and user_id.";
    }
    return null;
  },
});

export const matchSquadsRouter = createListRouter({
  table: "team_match_squad",
  idColumn: "squad_id",
  validateCreate: async (payload) => {
    const missing = requiredFields(payload, ["squad_no", "generation_type", "created_by"]);
    if (missing) return missing;

    const baseError = await validateMatchUserTeam(payload);
    if (baseError) return baseError;

    const creatorError = await assertExists(supabase, "users_info", "user_id", payload.created_by, "created_by");
    if (creatorError) return creatorError;

    if (await duplicateExists(supabase, "team_match_squad", { match_id: payload.match_id, user_id: payload.user_id })) {
      return "user_id is already assigned to this match_id.";
    }
    return null;
  },
});

export const matchQuartersRouter = createListRouter({
  table: "team_match_quarter",
  idColumn: "quarter_id",
  validateCreate: async (payload) => {
    const missing = requiredFields(payload, ["match_id", "quarter_no"]);
    if (missing) return missing;

    const matchError = await assertExists(supabase, "team_match", "match_id", payload.match_id, "match_id");
    if (matchError) return matchError;

    if (await duplicateExists(supabase, "team_match_quarter", { match_id: payload.match_id, quarter_no: payload.quarter_no })) {
      return "quarter_no is already saved for this match_id.";
    }
    return null;
  },
});

export const statHistoryRouter = createListRouter({
  table: "team_stat_history",
  idColumn: "stat_history_id",
  validateCreate: async (payload) => {
    const missing = requiredFields(payload, [
      "target_user_id",
      "evaluator_user_id",
      "team_id",
      "speed",
      "passing",
      "shooting",
      "movement",
      "teamwork",
      "physical",
      "dna_type",
    ]);
    if (missing) return missing;

    return (
      (await assertExists(supabase, "users_info", "user_id", payload.target_user_id, "target_user_id")) ||
      (await assertExists(supabase, "users_info", "user_id", payload.evaluator_user_id, "evaluator_user_id")) ||
      (await assertExists(supabase, "team_info", "team_id", payload.team_id, "team_id"))
    );
  },
});

export const teamNoticesRouter = createListRouter({
  table: "team_notice",
  idColumn: "notice_id",
  validateCreate: async (payload) => {
    const missing = requiredFields(payload, ["team_id", "author_user_id", "title", "content"]);
    if (missing) return missing;

    return (
      (await assertExists(supabase, "team_info", "team_id", payload.team_id, "team_id")) ||
      (await assertExists(supabase, "users_info", "user_id", payload.author_user_id, "author_user_id"))
    );
  },
});

export const systemNoticesRouter = createListRouter({
  table: "system_notice",
  idColumn: "system_notice_id",
  validateCreate: async (payload) => {
    const missing = requiredFields(payload, ["admin_user_id", "title", "content"]);
    if (missing) return missing;

    return assertExists(supabase, "users_info", "user_id", payload.admin_user_id, "admin_user_id");
  },
});
