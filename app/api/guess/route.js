// GET /api/guess?letters=AEZ   (no letters = blank puzzle)
import games from "../../../data/games.json";

export const dynamic = "force-dynamic";

const START = "2027-01-01";
const TIMEZONE = "Australia/Melbourne";
const LIVES = 6;

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, seed) {
  const out = [...list];
  const rand = seeded(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const order = shuffle(games, 8675309);

export function GET(request) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());
  const day = Math.round((Date.parse(today) - Date.parse(START)) / 86_400_000);
  const game = order[((day % order.length) + order.length) % order.length];
  const answer = game.name.toUpperCase();

  // unique letters only, anything else is ignored
  const raw = (new URL(request.url).searchParams.get("letters") ?? "").toUpperCase();
  const guesses = [...new Set(raw.match(/[A-Z]/g) ?? [])];

  const hidden = (c) => /[A-Z]/.test(c) && !guesses.includes(c);
  const wrong = guesses.filter((c) => !answer.includes(c)).length;
  const lost = wrong >= LIVES;
  const won = !lost && ![...answer].some(hidden);

  return Response.json(
    {
      puzzle: day + 1,
      pattern: [...answer].map((c) => (hidden(c) ? "_" : c)).join(""),
      livesLeft: Math.max(0, LIVES - wrong),
      won,
      lost,
      // only reveal once the game is over (appid would give it away too)
      ...(won || lost ? { name: game.name, appid: game.appid } : {}),
    },
    { headers: { 
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
     } }
  );
}