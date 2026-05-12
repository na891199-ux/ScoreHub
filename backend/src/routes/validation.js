export const requiredFields = (payload, fields) => {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === "");
  return missing.length ? `Missing required fields: ${missing.join(", ")}` : null;
};

export const rowExists = async (supabase, table, column, value) => {
  if (!value) return false;
  const { data, error } = await supabase.from(table).select(column).eq(column, value).maybeSingle();
  if (error) throw error;
  return Boolean(data);
};

export const assertExists = async (supabase, table, column, value, label = column) => {
  const exists = await rowExists(supabase, table, column, value);
  return exists ? null : `${label} does not exist.`;
};

export const getSingle = async (supabase, table, select, filters) => {
  let query = supabase.from(table).select(select);
  for (const [column, value] of Object.entries(filters)) {
    query = query.eq(column, value);
  }

  const { data, error } = await query.limit(1).maybeSingle();
  if (error) throw error;
  return data;
};

export const userBelongsToTeam = async (supabase, userId, teamId) => {
  return Boolean(
    await getSingle(supabase, "team_members", "team_member_id", {
      user_id: userId,
      team_id: teamId,
    })
  );
};

export const matchBelongsToTeam = async (supabase, matchId, teamId) => {
  return Boolean(
    await getSingle(supabase, "team_match", "match_id", {
      match_id: matchId,
      team_id: teamId,
    })
  );
};

export const userAssignedToMatch = async (supabase, matchId, userId, squadNo) => {
  const filters = {
    match_id: matchId,
    user_id: userId,
  };
  if (squadNo) filters.squad_no = squadNo;

  return Boolean(await getSingle(supabase, "team_match_squad", "squad_id", filters));
};

export const duplicateExists = async (supabase, table, filters) => {
  return Boolean(await getSingle(supabase, table, "*", filters));
};
