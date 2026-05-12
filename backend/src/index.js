import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import playersRouter from "./routes/players.js";
import teamsRouter from "./routes/teams.js";
import matchesRouter from "./routes/matches.js";
import recordsRouter from "./routes/records.js";
import playerStatsRouter from "./routes/playerStats.js";
import {
  joinRequestsRouter,
  matchQuartersRouter,
  matchSquadsRouter,
  matchVotesRouter,
  statHistoryRouter,
  systemNoticesRouter,
  teamNoticesRouter,
} from "./routes/relationshipResources.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "ScoreHub API is running" });
});

app.use("/api/players", playersRouter);
app.use("/api/teams", teamsRouter);
app.use("/api/matches", matchesRouter);
app.use("/api/records", recordsRouter);
app.use("/api/player-stats", playerStatsRouter);
app.use("/api/join-requests", joinRequestsRouter);
app.use("/api/match-votes", matchVotesRouter);
app.use("/api/match-squads", matchSquadsRouter);
app.use("/api/match-quarters", matchQuartersRouter);
app.use("/api/stat-history", statHistoryRouter);
app.use("/api/team-notices", teamNoticesRouter);
app.use("/api/system-notices", systemNoticesRouter);

app.listen(port, () => {
  console.log(`ScoreHub backend listening on http://localhost:${port}`);
});
