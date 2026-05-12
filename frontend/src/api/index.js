const API_BASE = "/api";

const jsonFetch = async (url, options = {}) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = body?.error || body?.message || response.statusText;
    throw new Error(message || "API 호출에 실패했습니다.");
  }
  return response.json();
};

export const getPlayers = () => jsonFetch(`${API_BASE}/players`);
export const createPlayer = (payload) =>
  jsonFetch(`${API_BASE}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
export const savePlayers = (payload) =>
  jsonFetch(`${API_BASE}/players`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const getTeams = () => jsonFetch(`${API_BASE}/teams`);
export const createTeam = (payload) =>
  jsonFetch(`${API_BASE}/teams`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const getMatches = () => jsonFetch(`${API_BASE}/matches`);
export const saveMatch = (payload) =>
  jsonFetch(`${API_BASE}/matches`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
export const saveMatchSquads = (matchId, payload) =>
  jsonFetch(`${API_BASE}/matches/${matchId}/squads`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
export const getMatchSquads = (matchId) => jsonFetch(`${API_BASE}/matches/${matchId}/squads`);

export const getMatchVotes = (matchId) => jsonFetch(`${API_BASE}/match-votes?match_id=${encodeURIComponent(matchId)}`);
export const saveMatchVote = (payload) => {
  const method = payload.vote_id || payload.voteId ? "PUT" : "POST";
  const voteId = payload.vote_id || payload.voteId;
  const endpoint = voteId ? `${API_BASE}/match-votes/${voteId}` : `${API_BASE}/match-votes`;
  return jsonFetch(endpoint, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const getRecords = () => jsonFetch(`${API_BASE}/records`);
export const saveRecord = (payload) => {
  const method = payload.id ? "PUT" : "POST";
  const endpoint = payload.id ? `${API_BASE}/records/${payload.id}` : `${API_BASE}/records`;
  return jsonFetch(endpoint, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
