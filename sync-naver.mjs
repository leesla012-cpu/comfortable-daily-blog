// 네이버 블로그 글을 이 블로그로 가져오는 스크립트
// 사용법: sync-naver.bat 더블클릭 (또는 터미널에서  node tools/sync-naver.mjs)
// js/main.js 의 SITE.naverBlog 에 적은 아이디로 RSS 를 읽어 최신 글(최대 50개)을 가져와요.
// 가져온 글은 data/naver-posts.js 에 저장되고, 글을 누르면 네이버 블로그 원문으로 이동해요.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(here), "..");
const CATEGORIES = ["아침", "낮", "저녁", "밤", "병원 가는 날", "마음 기록"];

function decode(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

function tag(block, name) {
  const m = block.match(new RegExp("<" + name + "[^>]*>([\\s\\S]*?)</" + name + ">"));
  return m ? decode(m[1]).trim() : "";
}

function plain(html, max) {
  const t = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max).trim() + "..." : t;
}

function kstDate(pub) {
  const d = new Date(new Date(pub).getTime() + 9 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

export function parseRss(xml) {
  const items = xml.split("<item>").slice(1).map((b) => b.split("</item>")[0]);
  return items
    .map((b) => {
      const link = tag(b, "link").replace(/\?.*$/, "");
      const cat = tag(b, "category");
      const summary = plain(tag(b, "description"), 70);
      return {
        id: "naver-" + (link.split("/").pop() || "x"),
        title: tag(b, "title"),
        date: kstDate(tag(b, "pubDate")),
        category: CATEGORIES.includes(cat) ? cat : "마음 기록",
        oneLine: summary || "네이버 블로그에서 읽어 보세요.",
        url: link,
      };
    })
    .filter((p) => p.title && p.url && p.date);
}

async function main() {
  const mainJs = await readFile(path.join(root, "js", "main.js"), "utf8");
  const found = mainJs.match(/naverBlog:\s*"([^"]*)"/);
  const id = (process.argv[2] || (found ? found[1] : "")).trim();
  if (!id) {
    console.log("네이버 블로그 아이디가 비어 있어요. js/main.js 의 naverBlog 에 아이디를 넣어 주세요.");
    process.exit(1);
  }
  const res = await fetch("https://rss.blog.naver.com/" + encodeURIComponent(id) + ".xml");
  if (!res.ok) {
    console.log("RSS 를 불러오지 못했어요 (" + res.status + "). 아이디와 블로그 공개 설정을 확인해 주세요.");
    process.exit(1);
  }
  const posts = parseRss(await res.text());
  const out =
    "/* 네이버 블로그 글 목록 (자동 생성 파일이에요. 직접 고치지 마세요.)\n   sync-naver.bat 를 실행하면 이 파일이 새로 만들어져요. */\nwindow.NAVER_POSTS = " +
    JSON.stringify(posts, null, 2) +
    ";\n";
  await writeFile(path.join(root, "data", "naver-posts.js"), out, "utf8");
  console.log("네이버 블로그 글 " + posts.length + "개를 가져왔어요.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === here) await main();
