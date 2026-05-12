import { useCallback, useEffect, useState } from "react";
import {
  createPlayer,
  createTeam,
  getMatches,
  getMatchVotes,
  getMatchSquads,
  getPlayers,
  getRecords,
  getTeams,
  saveMatch,
  saveMatchVote,
  saveMatchSquads,
  savePlayers,
  saveRecord,
} from "../api";

const useScoreHub = () => {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [playerData, teamData, matchData, recordData] = await Promise.all([
        getPlayers(),
        getTeams(),
        getMatches(),
        getRecords(),
      ]);
      setPlayers(playerData || []);
      setTeams(teamData || []);
      setMatches(matchData || []);
      setRecords(recordData || []);
    } catch (err) {
      setError(err.message || "데이터를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updatePlayers = async (newPlayers) => {
    setPlayers(newPlayers);
    try {
      await savePlayers(newPlayers);
    } catch (err) {
      setError(err.message || "플레이어 저장에 실패했습니다.");
    }
  };

  const addPlayer = async (payload) => {
    const saved = await createPlayer(payload);
    setPlayers((prev) => [saved, ...(prev || [])]);
    return saved;
  };

  const addTeam = async (payload) => {
    const saved = await createTeam(payload);
    setTeams((prev) => [saved, ...(prev || [])]);
    return saved;
  };

  const createMatch = async (matchPayload) => {
    const saved = await saveMatch(matchPayload);
    setMatches((prev) => [saved, ...(prev || [])]);
    return saved;
  };

  const updateMatchSquads = async (matchId, payload) => saveMatchSquads(matchId, payload);

  const loadMatchSquads = async (matchId) => getMatchSquads(matchId);

  const loadMatchVotes = async (matchId) => getMatchVotes(matchId);

  const storeMatchVote = async (payload) => saveMatchVote(payload);

  const storeRecord = async (recordPayload) => {
    const saved = await saveRecord(recordPayload);
    setRecords((prev) => {
      const index = (prev || []).findIndex((item) => item.id === saved.id);
      if (index !== -1) {
        const next = [...prev];
        next[index] = saved;
        return next;
      }
      return [saved, ...(prev || [])];
    });
    return saved;
  };

  return {
    players,
    teams,
    matches,
    records,
    loading,
    error,
    refresh,
    updatePlayers,
    addPlayer,
    addTeam,
    createMatch,
    updateMatchSquads,
    loadMatchSquads,
    loadMatchVotes,
    storeMatchVote,
    storeRecord,
  };
};

export default useScoreHub;
