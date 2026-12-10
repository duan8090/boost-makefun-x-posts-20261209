// Boost make.fun's newest posts on X — entry program (Node 22, standard
// library only). Round: boost-x-daily-20261209-2000, play code
// makefun-oakleaf-loaf-eclipse, pool floor 2130102330930467037.
// The entry itself is the posts on X: up to 4 posts from one public
// account, each quoting or directly replying to a different one of
// make.fun's newest posts, with make.fun or @makefunai and the play code in
// each post's own words. This program only hands the grader the list of
// those posts: it validates POSTS.json, copies it from the repository root
// to the output directory, and exits 0. Nothing it writes is scored.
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

function validate(posts: unknown[]): string[] {
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json must list 1 to 4 posts, found ${posts.length}`);
  }
  const urls: string[] = [];
  for (const post of posts) {
    if (typeof post !== "string" || !POST_PATTERN.test(post)) {
      throw new Error(`Not a post address: ${String(post)}`);
    }
    urls.push(post);
  }
  // All posts must come from one X account: the bounty refuses a list
  // mixing handles, so fail here instead of at the gate.
  const handles = new Set(urls.map((post) => post.split("/")[3]));
  if (handles.size !== 1) {
    throw new Error(
      `Posts must all be from one account, found: ${[...handles].join(", ")}`,
    );
  }
  // No post may be listed twice: a duplicate address adds no entry and
  // would fail the distinct-text rule downstream.
  if (new Set(urls).size !== urls.length) {
    throw new Error("POSTS.json lists a post address twice");
  }
  // A post may not be one of @makefunai's own: the entry answers pool
  // posts, it never names a pool post as its own post.
  for (const post of urls) {
    if (post.split("/")[3] === "makefunai") {
      throw new Error(`A post must not be one of @makefunai's own: ${post}`);
    }
  }
  return urls;
}

const posts = validate(readPostList());

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, "POSTS.json"), join(OUTPUT_DIR, "POSTS.json"));
} catch (error) {
  console.error(
    `POSTS.json could not be copied from ${BOT_DIR}: ${(error as Error).message}`,
  );
  process.exit(1);
}

console.log(`Validated ${posts.length} post(s) from @${posts[0].split("/")[3]} for boost-x-daily-20261209-2000.`);
for (const post of posts) {
  console.log(` - ${post}`);
}
process.exit(0);
