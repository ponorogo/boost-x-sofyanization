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
// deterministic: running it twice writes exactly the same bytes. Before
// copying, it validates the list: POSTS.json must parse, and its posts
// field must be an array of 1 to 4 X status URLs, all from the same
// handle and with no duplicates. Any violation throws an Error and
// nothing is copied.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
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

// Fail loudly rather than hand the grader a malformed entry: the file
// must be valid JSON whose posts field holds 1 to 4 status URLs, all
// from the same handle and with no duplicates.
function fail(message: string): never {
  throw new Error(`invalid POSTS.json: ${message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, "utf8"));
} catch (error) {
  fail(`does not parse as JSON (${(error as Error).message})`);
}

const posts = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must be an array of 1 to 4 URLs");
}

const statusUrl = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/\d+$/;
const seen = new Set<string>();
let handle: string | undefined;
for (const post of posts) {
  const match = typeof post === "string" ? statusUrl.exec(post) : null;
  if (!match) {
    fail(
      `not an X status URL (expected https://x.com/<handle>/status/<numeric id>): ${JSON.stringify(post)}`,
    );
  }
  if (seen.has(post)) {
    fail(`duplicate URL: ${post}`);
  }
  seen.add(post);
  // X handles are case-insensitive, so compare lowercased.
  const postHandle = match[1].toLowerCase();
  if (handle === undefined) {
    handle = postHandle;
  } else if (postHandle !== handle) {
    fail(
      `all posts must be from the same handle; found @${handle} and @${postHandle}`,
    );
  }
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

console.log(destination);
