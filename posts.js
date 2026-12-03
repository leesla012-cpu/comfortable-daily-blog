/* 편안한 일상 - 글 목록과 글 상세를 그리는 스크립트 */

var CATEGORIES = ["아침", "낮", "저녁", "밤", "병원 가는 날", "마음 기록"];
var NAVER_CAT = "네이버 블로그";

function sortedPosts() {
  var list = (window.POSTS || []).concat(window.NAVER_POSTS || []);
  list.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  return list;
}

function formatDate(iso) {
  var p = iso.split("-");
  return p[0] + "년 " + parseInt(p[1], 10) + "월 " + parseInt(p[2], 10) + "일";
}

function makeCard(post) {
  var meta = el("div", { "class": "meta" }, [
    el("span", { "class": "tag", text: post.category }),
    el("span", { text: formatDate(post.date) })
  ]);
  if (post.example) meta.appendChild(el("span", { "class": "tag example", text: "예시" }));

  var link = post.url
    ? el("a", { href: post.url, target: "_blank", rel: "noopener", text: post.title })
    : el("a", { href: "post.html?id=" + encodeURIComponent(post.id), text: post.title });
  if (post.url) meta.appendChild(el("span", { "class": "tag naver", text: "네이버 블로그" }));
  var h3 = el("h3", {}, [link]);
  return el("article", { "class": "card" }, [meta, h3, el("p", { text: post.oneLine })]);
}

function renderHome() {
  var host = document.getElementById("latest");
  if (!host) return;
  var list = sortedPosts().slice(0, 3);
  if (!list.length) {
    host.appendChild(el("p", { "class": "empty", text: "아직 올린 글이 없어요. 곧 첫 이야기를 들려드릴게요." }));
    return;
  }
  list.forEach(function (p) { host.appendChild(makeCard(p)); });
}

function renderList() {
  var host = document.getElementById("post-list");
  var filterHost = document.getElementById("filters");
  if (!host || !filterHost) return;

  var params = new URLSearchParams(location.search);
  var active = params.get("category") || "전체";
  var all = sortedPosts();
  var note = el("p", { "class": "section-sub", role: "status" });
  host.parentNode.insertBefore(note, host);

  function draw() {
    host.textContent = "";
    var shown = all.filter(function (p) {
      if (active === "전체") return true;
      if (active === NAVER_CAT) return !!p.url;
      return p.category === active;
    });
    note.textContent = "";
    if (active === NAVER_CAT) {
      note.appendChild(document.createTextNode("네이버 블로그에 올린 글이에요. 글을 누르면 네이버 블로그로 이동해요. "));
      if (naverUrl()) note.appendChild(el("a", { href: naverUrl(), target: "_blank", rel: "noopener", text: "네이버 블로그 바로가기" }));
    }
    if (!shown.length) {
      host.appendChild(el("p", { "class": "empty", text: active === NAVER_CAT ? "아직 가져온 네이버 블로그 글이 없어요. 네이버에 글을 올린 뒤 sync-naver.bat 을 실행해 주세요." : "이 분류에는 아직 글이 없어요." }));
    }
    shown.forEach(function (p) { host.appendChild(makeCard(p)); });
    Array.prototype.forEach.call(filterHost.children, function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === active ? "true" : "false");
    });
  }

  ["전체"].concat(CATEGORIES, naverUrl() ? [NAVER_CAT] : []).forEach(function (c) {
    var b = el("button", { type: "button", "data-cat": c, text: c, "aria-pressed": "false" });
    b.addEventListener("click", function () { active = c; draw(); });
    filterHost.appendChild(b);
  });
  draw();
}

function renderPost() {
  var host = document.getElementById("article");
  if (!host) return;

  var id = new URLSearchParams(location.search).get("id");
  var all = sortedPosts();
  var idx = -1;
  all = all.filter(function (p) { return !p.url; });
  all.forEach(function (p, i) { if (p.id === id) idx = i; });

  if (idx < 0) {
    document.title = "글을 찾을 수 없어요 | " + SITE.name;
    host.appendChild(el("h1", { text: "글을 찾을 수 없어요" }));
    host.appendChild(el("p", {}, [el("a", { href: "posts.html", text: "글 목록으로 돌아가기" })]));
    return;
  }

  var post = all[idx];
  document.title = post.title + " | " + SITE.name;

  var meta = el("div", { "class": "meta" }, [
    el("span", { "class": "tag", text: post.category }),
    el("span", { text: formatDate(post.date) })
  ]);
  host.appendChild(meta);
  host.appendChild(el("h1", { text: post.title }));

  if (post.example) {
    host.appendChild(el("div", { "class": "example-note", text:
      "이 글은 예시예요. 틀을 보여 드리려고 만든 글이라 실제 이야기가 아니에요. data/posts.js 에서 내용을 직접 고쳐 주세요." }));
  }

  host.appendChild(el("div", { "class": "oneline" }, [
    el("b", { text: "오늘의 한 줄" }),
    el("span", { text: post.oneLine })
  ]));

  post.sections.forEach(function (s) {
    if (s.heading) host.appendChild(el("h2", { text: s.heading }));
    s.text.split("\n").forEach(function (line) {
      if (line.trim()) host.appendChild(el("p", { text: line }));
    });
  });

  if (post.joy) {
    host.appendChild(el("div", { "class": "joy" }, [
      el("b", { text: "오늘의 작은 기쁨" }),
      el("span", { text: post.joy })
    ]));
  }

  host.appendChild(el("p", { "class": "ai-note", text: "이 글은 생성형 AI의 도움을 받아 썼어요." }));

  var copyBtn = el("button", { "class": "btn ghost", type: "button", text: "네이버 블로그용으로 복사" });
  var copyMsg = el("span", { "class": "ai-note", role: "status" });
  copyBtn.addEventListener("click", function () {
    var lines = [post.title, "", "[오늘의 한 줄] " + post.oneLine, ""];
    post.sections.forEach(function (s) {
      if (s.heading) lines.push("■ " + s.heading);
      lines.push(s.text.replace(/\n/g, "\n\n"), "");
    });
    if (post.joy) lines.push("[오늘의 작은 기쁨] " + post.joy, "");
    lines.push("이 글은 생성형 AI의 도움을 받아 썼어요.");
    var text = lines.join("\n");
    function done(ok) { copyMsg.textContent = ok ? " 복사했어요. 네이버 글쓰기 화면에 붙여 넣어 주세요." : " 복사하지 못했어요. 글을 직접 선택해서 복사해 주세요."; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });
  host.appendChild(el("div", {}, [copyBtn, copyMsg]));

  var pager = el("nav", { "class": "pager", "aria-label": "이전 글과 다음 글" });
  var newer = all[idx - 1];
  var older = all[idx + 1];
  if (older) {
    pager.appendChild(el("a", { href: "post.html?id=" + encodeURIComponent(older.id), "class": "prev" }, [
      el("small", { text: "이전 글" }), document.createTextNode(older.title)
    ]));
  }
  if (newer) {
    pager.appendChild(el("a", { href: "post.html?id=" + encodeURIComponent(newer.id), "class": "next" }, [
      el("small", { text: "다음 글" }), document.createTextNode(newer.title)
    ]));
  }
  if (pager.children.length) host.appendChild(pager);
}

document.addEventListener("DOMContentLoaded", function () {
  renderHome();
  renderList();
  renderPost();
});
