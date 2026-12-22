/* Local-only rule scan: check the app sources for network, storage, and unsafe HTML APIs. */
const fs = require("node:fs");
const files = ["index.html", "engine.js", "sample.js"];
const banned = [
  ["fetch(", /\bfetch\s*\(/i],
  ["XMLHttpRequest", /\bXMLHttpRequest\b/],
  ["localStorage", /\blocalStorage\b/],
  ["sessionStorage", /\bsessionStorage\b/],
  ["indexedDB", /\bindexedDB\b/],
  ["import", /\bimport\b/],
  ["innerHTML", /\binnerHTML\b/],
  ["external script or link", /<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']https?:\/\//i]
];
let failures = 0;

for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  for (const [label, pattern] of banned) {
    if (pattern.test(source)) {
      console.error(file + ": prohibited " + label);
      failures += 1;
    }
  }
  const allowedGuard =
    /typeof\s+module\s*!==\s*["']undefined["']\s*&&\s*module\.exports\s*\?\s*require\s*\(["'][^"']+["']\)\s*:\s*window\.Engine/g;
  const unguardedSource = source.replace(allowedGuard, "");
  if (/\brequire\s*\(/.test(unguardedSource)) {
    console.error(file + ": require() outside the module.exports guard");
    failures += 1;
  }
}

if (failures > 0) process.exitCode = 1;
else console.log("Rule scan passed for index.html, engine.js, and sample.js.");
