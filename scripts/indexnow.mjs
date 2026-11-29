// Tells Bing (and the engines that share IndexNow: Yandex, Seznam, Naver; ChatGPT search
// uses Bing's index) that pages changed. Run after a production deploy:
//   npm run indexnow
// The key file is public/bcf6884ffb1148886995ee9fabfcb720.txt. Free, no account needed.
const HOST = "arbynex.com";
const KEY = "bcf6884ffb1148886995ee9fabfcb720";

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error("No URLs found in the sitemap");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok && res.status !== 202) process.exit(1);
