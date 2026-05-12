import React, { useEffect, useState } from "react";
import useScoreHub from "../hooks/useScoreHub";

const INITIAL_PLAYERS = [
  { id: 1, name: "Henry", dna: "공격형", team: "raon", stats: { speed: 8.5, finishing: 9.0, passing: 7.5, positioning: 8.0, teamwork: 9.5, physical: 8.5 } },
  { id: 2, name: "김우섭", dna: "메이커", team: "raon", stats: { speed: 7.0, finishing: 6.5, passing: 9.0, positioning: 9.0, teamwork: 8.0, physical: 7.0 } },
  { id: 3, name: "이강인", dna: "메이커", team: "raon", stats: { speed: 8.0, finishing: 7.5, passing: 9.5, positioning: 8.5, teamwork: 8.0, physical: 6.5 } },
  { id: 4, name: "박지성", dna: "밸런스형", team: "raon", stats: { speed: 8.5, finishing: 7.0, passing: 8.5, positioning: 9.5, teamwork: 10.0, physical: 9.0 } },
  { id: 5, name: "김민재", dna: "피지컬형", team: "raon", stats: { speed: 9.0, finishing: 5.0, passing: 7.5, positioning: 9.5, teamwork: 8.5, physical: 10.0 } },
  { id: 6, name: "손흥민", dna: "공격형", team: "raon", stats: { speed: 9.5, finishing: 10.0, passing: 8.0, positioning: 9.0, teamwork: 8.0, physical: 7.5 } },
  { id: 7, name: "황희찬", dna: "피지컬형", team: "raon", stats: { speed: 9.0, finishing: 8.0, passing: 7.0, positioning: 8.5, teamwork: 7.5, physical: 9.5 } },
  { id: 8, name: "백승호", dna: "메이커", team: "raon", stats: { speed: 7.5, finishing: 7.5, passing: 9.0, positioning: 8.5, teamwork: 9.0, physical: 7.5 } },
  { id: 9, name: "김영권", dna: "수비형", team: "raon", stats: { speed: 7.0, finishing: 6.0, passing: 8.5, positioning: 9.0, teamwork: 9.0, physical: 8.0 } },
  { id: 10, name: "이재성", dna: "밸런스형", team: "suwon", stats: { speed: 8.0, finishing: 7.5, passing: 8.5, positioning: 9.0, teamwork: 9.5, physical: 7.5 } },
  { id: 11, name: "조규성", dna: "피지컬형", team: "suwon", stats: { speed: 7.5, finishing: 8.5, passing: 7.0, positioning: 9.0, teamwork: 8.5, physical: 9.5 } },
  { id: 12, name: "설영우", dna: "밸런스형", team: "suwon", stats: { speed: 8.5, finishing: 6.5, passing: 8.0, positioning: 8.5, teamwork: 9.0, physical: 8.0 } },
  { id: 13, name: "정우영", dna: "수비형", team: "suwon", stats: { speed: 7.0, finishing: 6.5, passing: 8.0, positioning: 8.5, teamwork: 9.0, physical: 9.0 } },
  { id: 14, name: "황인범", dna: "메이커", team: "suwon", stats: { speed: 8.0, finishing: 7.5, passing: 9.5, positioning: 8.5, teamwork: 9.0, physical: 8.0 } },
  { id: 15, name: "오현규", dna: "공격형", team: "suwon", stats: { speed: 8.5, finishing: 8.5, passing: 6.5, positioning: 8.0, teamwork: 8.0, physical: 9.5 } },
  { id: 16, name: "정현준", dna: "공격형", team: "suwon", stats: { speed: 9.0, finishing: 7.5, passing: 7.5, positioning: 8.0, teamwork: 7.5, physical: 7.0 } },
  { id: 17, name: "임현우", dna: "메이커", team: "suwon", stats: { speed: 8.0, finishing: 7.5, passing: 9.0, positioning: 8.5, teamwork: 9.0, physical: 7.5 } },
  { id: 18, name: "김서환", dna: "피지컬형", team: "suwon", stats: { speed: 8.5, finishing: 6.0, passing: 7.5, positioning: 8.5, teamwork: 8.5, physical: 9.0 } },
];

const sampleRecords = [
  {
    id: "r1",
    title: "Henry Goal Contribution",
    score: "+12",
    date: "2026-04-18",
    category: "Goal",
    team: "raon",
  },
  {
    id: "r2",
    title: "Mina Assist",
    score: "+8",
    date: "2026-04-11",
    category: "Assist",
    team: "raon",
  },
  {
    id: "r3",
    title: "Sojin Clean Sheet",
    score: "+15",
    date: "2026-04-07",
    category: "Goalkeeping",
    team: "suwon",
  },
];

const statKeys = ["speed", "finishing", "passing", "positioning", "teamwork", "physical"];
const teamCodes = ["A", "B", "C"];
const voteOptions = [
  { value: "participate", label: "참여" },
  { value: "absent", label: "불참" },
  { value: "pending", label: "보류" },
  { value: "injured", label: "부상" },
];

const getAverageStat = (stats = {}) => {
  const total = statKeys.reduce((sum, key) => sum + Number(stats[key] || 0), 0);
  return Number((total / statKeys.length).toFixed(1));
};

const getTeamTotal = (members = []) =>
  Number(members.reduce((sum, member) => sum + getAverageStat(member.stats), 0).toFixed(1));

const createEmptySquads = () => ({ A: [], B: [], C: [] });

const getSquadSpread = (squads, codes) => {
  const totals = codes.map((code) => getTeamTotal(squads[code]));
  return Math.max(...totals) - Math.min(...totals);
};

const getMemberDna = (member) => member.dna || member.dnaType || "Unknown";

const getDnaSpread = (squads, codes) => {
  const dnaTypes = new Set(codes.flatMap((code) => squads[code].map(getMemberDna)));

  return [...dnaTypes].reduce((spread, dna) => {
    const counts = codes.map((code) => squads[code].filter((member) => getMemberDna(member) === dna).length);
    return spread + Math.max(...counts) - Math.min(...counts);
  }, 0);
};

const getBalanceScore = (squads, codes) => getSquadSpread(squads, codes) + getDnaSpread(squads, codes) * 0.35;

const getTargetSquadSizes = (memberCount, codes) => {
  const baseSize = Math.floor(memberCount / codes.length);
  const extraCount = memberCount % codes.length;

  return codes.reduce((sizes, code, index) => ({
    ...sizes,
    [code]: baseSize + (index < extraCount ? 1 : 0),
  }), {});
};

const getSeededRandom = (seed) => {
  const value = Math.sin(seed) * 10000;
  return value - Math.floor(value);
};

const getSeedFromId = (id) =>
  String(id || "").split("").reduce((total, char, index) => total + char.charCodeAt(0) * (index + 1), 0);

const shuffleBySeed = (items, seed) => {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(getSeededRandom(seed + index * 17) * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }
  return next;
};

const getSquadSignature = (squads, codes) =>
  codes.map((code) => squads[code].map((member) => String(member.id)).sort().join(",")).join("|");

const pickBalancedSquadCode = (squads, codes, member, targetSizes = null, seed = 0) => {
  const candidates = targetSizes
    ? codes.filter((code) => squads[code].length < targetSizes[code])
    : codes;
  const orderedCandidates = shuffleBySeed(candidates, seed + getSeedFromId(member.id));

  return orderedCandidates.reduce((bestCode, code) => {
    const projectedSquads = {
      ...squads,
      [code]: [...squads[code], member],
    };
    const bestProjectedSquads = {
      ...squads,
      [bestCode]: [...squads[bestCode], member],
    };

    const countGap = squads[code].length - squads[bestCode].length;
    if (!targetSizes && countGap !== 0) return countGap < 0 ? code : bestCode;

    const score = getBalanceScore(projectedSquads, codes);
    const bestScore = getBalanceScore(bestProjectedSquads, codes);
    if (score !== bestScore) return score < bestScore ? code : bestCode;

    const dnaSpread = getDnaSpread(projectedSquads, codes);
    const bestDnaSpread = getDnaSpread(bestProjectedSquads, codes);
    if (dnaSpread !== bestDnaSpread) return dnaSpread < bestDnaSpread ? code : bestCode;

    const total = getTeamTotal(projectedSquads[code]);
    const bestTotal = getTeamTotal(bestProjectedSquads[bestCode]);
    if (total !== bestTotal) return total < bestTotal ? code : bestCode;

    return squads[code].length < squads[bestCode].length ? code : bestCode;
  }, orderedCandidates[0]);
};

const distributeByBalance = (baseSquads, members, codes, targetSizes = null, seed = 0) => {
  const squads = {
    ...createEmptySquads(),
    ...codes.reduce((next, code) => ({ ...next, [code]: [...baseSquads[code]] }), {}),
  };
  const sortedMembers = shuffleBySeed(members, seed)
    .sort((a, b) => getAverageStat(b.stats) - getAverageStat(a.stats));

  for (const [index, member] of sortedMembers.entries()) {
    const targetCode = pickBalancedSquadCode(squads, codes, member, targetSizes, seed + index * 31);
    squads[targetCode] = [...squads[targetCode], member];
  }

  return squads;
};

const generateBalancedSquads = (members, codes, currentSquads, seed) => {
  const targetSizes = getTargetSquadSizes(members.length, codes);
  const currentSignature = getSquadSignature(currentSquads, codes);

  const candidates = Array.from({ length: 24 }, (_, index) => {
    const squads = distributeByBalance(createEmptySquads(), members, codes, targetSizes, seed + index * 101);
    return {
      squads,
      signature: getSquadSignature(squads, codes),
      score: getBalanceScore(squads, codes),
      spread: getSquadSpread(squads, codes),
      dnaSpread: getDnaSpread(squads, codes),
    };
  }).sort((a, b) => a.score - b.score || a.dnaSpread - b.dnaSpread || a.spread - b.spread);

  return candidates.find((candidate) => candidate.signature !== currentSignature)?.squads || candidates[0]?.squads || currentSquads;
};

const getDateInputValue = () => {
  const now = new Date();
  const offsetDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
};

const formatTimer = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
};

const getRecordQuarter = (record) => Number(record.quarterNo ?? record.quarter_no ?? 1);
const getRecordOrder = (record) => Number(record.recordOrder ?? record.record_order ?? 0);
const getRecordTimeSeconds = (record) => {
  const value = record.recordTimeSeconds ?? record.record_time_seconds;
  return value === null || value === undefined ? null : Number(value);
};

const sortMatchRecords = (records = []) =>
  [...records].sort((a, b) => {
    const quarterGap = getRecordQuarter(a) - getRecordQuarter(b);
    if (quarterGap !== 0) return quarterGap;

    const orderGap = getRecordOrder(a) - getRecordOrder(b);
    if (orderGap !== 0) return orderGap;

    return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
  });

const App = () => {
  const {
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
  } = useScoreHub();
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [memberList, setMemberList] = useState(INITIAL_PLAYERS);
  const [selectedMemberId, setSelectedMemberId] = useState(INITIAL_PLAYERS[0].id);
  const [editingMember, setEditingMember] = useState(null);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchTeamCount, setMatchTeamCount] = useState(2);
  const [activeSquadCode, setActiveSquadCode] = useState("A");
  const [matchSquads, setMatchSquads] = useState({ A: [], B: [], C: [] });
  const [squadGenerationType, setSquadGenerationType] = useState("manual");
  const [balanceSeed, setBalanceSeed] = useState(0);
  const [matchVotesByMatch, setMatchVotesByMatch] = useState({});
  const [votingMatch, setVotingMatch] = useState(null);
  const [voteDrafts, setVoteDrafts] = useState({});
  const [voteMessage, setVoteMessage] = useState("");
  const [isSavingVotes, setIsSavingVotes] = useState(false);
  const [selectedRecordMatch, setSelectedRecordMatch] = useState(null);
  const [recordSquads, setRecordSquads] = useState({ A: [], B: [], C: [] });
  const [recordScores, setRecordScores] = useState({ A: 0, B: 0, C: 0 });
  const [recordQuarter, setRecordQuarter] = useState(1);
  const [recordTimerSeconds, setRecordTimerSeconds] = useState(600);
  const [isRecordTimerRunning, setIsRecordTimerRunning] = useState(false);
  const [pendingGoalCode, setPendingGoalCode] = useState(null);
  const [goalRecordStep, setGoalRecordStep] = useState("scorer");
  const [goalScorerId, setGoalScorerId] = useState("");
  const [assistUserId, setAssistUserId] = useState("");
  const [recordMessage, setRecordMessage] = useState("");
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [isSavingSquads, setIsSavingSquads] = useState(false);
  const [squadSaveMessage, setSquadSaveMessage] = useState("");
  const [matchDraft, setMatchDraft] = useState({
    date: getDateInputValue(),
    startTime: "20:00",
    title: "",
    location: "",
  });
  const [matchFormError, setMatchFormError] = useState("");

  const currentUser =
    players.find((player) => player.name === "Henry") ||
    players[0] ||
    {
      name: "Henry",
      stats: {
        speed: 8.5,
        finishing: 9.2,
        passing: 7.8,
        positioning: 8.0,
        teamwork: 9.5,
        physical: 8.8,
      },
    };

  const handleTeamSelect = (team) => {
    setSelectedTeam(team);
    setActiveTab("dashboard");
  };

  const effectivePlayers = players.length ? players : memberList;
  const effectiveTeams = teams;
  const effectiveMatches = matches;
  const effectiveRecords = records.length ? records : sampleRecords;

  const teamMembers = selectedTeam
    ? effectivePlayers.filter((player) => player.team === selectedTeam.id)
    : [];

  const getVoteId = (vote) => vote.vote_id || vote.voteId;
  const getVoteUserId = (vote) => vote.user_id || vote.userId;
  const getVoteStatus = (vote) => vote.vote_status || vote.voteStatus || vote.status || "pending";
  const getVotesForMatch = (matchId) => matchVotesByMatch[String(matchId)] || [];

  const selectedMatchVotes = selectedMatch ? getVotesForMatch(selectedMatch.id) : [];
  const participantIds = new Set(
    selectedMatchVotes
      .filter((vote) => getVoteStatus(vote) === "participate")
      .map((vote) => String(getVoteUserId(vote)))
  );
  const squadCandidateMembers = selectedMatch
    ? teamMembers.filter((member) => participantIds.has(String(member.id)))
    : teamMembers;

  useEffect(() => {
    if (selectedTeam && teamMembers.length) {
      setSelectedMemberId((current) =>
        teamMembers.some((member) => member.id === current)
          ? current
          : teamMembers[0].id
      );
    }
  }, [selectedTeam, teamMembers]);

  useEffect(() => {
    if (!isRecordTimerRunning) return undefined;

    const timerId = window.setInterval(() => {
      setRecordTimerSeconds((seconds) => {
        if (seconds <= 1) {
          setIsRecordTimerRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRecordTimerRunning]);

  const updateEditingStat = (statKey, value) => {
    setEditingMember((member) => ({
      ...member,
      stats: {
        ...member.stats,
        [statKey]: Number(value),
      },
    }));
  };

  const handleSaveMember = async () => {
    if (!editingMember) return;

    if (players.length) {
      const nextPlayers = effectivePlayers.map((player) =>
        player.id === editingMember.id && player.team === editingMember.team ? editingMember : player
      );
      await updatePlayers(nextPlayers);
      await refresh();
    } else {
      setMemberList((prev) => prev.map((member) => (member.id === editingMember.id ? editingMember : member)));
    }

    setEditingMember(null);
  };

  const teamMatches = selectedTeam
    ? effectiveMatches.filter((match) => match.team === selectedTeam.id)
    : [];

  const teamRecords = selectedTeam
    ? effectiveRecords.filter((record) => record.team === selectedTeam.id)
    : [];

  const visibleTeamCodes = teamCodes.slice(0, matchTeamCount);
  const assignedMemberIds = new Set(visibleTeamCodes.flatMap((code) => matchSquads[code].map((member) => member.id)));
  const waitingMembers = squadCandidateMembers.filter((member) => !assignedMemberIds.has(member.id));
  const selectedRecordCodes = selectedRecordMatch
    ? teamCodes.slice(0, Number(selectedRecordMatch.maxTeamCount || selectedRecordMatch.teamCount || 2) === 3 ? 3 : 2)
    : [];
  const selectedRecordLogs = selectedRecordMatch
    ? sortMatchRecords(teamRecords.filter((record) => record.match === selectedRecordMatch.id))
    : [];

  const hydrateSquads = (squadRows = []) => {
    const memberById = new Map(teamMembers.map((member) => [String(member.id), member]));
    return squadRows.reduce((squads, row) => {
      const code = row.squad_no || row.squadNo;
      const member = memberById.get(String(row.user_id || row.userId));
      if (code && member && squads[code]) {
        squads[code] = [...squads[code], member];
      }
      return squads;
    }, createEmptySquads());
  };

  const getRecordScoresForMatch = (match, codes) => {
    const matchRecords = sortMatchRecords(teamRecords.filter((record) => record.match === match.id));
    const latestRecord = matchRecords[matchRecords.length - 1];
    return {
      A: latestRecord?.scoreTeamA ?? 0,
      B: latestRecord?.scoreTeamB ?? 0,
      C: codes.includes("C") ? latestRecord?.scoreTeamC ?? 0 : 0,
    };
  };

  const getRecordResumeStateForMatch = (match, codes) => {
    const matchRecords = sortMatchRecords(teamRecords.filter((record) => record.match === match.id));
    const latestRecord = matchRecords[matchRecords.length - 1];
    const savedTimerSeconds = latestRecord ? getRecordTimeSeconds(latestRecord) : null;

    return {
      quarter: latestRecord ? getRecordQuarter(latestRecord) : 1,
      scores: {
        A: latestRecord?.scoreTeamA ?? 0,
        B: latestRecord?.scoreTeamB ?? 0,
        C: codes.includes("C") ? latestRecord?.scoreTeamC ?? 0 : 0,
      },
      timerSeconds: Number.isFinite(savedTimerSeconds) ? savedTimerSeconds : 600,
    };
  };

  const getRecordMemberName = (memberId) =>
    teamMembers.find((member) => String(member.id) === String(memberId))?.name || "Unknown";

  const cacheMatchVotes = (matchId, votes) => {
    setMatchVotesByMatch((current) => ({ ...current, [String(matchId)]: votes || [] }));
  };

  const openVotePopup = async (match) => {
    setVotingMatch(match);
    setVoteMessage("");
    setVoteDrafts({});

    try {
      const votes = await loadMatchVotes(match.id);
      cacheMatchVotes(match.id, votes);
      const drafts = {};
      for (const vote of votes || []) {
        drafts[String(getVoteUserId(vote))] = getVoteStatus(vote);
      }
      setVoteDrafts(drafts);
    } catch (err) {
      setVoteMessage(err.message || "Votes could not be loaded.");
    }
  };

  const openMatchSetup = async (match) => {
    const inferredCount = Number(match.maxTeamCount || match.teamCount || (String(match.competition || "").includes("3") ? 3 : 2));
    setSelectedMatch(match);
    setMatchTeamCount(inferredCount === 3 ? 3 : 2);
    setActiveSquadCode("A");
    setMatchSquads({ A: [], B: [], C: [] });
    setSquadGenerationType("manual");
    setSquadSaveMessage("");

    try {
      const [savedSquads, votes] = await Promise.all([
        loadMatchSquads(match.id),
        loadMatchVotes(match.id),
      ]);
      cacheMatchVotes(match.id, votes);
      if (savedSquads.length) {
        const votedParticipantIds = new Set(
          (votes || [])
            .filter((vote) => getVoteStatus(vote) === "participate")
            .map((vote) => String(getVoteUserId(vote)))
        );
        const hydratedSquads = hydrateSquads(savedSquads);
        setMatchSquads(
          codes.reduce((next, code) => ({
            ...next,
            [code]: hydratedSquads[code].filter((member) => votedParticipantIds.has(String(member.id))),
          }), createEmptySquads())
        );
        setSquadGenerationType(savedSquads[0]?.generation_type || "manual");
      }
    } catch (err) {
      setSquadSaveMessage(err.message || "Saved squads could not be loaded.");
    }
  };

  const openRecordMatch = async (match) => {
    const inferredCount = Number(match.maxTeamCount || match.teamCount || (String(match.competition || "").includes("3") ? 3 : 2));
    const codes = teamCodes.slice(0, inferredCount === 3 ? 3 : 2);
    setRecordMessage("");
    setSelectedRecordMatch(match);
    const resumeState = getRecordResumeStateForMatch(match, codes);
    setRecordQuarter(resumeState.quarter);
    setRecordTimerSeconds(resumeState.timerSeconds);
    setIsRecordTimerRunning(false);
    setPendingGoalCode(null);

    try {
      const savedSquads = await loadMatchSquads(match.id);
      const hydratedSquads = hydrateSquads(savedSquads);
      setRecordSquads(hydratedSquads);
      setGoalScorerId("");
      setAssistUserId("");
      setRecordScores(resumeState.scores);
    } catch (err) {
      setRecordMessage(err.message || "Saved squads could not be loaded.");
    }
  };

  const openMatchCreateModal = () => {
    const defaultTitle = selectedTeam?.name ? `${selectedTeam.name} 경기` : "";
    setMatchDraft({
      date: getDateInputValue(),
      startTime: "20:00",
      title: defaultTitle,
      location: selectedTeam?.location || "",
    });
    setMatchFormError("");
    setIsMatchModalOpen(true);
  };

  const updateMatchDraft = (field, value) => {
    setMatchDraft((current) => ({ ...current, [field]: value }));
  };

  const handleCreateMatch = async (event) => {
    event.preventDefault();
    const title = matchDraft.title.trim();
    const location = matchDraft.location.trim();

    if (!matchDraft.date || !matchDraft.startTime || !title || !location) {
      setMatchFormError("날짜, 시간, 매치명, 장소를 모두 입력해주세요.");
      return;
    }

    const matchPayload = {
      date: matchDraft.date,
      start_time: matchDraft.startTime,
      location,
      match_title: title,
      max_team_count: 2,
      team: selectedTeam?.id,
    };

    if (!selectedTeam?.id) {
      setMatchFormError("팀을 먼저 선택해주세요.");
      return;
    }

    try {
      const saved = await createMatch(matchPayload);
      await refresh();
      setIsMatchModalOpen(false);
      window.alert("경기가 생성되었습니다.");
      openMatchSetup(saved);
    } catch (err) {
      setMatchFormError(err.message || "경기 저장에 실패했습니다.");
    }
  };

  const handleCreateTeam = async () => {
    const name = window.prompt("새 팀 이름을 입력하세요.", "새 풋살팀");
    if (!name) return;
    const location = window.prompt("활동 지역을 입력하세요.", "미정") || "";
    const saved = await addTeam({ name, location });
    await refresh();
    setSelectedTeam(saved);
  };

  const handleCreateTempPlayer = async () => {
    if (!selectedTeam?.id) return;
    const name = window.prompt("임시 유저 이름을 입력하세요.", "임시 유저");
    if (!name) return;

    if (String(selectedTeam.id).startsWith("raon") || String(selectedTeam.id).startsWith("suwon")) {
      const localPlayer = {
        id: Date.now(),
        name,
        dna: "밸런스형",
        team: selectedTeam.id,
        stats: { speed: 5, finishing: 5, passing: 5, positioning: 5, teamwork: 5, physical: 5 },
      };
      setMemberList((prev) => [localPlayer, ...prev]);
      return;
    }

    await addPlayer({
      name,
      dna: "밸런스형",
      team: selectedTeam.id,
      stats: { speed: 5, finishing: 5, passing: 5, positioning: 5, teamwork: 5, physical: 5 },
    });
    await refresh();
  };

  const setTeamCount = (count) => {
    setMatchTeamCount(count);
    setActiveSquadCode((current) => (count === 2 && current === "C" ? "A" : current));
    if (count === 2) {
      setMatchSquads((current) => ({ A: current.A, B: current.B, C: [] }));
    }
  };

  const updateVoteDraft = (memberId, status) => {
    setVoteDrafts((current) => ({ ...current, [String(memberId)]: status }));
  };

  const handleSaveVotes = async () => {
    if (!votingMatch?.id || !selectedTeam?.id) return;

    setIsSavingVotes(true);
    setVoteMessage("");

    try {
      const existingVotes = getVotesForMatch(votingMatch.id);
      const existingByUser = new Map(existingVotes.map((vote) => [String(getVoteUserId(vote)), vote]));
      const savedVotes = [];

      for (const member of teamMembers) {
        const status = voteDrafts[String(member.id)];
        if (!status) continue;

        const existingVote = existingByUser.get(String(member.id));
        const payload = {
          ...(existingVote ? { vote_id: getVoteId(existingVote) } : {}),
          match_id: votingMatch.id,
          team_id: selectedTeam.id,
          user_id: member.id,
          vote_status: status,
        };
        savedVotes.push(await storeMatchVote(payload));
      }

      const mergedVotes = [
        ...savedVotes,
        ...existingVotes.filter((vote) => !voteDrafts[String(getVoteUserId(vote))]),
      ];
      cacheMatchVotes(votingMatch.id, mergedVotes);
      setVoteMessage("투표가 저장되었습니다.");
      setVotingMatch(null);
    } catch (err) {
      setVoteMessage(err.message || "투표 저장에 실패했습니다.");
    } finally {
      setIsSavingVotes(false);
    }
  };

  const assignMemberToSquad = (member) => {
    setMatchSquads((current) => {
      const next = {
        A: current.A.filter((item) => item.id !== member.id),
        B: current.B.filter((item) => item.id !== member.id),
        C: current.C.filter((item) => item.id !== member.id),
      };
      next[activeSquadCode] = [...next[activeSquadCode], member];
      return next;
    });
    setSquadGenerationType("manual");
  };

  const moveSquadMemberToWait = (member) => {
    setMatchSquads((current) => ({
      A: current.A.filter((item) => item.id !== member.id),
      B: current.B.filter((item) => item.id !== member.id),
      C: current.C.filter((item) => item.id !== member.id),
    }));
    setSquadGenerationType("manual");
  };

  const autoBalanceSquads = () => {
    const codes = teamCodes.slice(0, matchTeamCount);

    setBalanceSeed((seed) => {
      const nextSeed = seed + 1;
      setMatchSquads((current) => {
        const visibleSquads = {
          ...createEmptySquads(),
          ...codes.reduce((next, code) => ({ ...next, [code]: [...current[code]] }), {}),
        };
        return generateBalancedSquads(squadCandidateMembers, codes, visibleSquads, nextSeed);
      });
      return nextSeed;
    });
    setSquadGenerationType("auto");
    setActiveSquadCode(codes[0]);
  };

  const handleSaveSquads = async () => {
    if (!selectedMatch?.id || !selectedTeam?.id) return;

    setIsSavingSquads(true);
    setSquadSaveMessage("");

    try {
      await updateMatchSquads(selectedMatch.id, {
        team_id: selectedTeam.id,
        created_by: selectedMatch.createdBy,
        generation_type: squadGenerationType,
        squads: matchSquads,
      });
      await refresh();
      setSelectedMatch((match) => match ? ({
        ...match,
        hasSquads: true,
        squadCount: visibleTeamCodes.reduce((count, code) => count + matchSquads[code].length, 0),
      }) : match);
      setSquadSaveMessage("스쿼드가 저장되었습니다.");
    } catch (err) {
      setSquadSaveMessage(err.message || "스쿼드 저장에 실패했습니다.");
    } finally {
      setIsSavingSquads(false);
    }
  };

  const adjustRecordTimerMinutes = (delta) => {
    setRecordTimerSeconds((seconds) => Math.max(60, Math.min(60 * 30, seconds + delta * 60)));
  };

  const finishRecordQuarter = () => {
    setRecordQuarter((quarter) => quarter + 1);
    setRecordScores({ A: 0, B: 0, C: 0 });
    setRecordTimerSeconds(600);
    setIsRecordTimerRunning(false);
  };

  const openGoalPopup = (code) => {
    const firstMemberId = recordSquads[code][0]?.id || "";
    setPendingGoalCode(code);
    setGoalRecordStep("scorer");
    setGoalScorerId(firstMemberId);
    setAssistUserId("");
    setRecordMessage("");
  };

  const saveGoalRecord = async (assistOverride = assistUserId) => {
    if (!selectedRecordMatch || !selectedTeam?.id || !pendingGoalCode || isSavingRecord) return;

    if (!goalScorerId) {
      setRecordMessage(`Team ${pendingGoalCode} scorer is required.`);
      return;
    }

    const nextScores = {
      ...recordScores,
      [pendingGoalCode]: recordScores[pendingGoalCode] + 1,
    };
    const selectedAssistId = assistOverride && String(assistOverride) !== String(goalScorerId)
      ? assistOverride
      : null;

    setIsSavingRecord(true);
    setRecordMessage("");
    try {
      await storeRecord({
        match: selectedRecordMatch.id,
        team: selectedTeam.id,
        quarter_no: recordQuarter,
        match_team_code: pendingGoalCode,
        scorer_user_id: goalScorerId,
        assist_user_id: selectedAssistId,
        score_team_a: nextScores.A,
        score_team_b: nextScores.B,
        score_team_c: selectedRecordCodes.includes("C") ? nextScores.C : null,
        record_order: Math.max(0, ...selectedRecordLogs.map(getRecordOrder)) + 1,
        record_time_seconds: recordTimerSeconds,
        created_by: selectedRecordMatch.createdBy || goalScorerId,
      });
      setRecordScores(nextScores);
      setPendingGoalCode(null);
      setGoalRecordStep("scorer");
      setGoalScorerId("");
      setAssistUserId("");
      setRecordMessage("Goal record saved.");
      await refresh();
    } catch (err) {
      setRecordMessage(err.message || "Goal record could not be saved.");
    } finally {
      setIsSavingRecord(false);
    }
  };

  const renderTeamContent = () => {
    switch (activeTab) {
      case "members":
        return (
          <section className="player-database">
            <div className="player-database-header">
              <div>
                <h2>
                  PLAYER <em>DATABASE</em>
                </h2>
                <p>TOTAL {teamMembers.length} MEMBERS ACTIVE</p>
              </div>
              <button type="button" className="new-player-button" onClick={handleCreateTempPlayer}>+ NEW PLAYER</button>
            </div>

            <div className="player-list">
              {teamMembers.length === 0 ? (
                <div className="empty-player-row">No players registered.</div>
              ) : (
                teamMembers.map((member) => (
                  <article key={`${member.team || "none"}-${member.id}`} className="player-row">
                    <div className="player-average">
                      <span>AVG</span>
                      <strong>{getAverageStat(member.stats).toFixed(1)}</strong>
                    </div>
                    <div className="player-name-block">
                      <strong>{member.name}</strong>
                      <span>{member.dna}</span>
                    </div>
                    <button type="button" className="player-manage-button" onClick={() => setEditingMember(member)}>
                      관리
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        );
      case "members-legacy":
        return (
          <div className="members-layout">
            <section className="team-summary-card members-list-card">
              <span>Members</span>
              <ul className="member-list">
                {teamMembers.length === 0 ? (
                  <li>등록된 멤버가 없습니다.</li>
                ) : (
                  teamMembers.map((member) => (
                    <li
                      key={member.id}
                      className={member.id === selectedMemberId ? "active" : ""}
                      onClick={() => setSelectedMemberId(member.id)}
                    >
                      <div>
                        <strong>{member.name}</strong>
                        <p>{member.dna}</p>
                      </div>
                      <span>{member.dna}</span>
                    </li>
                  ))
                )}
              </ul>
            </section>

            <section className="team-summary-card member-detail-card">
              <span>Member Stats</span>
              {selectedMember ? (
                <>
                  <div className="member-detail-header">
                    <div>
                      <h2>{selectedMember.name}</h2>
                      <p>{selectedMember.dna}</p>
                    </div>
                    <span className="member-team-tag">{selectedTeam.name}</span>
                  </div>

                  <div className="member-stats-grid">
                    {Object.entries(selectedMember.stats).map(([key, value]) => (
                      <div key={key} className="member-stat-row">
                        <div className="member-stat-labels">
                          <span>{key}</span>
                          <strong>{value.toFixed(1)}</strong>
                        </div>
                        <div className="stat-bar-shell">
                          <div
                            className="stat-bar-fill"
                            style={{ width: `${Math.min(100, (value / 10) * 100)}%` }}
                          />
                        </div>
                        <div className="stat-control-row">
                          <button onClick={() => handleStatChange(selectedMember.id, key, -0.5)}>-</button>
                          <button onClick={() => handleStatChange(selectedMember.id, key, 0.5)}>+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p>선택된 팀원이 없습니다.</p>
              )}
            </section>
          </div>
        );
      case "matches":
        if (selectedRecordMatch) {
          return (
            <section className="record-control">
              <div className="record-topbar">
                <div>
                  <span>{selectedRecordMatch.date} {selectedRecordMatch.startTime || ""}</span>
                  <h2>{selectedRecordMatch.location || selectedRecordMatch.opponent}</h2>
                </div>
                <button type="button" onClick={() => setSelectedRecordMatch(null)}>EXIT</button>
              </div>

              <div className="record-clock-panel">
                <div className="quarter-stepper">
                  <button type="button" onClick={() => adjustRecordTimerMinutes(1)}>▲</button>
                  <button type="button" onClick={() => adjustRecordTimerMinutes(-1)}>▼</button>
                </div>
                <strong>{formatTimer(recordTimerSeconds)}</strong>
                <button
                  type="button"
                  className="record-start-button"
                  onClick={() => setIsRecordTimerRunning((running) => !running)}
                >
                  {isRecordTimerRunning ? "PAUSE" : "START"}
                </button>
                <button
                  type="button"
                  className="record-reset-button"
                  onClick={() => {
                    setRecordTimerSeconds(600);
                    setIsRecordTimerRunning(false);
                  }}
                >
                  RESET
                </button>
              </div>

              <div className="record-live-strip">
                <strong>LIVE Q{recordQuarter}</strong>
                <span>Fixed {selectedRecordCodes.join(" vs ")} Matchup</span>
              </div>

              <div className={`record-score-board teams-${selectedRecordCodes.length}`}>
                {selectedRecordCodes.map((code) => (
                  <section key={code} className="record-team-panel">
                    <span>TEAM {code}</span>
                    <strong>{recordScores[code]}</strong>
                    <button type="button" onClick={() => openGoalPopup(code)} disabled={isSavingRecord}>
                      GOAL +
                    </button>
                  </section>
                ))}
              </div>

              <div className="record-actions">
                <button type="button" onClick={finishRecordQuarter}>
                  FINISH QUARTER
                </button>
                <button type="button" className="finish-match-button" onClick={() => setSelectedRecordMatch(null)}>
                  FINISH MATCH & SAVE
                </button>
              </div>

              {recordMessage && <p className="record-message">{recordMessage}</p>}

              <section className="record-log-panel">
                <h3>QUARTER LOG HISTORY</h3>
                {selectedRecordLogs.length === 0 ? (
                  <p>No goal records yet.</p>
                ) : (
                  <ul>
                    {selectedRecordLogs.map((record) => (
                      <li key={record.id}>
                        <span>
                          Q{record.quarterNo || 1} · TEAM {record.matchTeamCode || "A"} · {getRecordMemberName(record.scorerUserId)}
                          {Number.isFinite(getRecordTimeSeconds(record)) ? ` @ ${formatTimer(getRecordTimeSeconds(record))}` : ""}
                          {record.assistUserId ? ` / AST ${getRecordMemberName(record.assistUserId)}` : " / NO AST"}
                        </span>
                        <strong>{record.score}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </section>
          );
        }

        if (selectedMatch) {
          return (
            <section className="match-setup">
              <div className="match-setup-header">
                <button type="button" onClick={() => setSelectedMatch(null)}>BACK</button>
                <div>
                  <span>{selectedMatch.date} {selectedMatch.startTime || ""}</span>
                  <h2>{selectedMatch.location || selectedMatch.opponent}</h2>
                </div>
                <div className="team-count-toggle">
                  {[2, 3].map((count) => (
                    <button
                      key={count}
                      type="button"
                      className={matchTeamCount === count ? "active" : ""}
                      onClick={() => setTeamCount(count)}
                    >
                      {count}T
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="save-squad-button"
                  onClick={handleSaveSquads}
                  disabled={isSavingSquads}
                >
                  {isSavingSquads ? "SAVING" : "SAVE SQUAD"}
                </button>
              </div>
              {squadSaveMessage && <p className="squad-save-message">{squadSaveMessage}</p>}

              <div className={`match-board teams-${matchTeamCount}`}>
                <aside className="waiting-panel">
                  <div className="waiting-header">
                    <span>JOIN ({squadCandidateMembers.length}) / WAIT ({waitingMembers.length})</span>
                    <button type="button" onClick={autoBalanceSquads} disabled={squadCandidateMembers.length === 0}>Auto Balance</button>
                  </div>
                  <div className="waiting-list">
                    {squadCandidateMembers.length === 0 ? (
                      <p className="vote-empty-message">참여 투표한 인원이 없습니다.</p>
                    ) : (
                      waitingMembers.map((member) => (
                        <button key={member.id} type="button" className="mini-player-card" onClick={() => assignMemberToSquad(member)}>
                          <strong>{member.name}</strong>
                          <span>{member.dna}</span>
                          <em>{getAverageStat(member.stats).toFixed(1)}</em>
                        </button>
                      ))
                    )}
                  </div>
                </aside>

                {visibleTeamCodes.map((code) => {
                  const squadMembers = matchSquads[code];
                  const isActive = activeSquadCode === code;
                  return (
                    <section
                      key={code}
                      className={`squad-column ${isActive ? "active" : ""}`}
                      onClick={() => setActiveSquadCode(code)}
                    >
                      <div className="squad-header">
                        <div>
                          <h3>TEAM {code}</h3>
                          <span>{squadMembers.length} PLAYERS</span>
                        </div>
                        <div>
                          <span>TOTAL AVG</span>
                          <strong>{getTeamTotal(squadMembers).toFixed(1)}</strong>
                        </div>
                      </div>
                      <div className="squad-list">
                        {squadMembers.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            className="mini-player-card"
                            onClick={(event) => {
                              event.stopPropagation();
                              moveSquadMemberToWait(member);
                            }}
                          >
                            <strong>{member.name}</strong>
                            <span>{member.dna}</span>
                            <em>{getAverageStat(member.stats).toFixed(1)}</em>
                          </button>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </section>
          );
        }

        return (
          <section className="match-history">
            <div className="match-history-header">
              <div>
                <h2>
                  MATCH <em>HISTORY</em>
                </h2>
                <p>SELECT A MATCH TO SETUP TEAMS</p>
              </div>
              <button type="button" className="new-match-button" onClick={openMatchCreateModal}>+ NEW MATCH</button>
            </div>
            <div className="match-history-list">
              {teamMatches.length === 0 ? (
                <div className="empty-player-row">No matches registered.</div>
              ) : (
                teamMatches.map((match) => (
                  <article key={match.id} className="match-history-row">
                    <div>
                      <p><strong>{match.date}</strong> {match.startTime || ""}</p>
                      <h3>{match.location || match.opponent}</h3>
                    </div>
                    <div className="match-row-actions">
                      <span>{match.hasSquads ? `${match.squadCount} SAVED` : `${getVotesForMatch(match.id).filter((vote) => getVoteStatus(vote) === "participate").length} JOIN`}</span>
                      <button type="button" onClick={() => openVotePopup(match)}>VOTE</button>
                      <button type="button" onClick={() => openMatchSetup(match)}>SQUAD</button>
                      {match.hasSquads && (
                        <button type="button" className="record-button" onClick={() => openRecordMatch(match)}>
                          RECORD
                        </button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        );
      case "matches-legacy":
        return (
          <section className="team-summary-card board-card">
            <span>Matches</span>
            {teamMatches.length === 0 ? (
              <p>이 팀과 관련된 경기 기록이 없습니다.</p>
            ) : (
              <ul>
                {teamMatches.map((match) => (
                  <li key={match.id}>
                    <div>
                      <strong>{match.opponent}</strong>
                      <p>{match.location} · {match.date}</p>
                    </div>
                    <span>{match.outcome}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      case "records":
        return (
          <section className="team-summary-card board-card">
            <span>Records</span>
            {teamRecords.length === 0 ? (
              <p>등록된 기록이 없습니다.</p>
            ) : (
              <ul>
                {teamRecords.map((record) => (
                  <li key={record.id}>
                    <div>
                      <strong>{record.title}</strong>
                      <p>{record.category} · {record.date}</p>
                    </div>
                    <span>{record.score}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      default:
        return (
          <>
            <section className="team-dashboard-card">
              <div>
                <p className="position-tag">Team Dashboard</p>
                <h1>{selectedTeam.name}</h1>
                <p className="team-subtitle">{selectedTeam.location} · {selectedTeam.members} Players</p>
              </div>
              <div className="team-header-stats">
                <div>
                  <span>Players</span>
                  <strong>{selectedTeam.members}</strong>
                </div>
                <div>
                  <span>Matches</span>
                  <strong>{teamMatches.length}</strong>
                </div>
              </div>
            </section>

            <div className="team-details-grid">
              <section className="team-summary-card">
                <span>Recent Team Matches</span>
                {teamMatches.length === 0 ? (
                  <p>현재 팀과 연결된 경기가 없습니다.</p>
                ) : (
                  <ul>
                    {teamMatches.slice(0, 5).map((match) => (
                      <li key={match.id}>{match.location} ({match.date})</li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="team-summary-card">
                <span>전체 기록</span>
                <div className="team-summary-grid">
                  <div>
                    <strong>{players.length}</strong>
                    <p>Players</p>
                  </div>
                  <div>
                    <strong>{matches.length}</strong>
                    <p>Matches</p>
                  </div>
                  <div>
                    <strong>{records.length}</strong>
                    <p>Records</p>
                  </div>
                </div>
              </section>
            </div>
          </>
        );
    }
  };

  return (
    <div className="app-shell">
      <div className="page-frame">
        {selectedTeam ? (
          <div className={`team-layout ${activeTab === "matches" && (selectedMatch || selectedRecordMatch) ? "match-mode" : ""}`}>
            <aside className="sidebar">
              <div className="sidebar-logo">SCOREHUB</div>
              <nav className="sidebar-nav">
                <button
                  className={`sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
                  onClick={() => setActiveTab("dashboard")}
                >
                  Dashboard
                </button>
                <button
                  className={`sidebar-item ${activeTab === "members" ? "active" : ""}`}
                  onClick={() => setActiveTab("members")}
                >
                  Members
                </button>
                <button
                  className={`sidebar-item ${activeTab === "matches" ? "active" : ""}`}
                  onClick={() => setActiveTab("matches")}
                >
                  Matches
                </button>
                <button
                  className={`sidebar-item ${activeTab === "records" ? "active" : ""}`}
                  onClick={() => setActiveTab("records")}
                >
                  Records
                </button>
              </nav>
            </aside>

            <div className="team-page-content">
              <header className="app-header team-header-row">
                <button className="back-button" onClick={() => setSelectedTeam(null)}>
                  팀 목록으로 돌아가기
                </button>
                <div className="profile-pill">H</div>
              </header>

              {error && <div className="error-banner">{error}</div>}

              {renderTeamContent()}
            </div>
          </div>
        ) : (
          <div className="main-content">
            <header className="app-header">
              <div className="logo">SCOREHUB</div>
              <div className="profile-pill">H</div>
            </header>

            {error && <div className="error-banner">{error}</div>}

            <main className="dashboard-grid">
              <section className="profile-card">
                <div className="profile-heading">
                  <p className="position-tag">공격형 (FW)</p>
                  <h1>HENRY</h1>
                </div>

                <div className="stats-list">
                  {Object.entries(currentUser.stats).map(([key, value]) => (
                    <div key={key} className="stat-row">
                      <div className="stat-labels">
                        <span>{key}</span>
                        <strong>{value.toFixed(1)}</strong>
                      </div>
                      <div className="stat-bar-shell">
                        <div
                          className="stat-bar-fill"
                          style={{ width: `${Math.min(100, (value / 10) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="teams-panel">
                <div className="teams-header">
                  <span>MY PARTICIPATING TEAMS</span>
                  <button type="button" className="new-team-button" onClick={handleCreateTeam}>+ NEW TEAM</button>
                </div>
                <div className="teams-list">
                  {effectiveTeams.length === 0 ? (
                    <div className="empty-team-row">No teams registered in DB.</div>
                  ) : (
                    effectiveTeams.map((team) => (
                      <article
                        className="team-card"
                        key={team.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleTeamSelect(team)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            handleTeamSelect(team);
                          }
                        }}
                      >
                        <div>
                          <h2>{team.name}</h2>
                          <p>{team.location} · {team.members} PLAYERS</p>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            </main>

            <section className="stats-footer">
              <div>
                <span>PLAYERS</span>
                <strong>{players.length}</strong>
              </div>
              <div>
                <span>MATCHES</span>
                <strong>{matches.length}</strong>
              </div>
              <div>
                <span>RECORDS</span>
                <strong>{records.length}</strong>
              </div>
            </section>

            <section className="refresh-panel">
              <button onClick={refresh} disabled={loading}>
                {loading ? "로딩 중..." : "데이터 새로고침"}
              </button>
            </section>
          </div>
        )}
        {editingMember && (
          <div className="player-modal-backdrop" role="dialog" aria-modal="true">
            <section className="player-modal">
              <div className="player-modal-header">
                <h2>MANAGE PLAYER</h2>
                <div className="current-average">
                  <span>CURRENT AVG</span>
                  <strong>{getAverageStat(editingMember.stats).toFixed(1)}</strong>
                </div>
              </div>

              <div className="player-form-grid">
                <label>
                  <span>NAME</span>
                  <input
                    value={editingMember.name}
                    onChange={(event) => setEditingMember({ ...editingMember, name: event.target.value })}
                  />
                </label>
                <label>
                  <span>PLAY DNA</span>
                  <input
                    value={editingMember.dna}
                    onChange={(event) => setEditingMember({ ...editingMember, dna: event.target.value })}
                  />
                </label>
              </div>

              <div className="ability-panel">
                <h3>ABILITY METRICS (0.5 STEP)</h3>
                {statKeys.map((key) => (
                  <label key={key} className="ability-row">
                    <span>{key}</span>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={editingMember.stats[key]}
                      onChange={(event) => updateEditingStat(key, event.target.value)}
                    />
                    <strong>{Number(editingMember.stats[key]).toFixed(1)}</strong>
                  </label>
                ))}
              </div>

              <div className="player-modal-actions">
                <button type="button" className="cancel-button" onClick={() => setEditingMember(null)}>
                  CANCEL
                </button>
                <button type="button" className="save-button" onClick={handleSaveMember}>
                  SAVE CHANGES
                </button>
              </div>
            </section>
          </div>
        )}
        {isMatchModalOpen && (
          <div className="player-modal-backdrop" role="dialog" aria-modal="true">
            <form className="player-modal match-create-modal" onSubmit={handleCreateMatch}>
              <div className="player-modal-header">
                <h2>
                  <span>CREATE</span> NEW MATCH
                </h2>
              </div>

              <div className="match-form-grid">
                <label>
                  <span>DATE</span>
                  <input
                    type="date"
                    value={matchDraft.date}
                    onChange={(event) => updateMatchDraft("date", event.target.value)}
                    required
                  />
                </label>
                <label>
                  <span>START TIME</span>
                  <input
                    type="time"
                    value={matchDraft.startTime}
                    onChange={(event) => updateMatchDraft("startTime", event.target.value)}
                    required
                  />
                </label>
                <label className="match-form-full">
                  <span>MATCH NAME</span>
                  <input
                    value={matchDraft.title}
                    onChange={(event) => updateMatchDraft("title", event.target.value)}
                    placeholder="매치명 입력"
                    required
                  />
                </label>
                <label className="match-form-full">
                  <span>LOCATION</span>
                  <input
                    value={matchDraft.location}
                    onChange={(event) => updateMatchDraft("location", event.target.value)}
                    placeholder="구장 명칭 입력"
                    required
                  />
                </label>
              </div>

              {matchFormError && <p className="match-form-error">{matchFormError}</p>}

              <div className="player-modal-actions">
                <button type="button" className="cancel-button" onClick={() => setIsMatchModalOpen(false)}>
                  CANCEL
                </button>
                <button type="submit" className="save-button">
                  CREATE MATCH
                </button>
              </div>
            </form>
          </div>
        )}
        {votingMatch && (
          <div className="player-modal-backdrop" role="dialog" aria-modal="true">
            <section className="player-modal vote-modal">
              <div className="player-modal-header">
                <div>
                  <span>{votingMatch.date} {votingMatch.startTime || ""}</span>
                  <h2>참여 투표</h2>
                </div>
                <div className="current-average">
                  <span>JOIN</span>
                  <strong>{Object.values(voteDrafts).filter((status) => status === "participate").length}</strong>
                </div>
              </div>

              <div className="vote-list">
                {teamMembers.map((member) => (
                  <div key={member.id} className="vote-row">
                    <div>
                      <strong>{member.name}</strong>
                      <span>{member.dna}</span>
                    </div>
                    <div className="vote-options">
                      {voteOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={voteDrafts[String(member.id)] === option.value ? "selected" : ""}
                          onClick={() => updateVoteDraft(member.id, option.value)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {voteMessage && <p className="record-message">{voteMessage}</p>}

              <div className="player-modal-actions">
                <button type="button" className="cancel-button" onClick={() => setVotingMatch(null)}>
                  CANCEL
                </button>
                <button type="button" className="save-button" onClick={handleSaveVotes} disabled={isSavingVotes}>
                  {isSavingVotes ? "SAVING" : "SAVE VOTE"}
                </button>
              </div>
            </section>
          </div>
        )}
        {pendingGoalCode && (
          <div className="player-modal-backdrop" role="dialog" aria-modal="true">
            <section className="goal-record-modal">
              <div className="player-modal-header">
                <h2>TEAM {pendingGoalCode} GOAL</h2>
                <div className="current-average">
                  <span>Q{recordQuarter}</span>
                  <strong>{recordScores[pendingGoalCode]}</strong>
                </div>
              </div>

              <div className="goal-record-grid">
                {goalRecordStep === "scorer" ? (
                  <div>
                    <span>GOAL</span>
                    <div className="goal-player-grid">
                      {recordSquads[pendingGoalCode].map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          className={String(goalScorerId) === String(member.id) ? "selected" : ""}
                          onClick={() => {
                            setGoalScorerId(member.id);
                            if (String(assistUserId) === String(member.id)) {
                              setAssistUserId("");
                            }
                            setGoalRecordStep("assist");
                          }}
                        >
                          {member.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="goal-step-header">
                      <span>ASSIST</span>
                      <button type="button" onClick={() => setGoalRecordStep("scorer")}>CHANGE GOAL</button>
                    </div>
                    <p className="selected-scorer">GOAL · {getRecordMemberName(goalScorerId)}</p>
                    <div className="goal-player-grid">
                      <button
                        type="button"
                        className={!assistUserId ? "selected no-assist" : "no-assist"}
                        onClick={() => {
                          setAssistUserId("");
                          saveGoalRecord("");
                        }}
                      >
                        NO ASSIST
                      </button>
                      {recordSquads[pendingGoalCode]
                        .filter((member) => String(member.id) !== String(goalScorerId))
                        .map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            className={String(assistUserId) === String(member.id) ? "selected" : ""}
                            onClick={() => setAssistUserId(member.id)}
                          >
                            {member.name}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {recordMessage && <p className="record-message">{recordMessage}</p>}

              <div className="player-modal-actions">
                <button type="button" className="cancel-button" onClick={() => setPendingGoalCode(null)}>
                  CANCEL
                </button>
                {goalRecordStep === "scorer" ? (
                  <button
                    type="button"
                    className="save-button"
                    onClick={() => setGoalRecordStep("assist")}
                    disabled={!goalScorerId}
                  >
                    NEXT
                  </button>
                ) : (
                  <button type="button" className="save-button" onClick={() => saveGoalRecord()} disabled={isSavingRecord}>
                    {isSavingRecord ? "SAVING" : "SAVE GOAL"}
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;


