import games from "../../../data/games.json";

export const dynamic = "force-dynamic"; // work out the date on every request

const START = "2026-12-26"; // puzzle #1, change to your launch date
const TIMEZONE = "Australia/Melbourne";

// Small seeded random generator: same seed, same sequence
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Shuffle once, so no game repeats until the whole list has been used
function shuffle(list, seed) {
  const out = [...list];
  const rand = seeded(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const order = shuffle(games, 8675309); // change the number for a different order

export function GET() {
  // dates as YYYY-MM-DD
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());
  const day = Math.round((Date.parse(today) - Date.parse(START)) / 86_400_000);
  const index = ((day % order.length) + order.length) % order.length;

  return Response.json(
    { puzzle: day + 1, date: today, ...order[index] },
    { headers: { "Cache-Control": "no-store" } }
  );
}