// Entry program for the make.fun bounty
// "Boost make.fun's newest posts on X" (boost-x-daily-20261208-2000).
//
// The entry itself is the list of X posts in POSTS.json at the repository
// root: up to four quote posts by @sofyanization, each answering a
// different recent post from @makefunai. This program's only job is to
// hand that list to the grader unchanged: it copies POSTS.json into the
// output directory and prints where it put it.
//
// It uses only the Node standard library, touches no network, and is
// deterministic: running it twice writes exactly the same bytes.

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The repository root is where this file lives, unless the harness
// points MAKEFUN_BOT_DIR somewhere else.
const repoDir =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));

// The grader reads /output; local runs can redirect with
// MAKEFUN_OUTPUT_DIR.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(repoDir, "POSTS.json");
const destination = join(outputDir, "POSTS.json");

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

console.log(destination);
