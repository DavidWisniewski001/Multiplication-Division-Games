// Copies the game into a clone of the Number Gym repo. Run: node tools/to-number-gym.mjs ../../number_gym
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const here = new URL("../", import.meta.url).pathname, to = join(process.argv[2], "web/games/mango-market"); mkdirSync(to, { recursive: true });
for (const f of ["card.jpg", "fonts.css", "three.min.js", "lang.js", "math.js", "world.js", "town.js", "game.js"]) copyFileSync(here + f, join(to, f));
// the app has its own offline cache and home screen icon, so those lines stay behind
writeFileSync(join(to, "index.html"), readFileSync(here + "index.html", "utf8").replace(/<!--web-->[\s\S]*?<!--\/web-->\n/, ""));
console.log("Copied. Now raise CACHE in web/sw.js.");
