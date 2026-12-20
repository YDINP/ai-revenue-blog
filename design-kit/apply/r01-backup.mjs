const { openWp } = await import("file:///D:/park/YD_Claude_RND/ai-revenue-blog/design-kit/apply/lib.mjs");
const fs = await import("node:fs");
const { wp, nonce } = await openWp();
if (!nonce) { console.log("NOT LOGGED IN"); } else {
  const list = [];
  for (const type of ["posts", "pages"]) {
    for (let p = 1; ; p++) {
      let res; try { res = await wp(`${type}?context=edit&per_page=100&page=${p}&status=publish,draft,private,future,pending&_fields=id,status,slug,link,title,content,modified,featured_media`); } catch (e) { if (/400/.test(e.message)) break; throw e; }
      if (!res.data.length) break;
      for (const x of res.data) {
        fs.writeFileSync(`D:/Temp/mungge-backup-1220/${x.id}.html`, x.content.raw);
        list.push({ id: x.id, type, status: x.status, slug: x.slug, link: x.link, title: x.title.raw, modified: x.modified, featured_media: x.featured_media, len: x.content.raw.length });
      }
      if (res.data.length < 100) break;
    }
  }
  fs.writeFileSync("D:/Temp/mungge-backup-1220/_list.json", JSON.stringify(list, null, 1));
  console.log(list.length, list.filter(x=>x.type==="posts").length, list.filter(x=>x.status==="publish").length);
}
