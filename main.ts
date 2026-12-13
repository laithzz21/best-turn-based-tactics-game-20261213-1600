// Emberfall Vale — hand-in for best-turn-based-tactics-game-20261213-1600.
//
// What is being judged lives in two trees beside this file: the playable
// tactics game under game/ (one self-contained offline page) and four
// staged screenshots under screenshots/. This program's whole job is to
// march both trees, unchanged, into the output directory and then write
// dossier.json describing them, using buildDossier from the vendored
// make.fun library under the competition's caps.
//
// The grader runs it with the output at /output. For a local rehearsal,
// point MAKEFUN_OUTPUT_DIR at a scratch folder instead:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 or newer, standard library only, no build step. The copy is a
// plain recursive mirror and buildDossier is a pure function of the two
// trees, so running this twice hands in byte-identical dossiers — the
// same determinism the game itself promises with its seeded dice.

import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the scorer enforces for this bounty: the dossier's text
// budget, at most four screenshots of 256 KiB apiece, and the size and
// file-count bounds on the game tree itself.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function retreat(message: string): never {
  console.error(`emberfall hand-in: ${message}`);
  process.exit(1);
}

// Copy one tree into the output and report how many visible entries it
// holds, so the final log line can state exactly what was handed in.
function marchTree(name: string): number {
  const source = join(here, name);
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    retreat(`${name}/ is missing beside main.ts — the company cannot march without it`);
  }
  cpSync(source, join(destination, name), { recursive: true });
  return readdirSync(join(destination, name)).filter((n) => !n.startsWith(".")).length;
}

if (!existsSync(join(here, "game", "index.html"))) {
  retreat("game/index.html is missing — there is no vale to defend");
}
// The game promises to play fully offline from one file. Refuse to hand
// in a page that reaches for the network, so that promise cannot rot
// silently between the rehearsal and the grader.
{
  const page = readFileSync(join(here, "game", "index.html"), "utf8");
  if (/https?:\/\//i.test(page) || /<script[^>]+src=/i.test(page) || /<link[^>]+href=/i.test(page)) {
    retreat("game/index.html references the network — it must be one offline file");
  }
  if (page.length < 10000) {
    retreat(`game/index.html is only ${page.length} bytes — too slight to be the full game`);
  }
}

// Check the screenshots against the caps before copying anything, so a
// doomed hand-in fails here with a readable reason rather than after
// the mirror, inside the dossier builder.
const shotNames = existsSync(join(here, "screenshots"))
  ? readdirSync(join(here, "screenshots")).filter((n) => !n.startsWith("."))
  : [];
if (shotNames.length < 3 || shotNames.length > limits.screenshots.max) {
  retreat(`screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
}
for (const name of shotNames) {
  if (!/\.(jpe?g|png)$/i.test(name)) {
    retreat(`screenshots/${name} is not a JPEG or PNG`);
  }
  const bytes = statSync(join(here, "screenshots", name)).size;
  if (bytes > limits.screenshots.max_bytes) {
    retreat(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(destination, { recursive: true });
const gameEntries = marchTree("game");
const shotCount = marchTree("screenshots");
const shotBytes = shotNames.reduce(
  (sum, name) => sum + statSync(join(here, "screenshots", name)).size,
  0,
);

try {
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, "dossier.json"), dossier);
  // A short fingerprint in the log makes it obvious at a glance whether
  // two runs — rehearsal and grader — handed in the very same dossier.
  const fingerprint = createHash("sha256").update(dossier).digest("hex").slice(0, 16);
  console.log(
    `emberfall hand-in: game/ (${gameEntries} entries), ` +
      `screenshots/ (${shotCount} shots, ${shotBytes} bytes) and ` +
      `dossier.json (${dossier.length} bytes, sha256:${fingerprint}…) ` +
      `written to ${destination}`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`emberfall hand-in: buildDossier refused this entry: ${err.message}`);
    if (err.limit) console.error(`emberfall hand-in: cap exceeded: ${err.limit}`);
    process.exit(1);
  }
  throw err;
}
