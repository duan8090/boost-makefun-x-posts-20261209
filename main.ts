// Boost make.fun's newest posts on X — entry program (Node 22, standard
// library only). The entry itself is the posts on X: up to 4 posts from one
// public account, each quoting or directly replying to a different one of
// make.fun's newest posts, with make.fun or @makefunai and the play code in
// each post's own words. This program only hands the grader the list of
// those posts: it checks POSTS.json holds 1 to 4 real post addresses, copies
// it from the repository root to the output directory, and exits 0. Nothing
// it writes is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const POST_PATTERN = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function readPostList(): string[] {
  const raw = readFileSync(join(BOT_DIR, "POSTS.json"), "utf8");
  const data = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(data.posts)) {
    throw new Error("POSTS.json must hold a posts list");
  }
  return data.posts as string[];
}

const posts = readPostList();
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must list 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== "string" || !POST_PATTERN.test(post)) {
    console.error(`Not a post address: ${post}`);
    process.exit(1);
  }
}
// All posts must come from one X account: the bounty refuses a list
// mixing handles, so fail here instead of at the gate.
const handles = new Set(
  posts.map((post) => post.split("/")[3]),
);
if (handles.size !== 1) {
  console.error(`Posts must all be from one account, found: ${[...handles].join(", ")}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, "POSTS.json"), join(OUTPUT_DIR, "POSTS.json"));
} catch (error) {
  console.error(
    `POSTS.json could not be copied from ${BOT_DIR}: ${(error as Error).message}`,
  );
  process.exit(1);
}
