// 되돌리기: ego-browser nodejs -e "globalThis.IDS='124,5585'; await import('file:///D:/Temp/mungge-backup-1220/restore.mjs')"
// IDS 를 비우면 mg-fix-1220 표시가 있는 글 전부를 백업 원문으로 되돌린다. 제목·주소는 건드리지 않고 content 만.
const fs = await import("node:fs");
const { openWp } = await import("file:///D:/park/YD_Claude_RND/ai-revenue-blog/design-kit/apply/lib.mjs");
const { wp, nonce } = await openWp();
if (!nonce) { console.log("NOT LOGGED IN"); } else {
  const list = JSON.parse(fs.readFileSync("D:/Temp/mungge-backup-1220/_list.json"));
  let ids = (globalThis.IDS || "").split(",").filter(Boolean).map(Number);
  if (!ids.length) ids = list.filter(x => x.type === "posts").map(x => x.id);
  for (const id of ids) {
    const f = `D:/Temp/mungge-backup-1220/${id}.html`;
    if (!fs.existsSync(f)) { console.log(id, "no backup"); continue; }
    const { data } = await wp(`posts/${id}?context=edit&_fields=id,content`);
    if (!data.content.raw.includes("mg-fix-1220:md")) { if (globalThis.IDS) console.log(id, "not fixed, skip"); continue; }
    await wp(`posts/${id}`, { method: "POST", body: JSON.stringify({ content: fs.readFileSync(f, "utf8") }) });
    console.log(id, "restored");
  }
}
