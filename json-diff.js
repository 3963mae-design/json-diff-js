#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

function usage() {
  console.log(`Usage: node json-diff.js <left.json> <right.json>

Compare two JSON files structurally and print added (+), removed (-), and changed (~) paths.`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h") || args.length < 2) {
  usage();
  process.exit(args.length < 2 && !args.includes("--help") ? 1 : 0);
}

const left = JSON.parse(fs.readFileSync(args[0], "utf8"));
const right = JSON.parse(fs.readFileSync(args[1], "utf8"));
let diffs = 0;

function walk(a, b, p) {
  if (Object.is(a, b)) return;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") {
    console.log(`~ ${p}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    diffs++;
    return;
  }
  const aArr = Array.isArray(a);
  const bArr = Array.isArray(b);
  if (aArr !== bArr) {
    console.log(`~ ${p}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    diffs++;
    return;
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of [...keys].sort()) {
    const next = p ? `${p}.${k}` : k;
    if (!(k in a)) {
      console.log(`+ ${next}: ${JSON.stringify(b[k])}`);
      diffs++;
    } else if (!(k in b)) {
      console.log(`- ${next}: ${JSON.stringify(a[k])}`);
      diffs++;
    } else {
      walk(a[k], b[k], next);
    }
  }
}

walk(left, right, "$");
console.log(`\nTotal differences: ${diffs}`);
process.exit(diffs > 0 ? 1 : 0);
