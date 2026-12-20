// 공용: ego space 에서 WP REST 호출
export async function openWp(name = "뭉게 반영 i2 1220") {
  let task; try { task = await createTaskSpace(name); } catch (e) { task = await useTaskSpace(name); }
  const page = task.page("p1");
  if (!(await page.url()).includes("mungge.com")) await page.goto("https://mungge.com/wp-admin/");
  const nonce = ((await page.fetch("/wp-admin/admin-ajax.php?action=rest-nonce")).body || "").trim();
  if (!/^[0-9a-f]{10}$/.test(nonce)) return { task, page, nonce: null };
  const wp = async (route, init = {}) => {
    const url = route.startsWith("/") ? route : `/wp-json/wp/v2/${route}`;
    const r = await page.fetch(url, { method: init.method || "GET", headers: { "Content-Type": "application/json", "X-WP-Nonce": nonce, ...(init.headers||{}) }, body: init.body, timeout: 60000 });
    if (!r.ok) throw new Error(`${r.status} ${url} ${(r.body || "").slice(0, 300)}`);
    return { data: JSON.parse(r.body || "null"), headers: r.headers };
  };
  return { task, page, nonce, wp };
}
