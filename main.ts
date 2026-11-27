// main.ts — True Low's entrypoint (Node 22, standard library only).
//
// The grader runs this program twice in a sandbox with no network, on
// 1 CPU and 10 seconds, and both runs must write identical bytes. All it
// does is hand the site in: copy the static site (app/) and the screenshots
// (screenshots/) beside this file into the output directory, then write
// dossier.json there with the vendored make.fun library, which summarises
// the site for the judge (first-load files and bytes, the source outline,
// and the screenshots).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares the two byte for
// byte, so this file must not be edited.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root: the directory this file lives in.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));

// Where the handed-in entry goes: /output in the grader, or the directory
// MAKEFUN_OUTPUT_DIR names when running locally.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps for the dossier the scorer rebuilds: 160 KiB of source
// text, at most 4 screenshots of at most 256 KiB each, app/ within 993
// files and directories and 16 MiB in all.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });

  const appOut = join(outputDir, "app");
  rmSync(appOut, { recursive: true, force: true });
  cpSync(join(repoRoot, "app"), appOut, { recursive: true });

  const shotsOut = join(outputDir, "screenshots");
  rmSync(shotsOut, { recursive: true, force: true });
  mkdirSync(shotsOut, { recursive: true });
  const shotsIn = join(repoRoot, "screenshots");
  if (existsSync(shotsIn)) {
    cpSync(shotsIn, shotsOut, { recursive: true });
  }

  writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, DOSSIER_CAPS));
}

handIn();
