/* 편안한 일상 - 공통 스크립트
   블로그 이름, 소개, 이메일, SNS 주소는 아래 SITE 에서 한 번에 바꿀 수 있어요. */

var SITE = {
  name: "편안한 일상",
  tagline: "유방암과 함께 지내는 저의 하루를 천천히 적어요.",
  url: "",            // 블로그 주소가 생기면 여기에 넣어 주세요. 예: "https://내이름.github.io"
  email: "",          // 예: "hello@example.com"
  naverBlog: "leesla0308",      // 네이버 블로그 아이디. 주소가 blog.naver.com/abc123 이면 "abc123" 만 넣어 주세요.
  sns: [
    // { label: "인스타그램", url: "https://instagram.com/내아이디" }
  ]
};

var NAV = [
  ["index.html", "홈"],
  ["posts.html", "글"],
  ["about.html", "소개"],
  ["contact.html", "연락"]
];

function naverUrl() {
  return SITE.naverBlog ? "https://blog.naver.com/" + encodeURIComponent(SITE.naverBlog) : "";
}

var DISCLAIMER =
  "이 블로그는 개인의 일상 기록이에요. 의학적인 조언이 아니며, 치료와 건강에 관한 일은 꼭 담당 의료진과 상의해 주세요.";

function currentFile() {
  var f = location.pathname.split("/").pop();
  return f === "" ? "index.html" : f;
}

function el(tag, attrs, children) {
  var node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
  }
  (children || []).forEach(function (c) { node.appendChild(c); });
  return node;
}

function applyTheme(t) {
  if (t) document.documentElement.setAttribute("data-theme", t);
  else document.documentElement.removeAttribute("data-theme");
}

function isDark() {
  var t = document.documentElement.getAttribute("data-theme");
  if (t) return t === "dark";
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function buildHeader() {
  var host = document.getElementById("site-header");
  if (!host) return;

  var header = el("header", { "class": "site-header" });
  var inner = el("div", { "class": "container wide header-inner" });

  var brand = el("a", { "class": "brand", href: "index.html" }, [
    el("span", { "class": "brand-dot", "aria-hidden": "true" }),
    el("span", { text: SITE.name })
  ]);

  var nav = el("nav", { "class": "nav", id: "main-nav", "aria-label": "주요 메뉴" });
  var here = currentFile();
  if (here === "post.html") here = "posts.html";
  NAV.forEach(function (n) {
    var a = el("a", { href: n[0], text: n[1] });
    if (n[0] === here) a.setAttribute("aria-current", "page");
    nav.appendChild(a);
  });
  if (naverUrl()) {
    var ext = el("a", { href: naverUrl(), target: "_blank", rel: "noopener", text: "네이버 블로그 \u2197" });
    ext.setAttribute("aria-label", "네이버 블로그 (새 창으로 열려요)");
    nav.appendChild(ext);
  }

  var themeBtn = el("button", { "class": "icon-btn", type: "button", "aria-label": "화면 밝기 바꾸기" });
  function setLabel() { themeBtn.textContent = isDark() ? "밝게" : "어둡게"; }
  setLabel();
  themeBtn.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    setLabel();
  });

  var menuBtn = el("button", {
    "class": "icon-btn menu-btn", type: "button",
    "aria-expanded": "false", "aria-controls": "main-nav", text: "메뉴"
  });
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  var tools = el("div", { "class": "header-tools" }, [themeBtn, menuBtn]);
  inner.appendChild(brand);
  inner.appendChild(nav);
  inner.appendChild(tools);
  header.appendChild(inner);
  host.replaceWith(header);
}

function buildFooter() {
  var host = document.getElementById("site-footer");
  if (!host) return;

  var footer = el("footer", { "class": "site-footer" });
  var inner = el("div", { "class": "container wide" });

  inner.appendChild(el("p", { text: DISCLAIMER }));
  inner.appendChild(el("p", { text: "글은 생성형 AI의 도움을 받아 다정한 말투로 다듬어 쓰고 있어요." }));

  var links = el("div", { "class": "footer-links" });
  if (naverUrl()) links.appendChild(el("a", { href: naverUrl(), text: "네이버 블로그", target: "_blank", rel: "noopener" }));
  if (SITE.email) links.appendChild(el("a", { href: "mailto:" + SITE.email, text: "이메일" }));
  SITE.sns.forEach(function (s) {
    links.appendChild(el("a", { href: s.url, text: s.label, target: "_blank", rel: "noopener" }));
  });
  if (links.children.length) inner.appendChild(links);

  inner.appendChild(el("p", { text: "\u00A9 " + new Date().getFullYear() + " " + SITE.name }));
  footer.appendChild(inner);
  host.replaceWith(footer);
}

function fillSiteText() {
  document.querySelectorAll("[data-site='tagline']").forEach(function (n) { n.textContent = SITE.tagline; });
  document.querySelectorAll("[data-site='name']").forEach(function (n) { n.textContent = SITE.name; });
}

function buildContact() {
  var host = document.getElementById("contact-list");
  if (!host) return;
  var any = false;
  if (naverUrl()) {
    host.appendChild(el("li", {}, [
      document.createTextNode("네이버 블로그: "),
      el("a", { href: naverUrl(), target: "_blank", rel: "noopener", text: naverUrl() })
    ]));
    any = true;
  }
  if (SITE.email) {
    var li = el("li", {}, [
      document.createTextNode("이메일: "),
      el("a", { href: "mailto:" + SITE.email, text: SITE.email })
    ]);
    host.appendChild(li);
    any = true;
  }
  SITE.sns.forEach(function (s) {
    host.appendChild(el("li", {}, [
      document.createTextNode(s.label + ": "),
      el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.url })
    ]));
    any = true;
  });
  if (!any) {
    host.appendChild(el("li", {
      text: "연락처를 준비하고 있어요. js/main.js 파일의 SITE 부분에 이메일과 SNS 주소를 넣으면 이곳에 나타나요."
    }));
  }
}

function buildNaverFlow() {
  var tile = document.getElementById("flow-naver");
  if (tile && !naverUrl()) tile.remove();
}

function buildNaverBox() {
  var host = document.getElementById("naver-box");
  if (!host) return;
  if (!naverUrl()) { host.remove(); return; }
  host.appendChild(el("h2", { "class": "section-title", text: "네이버 블로그에서도 만나요" }));
  host.appendChild(el("p", { text: "같은 이야기를 네이버 블로그에도 올리고 있어요. 이웃으로 함께해 주세요." }));
  host.appendChild(el("a", { "class": "btn ghost", href: naverUrl(), target: "_blank", rel: "noopener", text: "네이버 블로그 가기" }));
}

document.addEventListener("DOMContentLoaded", function () {
  buildHeader();
  buildNaverBox();
  buildNaverFlow();
  buildFooter();
  fillSiteText();
  buildContact();
});
