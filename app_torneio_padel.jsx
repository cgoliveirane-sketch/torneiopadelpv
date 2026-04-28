import React, { useMemo, useState } from "react";

const initialPlayers = [
  "Adriel Ribas F.",
  "Alexandro Follmer",
  "Altemar Brune",
  "Cícero de Oliveira",
  "Alexandro Barbosa",
  "Cristian Heller",
  "Eduardo Diel",
  "Edipo Correia S.",
  "Erick Fries",
  "Felipe Kaiser",
  "Fernando Simon",
  "Rafael Savadinscky",
  "Guilherme Míssio",
  "João Brum",
  "João Gatto",
  "Lucas Severo",
  "Maycon Carvalho",
  "Mateus Bartz",
  "Patrick da Silva",
  "Vitor Noro",
];

const initialTeams = [
  { id: "A1", group: "A", players: ["Adriel Ribas F.", "Mateus Bartz"] },
  { id: "A2", group: "A", players: ["João Brum", "Alexandro Barbosa"] },
  { id: "A3", group: "A", players: ["Fernando Simon", "Edipo Correia S."] },
  { id: "A4", group: "A", players: ["Altemar Brune", "Lucas Severo"] },
  { id: "A5", group: "A", players: ["Felipe Kaiser", "Cristian Heller"] },
  { id: "B1", group: "B", players: ["Cícero de Oliveira", "Eduardo Diel"] },
  { id: "B2", group: "B", players: ["Rafael Savadinscky", "Erick Fries"] },
  { id: "B3", group: "B", players: ["Vitor Noro", "Alexandro Follmer"] },
  { id: "B4", group: "B", players: ["Guilherme Míssio", "Patrick da Silva"] },
  { id: "B5", group: "B", players: ["João Gatto", "Maycon Carvalho"] },
];

const groupSchedule = [
  ["1", "2"],
  ["3", "4"],
  ["1", "3"],
  ["2", "5"],
  ["1", "4"],
  ["3", "5"],
  ["1", "5"],
  ["2", "4"],
  ["2", "3"],
  ["4", "5"],
];

function makeMatches() {
  const matches = [];

  groupSchedule.forEach((pair, idx) => {
    const round = idx + 1;
    matches.push({
      id: `G-A-${round}`,
      stage: "Grupo",
      group: "A",
      round,
      court: 1,
      maxPoints: 4,
      team1: `A${pair[0]}`,
      team2: `A${pair[1]}`,
      score1: "",
      score2: "",
    });
    matches.push({
      id: `G-B-${round}`,
      stage: "Grupo",
      group: "B",
      round,
      court: 2,
      maxPoints: 4,
      team1: `B${pair[0]}`,
      team2: `B${pair[1]}`,
      score1: "",
      score2: "",
    });
  });

  matches.push({
    id: "SF-1",
    stage: "Semifinal",
    group: "",
    round: 11,
    court: 1,
    maxPoints: 6,
    team1: "1º A",
    team2: "2º B",
    score1: "",
    score2: "",
  });
  matches.push({
    id: "SF-2",
    stage: "Semifinal",
    group: "",
    round: 11,
    court: 2,
    maxPoints: 6,
    team1: "1º B",
    team2: "2º A",
    score1: "",
    score2: "",
  });
  matches.push({
    id: "F-1",
    stage: "Final",
    group: "",
    round: 12,
    court: 1,
    maxPoints: 6,
    team1: "Vencedor SF1",
    team2: "Vencedor SF2",
    score1: "",
    score2: "",
  });

  return matches;
}

function shuffleArray(arr) {
  const next = [...arr];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function buildRandomTeams(players) {
  const cleanPlayers = players.map((p) => p.trim()).filter(Boolean);
  const shuffled = shuffleArray(cleanPlayers);
  const teams = [];

  for (let i = 0; i < 10; i += 1) {
    const group = i < 5 ? "A" : "B";
    const pos = i < 5 ? i + 1 : i - 4;
    teams.push({
      id: `${group}${pos}`,
      group,
      players: [shuffled[i * 2] || "", shuffled[i * 2 + 1] || ""],
    });
  }

  return teams;
}

function getTeamById(teams, id) {
  return teams.find((team) => team.id === id) || null;
}

function directTeamLabel(team) {
  if (!team) return "";
  const names = team.players.filter(Boolean).join(" / ");
  return names ? `${team.id} - ${names}` : team.id;
}

function scoreIsValid(score1, score2) {
  if (score1 === "" || score2 === "") return false;
  const s1 = Number(score1);
  const s2 = Number(score2);
  return Number.isFinite(s1) && Number.isFinite(s2) && s1 !== s2;
}

function resolveTeamId(id, rankings, matches) {
  if (id === "1º A") return rankings.A[0]?.id || id;
  if (id === "2º A") return rankings.A[1]?.id || id;
  if (id === "1º B") return rankings.B[0]?.id || id;
  if (id === "2º B") return rankings.B[1]?.id || id;

  if (id === "Vencedor SF1") {
    const winner = winnerIdOf(matches.find((m) => m.id === "SF-1"), rankings, matches);
    return winner || id;
  }

  if (id === "Vencedor SF2") {
    const winner = winnerIdOf(matches.find((m) => m.id === "SF-2"), rankings, matches);
    return winner || id;
  }

  return id;
}

function teamLabel(id, teams, rankings, matches) {
  const resolvedId = resolveTeamId(id, rankings, matches);
  const direct = getTeamById(teams, resolvedId);
  return direct ? directTeamLabel(direct) : resolvedId;
}

function winnerIdOf(match, rankings, matches) {
  if (!match || !scoreIsValid(match.score1, match.score2)) return "";
  const s1 = Number(match.score1);
  const s2 = Number(match.score2);
  return s1 > s2 ? resolveTeamId(match.team1, rankings, matches) : resolveTeamId(match.team2, rankings, matches);
}

function winnerLabelOf(match, teams, rankings, matches) {
  const winnerId = winnerIdOf(match, rankings, matches);
  return winnerId ? teamLabel(winnerId, teams, rankings, matches) : "";
}

function computeRankings(teams, matches) {
  const base = Object.fromEntries(
    teams.map((team) => [
      team.id,
      {
        ...team,
        wins: 0,
        losses: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        balance: 0,
      },
    ])
  );

  matches
    .filter((match) => match.stage === "Grupo")
    .forEach((match) => {
      if (!scoreIsValid(match.score1, match.score2)) return;
      const s1 = Number(match.score1);
      const s2 = Number(match.score2);
      if (!base[match.team1] || !base[match.team2]) return;

      base[match.team1].pointsFor += s1;
      base[match.team1].pointsAgainst += s2;
      base[match.team2].pointsFor += s2;
      base[match.team2].pointsAgainst += s1;

      if (s1 > s2) {
        base[match.team1].wins += 1;
        base[match.team2].losses += 1;
      } else {
        base[match.team2].wins += 1;
        base[match.team1].losses += 1;
      }
    });

  Object.values(base).forEach((team) => {
    team.balance = team.pointsFor - team.pointsAgainst;
  });

  const sorter = (a, b) =>
    b.wins - a.wins ||
    b.balance - a.balance ||
    b.pointsFor - a.pointsFor ||
    a.pointsAgainst - b.pointsAgainst ||
    a.id.localeCompare(b.id);

  return {
    A: Object.values(base).filter((team) => team.group === "A").sort(sorter),
    B: Object.values(base).filter((team) => team.group === "B").sort(sorter),
  };
}

function runSelfTests() {
  const testTeams = buildRandomTeams(initialPlayers);
  const testMatches = makeMatches();
  const testRankings = computeRankings(testTeams, testMatches);

  console.assert(testTeams.length === 10, "Deve criar exatamente 10 duplas.");
  console.assert(testTeams.filter((team) => team.group === "A").length === 5, "Grupo A deve ter 5 duplas.");
  console.assert(testTeams.filter((team) => team.group === "B").length === 5, "Grupo B deve ter 5 duplas.");
  console.assert(testMatches.length === 23, "Deve criar 23 jogos no total.");
  console.assert(testMatches.filter((match) => match.stage === "Grupo").length === 20, "Deve criar 20 jogos de grupos.");
  console.assert(testMatches.filter((match) => match.maxPoints === 6).length === 3, "Semifinais e final devem ir até 6 pontos.");
  console.assert(testRankings.A.length === 5 && testRankings.B.length === 5, "Ranking deve listar 5 duplas por grupo.");

  const scoringMatches = makeMatches();
  scoringMatches[0] = { ...scoringMatches[0], score1: "4", score2: "2" };
  const scoringRankings = computeRankings(initialTeams, scoringMatches);
  console.assert(scoringRankings.A.find((team) => team.id === "A1")?.wins === 1, "A1 deve receber 1 vitória.");
  console.assert(scoringRankings.A.find((team) => team.id === "A2")?.losses === 1, "A2 deve receber 1 derrota.");
  console.assert(scoringRankings.A.find((team) => team.id === "A1")?.balance === 2, "Saldo do A1 deve ser 2.");
}

runSelfTests();

function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border bg-white p-4 shadow-sm ${className}`}>{children}</div>;
}

function Icon({ children }) {
  return <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-base">{children}</span>;
}

export default function App() {
  const [playersText, setPlayersText] = useState(initialPlayers.join("\n"));
  const [teams, setTeams] = useState(initialTeams);
  const [matches, setMatches] = useState(makeMatches);

  const rankings = useMemo(() => computeRankings(teams, matches), [teams, matches]);
  const finalMatch = matches.find((match) => match.id === "F-1");
  const champion = winnerLabelOf(finalMatch, teams, rankings, matches);

  function updateScore(id, field, value) {
    setMatches((prev) =>
      prev.map((match) => {
        if (match.id !== id) return match;
        const cleanedValue = value === "" ? "" : String(Math.max(0, Math.min(match.maxPoints, Number(value))));
        return { ...match, [field]: cleanedValue };
      })
    );
  }

  function randomizeTeams() {
    const players = playersText.split("\n").map((player) => player.trim()).filter(Boolean);
    setTeams(buildRandomTeams(players));
    setMatches(makeMatches());
  }

  function resetScores() {
    setMatches((prev) => prev.map((match) => ({ ...match, score1: "", score2: "" })));
  }

  function updateTeamPlayer(teamId, index, value) {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? { ...team, players: team.players.map((player, playerIndex) => (playerIndex === index ? value : player)) }
          : team
      )
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-lg md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm uppercase tracking-wide text-slate-300">
              <span>🏆</span> Torneio de Padel
            </div>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">Gestor do torneio</h1>
            <p className="mt-2 text-slate-300">10 duplas, 2 grupos, 2 quadras, semifinais e final automáticas.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/10 p-3"><div className="text-2xl font-bold">10</div><div className="text-xs">Duplas</div></div>
            <div className="rounded-2xl bg-white/10 p-3"><div className="text-2xl font-bold">23</div><div className="text-xs">Jogos</div></div>
            <div className="rounded-2xl bg-white/10 p-3"><div className="text-2xl font-bold">4h</div><div className="text-xs">Disponível</div></div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Icon>👥</Icon> Participantes</h2>
            <p className="mt-1 text-sm text-slate-600">Edite a lista e clique em sortear para montar novas duplas e grupos.</p>
            <textarea
              value={playersText}
              onChange={(event) => setPlayersText(event.target.value)}
              className="mt-4 h-72 w-full rounded-xl border p-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={randomizeTeams} className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white shadow">
                🔀 Sortear
              </button>
              <button onClick={resetScores} className="flex items-center gap-2 rounded-xl border px-4 py-2 font-semibold">
                ↻ Zerar placares
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">Validação: use exatamente 20 participantes para formar 10 duplas completas.</p>
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Icon>✏️</Icon> Duplas e grupos</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {["A", "B"].map((group) => (
                <div key={group} className="rounded-2xl bg-slate-50 p-4">
                  <h3 className="mb-3 text-lg font-bold">Grupo {group}</h3>
                  <div className="space-y-3">
                    {teams.filter((team) => team.group === group).map((team) => (
                      <div key={team.id} className="rounded-xl border bg-white p-3">
                        <div className="mb-2 font-bold">{team.id}</div>
                        <input
                          className="mb-2 w-full rounded-lg border px-3 py-2 text-sm"
                          value={team.players[0]}
                          onChange={(event) => updateTeamPlayer(team.id, 0, event.target.value)}
                        />
                        <input
                          className="w-full rounded-lg border px-3 py-2 text-sm"
                          value={team.players[1]}
                          onChange={(event) => updateTeamPlayer(team.id, 1, event.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          {["A", "B"].map((group) => (
            <Card key={group}>
              <h2 className="flex items-center gap-2 text-xl font-bold"><Icon>🥇</Icon> Classificação Grupo {group}</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2">#</th>
                      <th>Dupla</th>
                      <th>V</th>
                      <th>PF</th>
                      <th>PC</th>
                      <th>Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankings[group].map((team, index) => (
                      <tr key={team.id} className={index < 2 ? "bg-emerald-50" : ""}>
                        <td className="py-2 font-bold">{index + 1}</td>
                        <td>{directTeamLabel(team)}</td>
                        <td>{team.wins}</td>
                        <td>{team.pointsFor}</td>
                        <td>{team.pointsAgainst}</td>
                        <td>{team.balance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </section>

        <Card>
          <h2 className="flex items-center gap-2 text-xl font-bold"><Icon>🎯</Icon> Cronograma e resultados</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2">Rodada</th>
                  <th>Quadra</th>
                  <th>Fase</th>
                  <th>Dupla 1</th>
                  <th>Placar</th>
                  <th>Dupla 2</th>
                  <th>Até</th>
                  <th>Vencedor</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <tr key={match.id} className="border-b last:border-0">
                    <td className="py-3 font-semibold">{match.round}</td>
                    <td>{match.court}</td>
                    <td>{match.stage}</td>
                    <td>{teamLabel(match.team1, teams, rankings, matches)}</td>
                    <td className="flex items-center gap-2 py-2">
                      <input
                        type="number"
                        min="0"
                        max={match.maxPoints}
                        value={match.score1}
                        onChange={(event) => updateScore(match.id, "score1", event.target.value)}
                        className="w-16 rounded-lg border px-2 py-1 text-center"
                      />
                      <span>x</span>
                      <input
                        type="number"
                        min="0"
                        max={match.maxPoints}
                        value={match.score2}
                        onChange={(event) => updateScore(match.id, "score2", event.target.value)}
                        className="w-16 rounded-lg border px-2 py-1 text-center"
                      />
                    </td>
                    <td>{teamLabel(match.team2, teams, rankings, matches)}</td>
                    <td>{match.maxPoints}</td>
                    <td className="font-semibold">{winnerLabelOf(match, teams, rankings, matches)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="bg-amber-50">
          <h2 className="text-xl font-bold">Regulamento simples</h2>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
            <p><strong>Formato:</strong> 10 duplas divididas em 2 grupos de 5. Todos jogam contra todos dentro do grupo.</p>
            <p><strong>Pontuação:</strong> fase de grupos até 4 pontos; semifinais e final até 6 pontos.</p>
            <p><strong>Classificação:</strong> vitória vale 1 ponto. Passam os 2 melhores de cada grupo.</p>
            <p><strong>Desempate:</strong> vitórias, saldo de pontos, pontos feitos, pontos contra e sorteio.</p>
            <p><strong>Mata-mata:</strong> 1º A x 2º B e 1º B x 2º A. Vencedores fazem a final.</p>
            <p><strong>W.O.:</strong> tolerância sugerida de 5 minutos após chamada da organização.</p>
          </div>
          {champion && <div className="mt-4 rounded-2xl bg-white p-4 text-lg font-bold shadow-sm">🏆 Campeão: {champion}</div>}
        </Card>
      </div>
    </div>
  );
}
