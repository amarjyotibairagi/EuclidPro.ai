const baseUrl = process.env.FRONTEND_HEALTH_URL || "http://127.0.0.1:3000";
const routes = (process.env.FRONTEND_HEALTH_ROUTES || "/,/workspace,/studio")
  .split(",")
  .map((route) => route.trim())
  .filter(Boolean);

const assetPattern = /(?:href|src)="([^"]*\/_next\/static\/[^"]+)"/g;

function absoluteUrl(path) {
  return new URL(path, baseUrl).toString();
}

async function fetchText(url) {
  const response = await fetch(url, { redirect: "manual" });
  const text = await response.text();
  return { response, text };
}

function expectedType(assetPath) {
  if (assetPath.endsWith(".css")) return "text/css";
  if (assetPath.endsWith(".js")) return "javascript";
  if (assetPath.endsWith(".woff2")) return "font/woff2";
  if (assetPath.match(/\.(ico|png|jpg|jpeg|svg|webp)$/)) return "image/";
  return "";
}

function contentTypeMatches(contentType, expected) {
  if (!expected) return true;
  if (expected === "javascript") {
    return contentType.includes("javascript") || contentType.includes("ecmascript");
  }
  return contentType.includes(expected);
}

const failures = [];
const checkedAssets = new Set();

for (const route of routes) {
  const pageUrl = absoluteUrl(route);
  const { response, text } = await fetchText(pageUrl);

  if (!response.ok) {
    failures.push(`${route}: page returned ${response.status}`);
    continue;
  }

  const assets = [...text.matchAll(assetPattern)].map((match) => match[1]);
  if (assets.length === 0) {
    failures.push(`${route}: no Next static assets found in served HTML`);
    continue;
  }

  for (const assetPath of assets) {
    if (checkedAssets.has(assetPath)) continue;
    checkedAssets.add(assetPath);

    const assetResponse = await fetch(absoluteUrl(assetPath), { method: "GET", redirect: "manual" });
    const contentType = assetResponse.headers.get("content-type") || "";
    const expected = expectedType(assetPath);

    if (!assetResponse.ok) {
      failures.push(`${assetPath}: returned ${assetResponse.status}`);
      continue;
    }

    if (!contentTypeMatches(contentType, expected)) {
      failures.push(`${assetPath}: expected ${expected || "valid content"}, got ${contentType || "no content-type"}`);
    }
  }
}

if (failures.length > 0) {
  console.error("Served asset verification failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Served asset verification passed for ${routes.length} routes and ${checkedAssets.size} assets.`);
