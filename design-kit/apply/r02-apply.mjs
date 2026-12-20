const { openWp } = await import("file:///D:/park/YD_Claude_RND/ai-revenue-blog/design-kit/apply/lib.mjs");
const { applyFix } = await import("file:///D:/park/YD_Claude_RND/ai-revenue-blog/design-kit/fix-existing.mjs");
const { wp, nonce } = await openWp();
if (!nonce) console.log("NOT LOGGED IN");
else {
  const ids = globalThis.IDS.split(",").map(Number);
  const done = await applyFix(wp, ids, { backupDir: "D:/Temp/mungge-backup-1220", dry: !!globalThis.DRY });
  console.log("done", done.length);
}
