// Run from your project root:  node scripts/fetch-games.mjs   (Node 18+)
import { mkdir, writeFile } from "node:fs/promises";

// Page 0 = 1000 games, sorted by estimated owners
const URL = "https://steamspy.com/api.php?request=all&page=0";


const BLOCKLIST = new Set(["Wallpaper Engine", "Soundpad", "OBS Studio"]);

const res = await fetch(URL);
if (!res.ok) throw new Error(`SteamSpy returned ${res.status}`);
const data = await res.json(); // object keyed by appid

const games = Object.values(data)
  .map((g) => ({ appid: g.appid, name: g.name.replace(/[™®©]/g, "").trim() }))
  // keep names a player can type on an English keyboard
  .filter((g) => /^[\x20-\x7E]+$/.test(g.name) && /[a-z]/i.test(g.name))
  .filter((g) => !BLOCKLIST.has(g.name))
  .sort((a, b) => a.appid - b.appid); // stable order between runs

await mkdir("data", { recursive: true });
await writeFile("data/games.json", JSON.stringify(games, null, 2));
console.log(`Saved ${games.length} games to data/games.json`);