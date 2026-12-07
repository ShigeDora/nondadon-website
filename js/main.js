(function () {
  // ページの言語（<html lang="...">）に合わせて文言を切り替える
  var isEn = document.documentElement.lang === "en";
  var T = isEn
    ? { open: "Open menu", close: "Close menu", empty: "No news yet.",
        prev: "Newer news", next: "Older news", page: function (i) { return "Page " + i; } }
    : { open: "メニューを開く", close: "メニューを閉じる", empty: "お知らせはまだありません。",
        prev: "新しいお知らせへ", next: "過去のお知らせへ", page: function (i) { return i + "ページ目"; } };

  // メニュー（スマホ）
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? T.close : T.open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", T.open);
      }
    });
  }

  // お知らせ（新しい順に PER_PAGE 件ずつ表示し、ページを切り替えられるようにする）
  var list = document.getElementById("news-list");
  var pager = document.getElementById("news-pager");
  var PER_PAGE = 4;
  if (list) {
    var items = (window.NEWS || []).slice().sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
    var pages = Math.max(1, Math.ceil(items.length / PER_PAGE));

    var fmt = function (n) {
      var d = n.date.split("-");
      var s = d[0] + "." + d[1] + "." + d[2];
      if (n.end) {
        var e = n.end.split("-");
        s += "–" + (e[0] !== d[0] ? e[0] + "." : "") + e[1] + "." + e[2];
      }
      return s;
    };

    var render = function (page) {
      list.innerHTML = "";
      items.slice((page - 1) * PER_PAGE, page * PER_PAGE).forEach(function (n) {
        var li = document.createElement("li");
        var t = document.createElement("time");
        t.dateTime = n.date;
        t.textContent = fmt(n);
        var box = document.createElement("div");
        var title = document.createElement("span");
        title.className = "news-title";
        title.textContent = n.title;
        box.appendChild(title);
        if (n.body) {
          var body = document.createElement("span");
          body.className = "news-body";
          body.textContent = n.body;
          box.appendChild(body);
        }
        li.appendChild(t);
        li.appendChild(box);
        list.appendChild(li);
      });
      if (pager) renderPager(page);
    };

    var button = function (label, page, opts) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (opts.aria) b.setAttribute("aria-label", opts.aria);
      if (opts.current) b.setAttribute("aria-current", "page");
      if (opts.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        render(page);
        var sec = document.getElementById("news");
        if (sec && sec.getBoundingClientRect().top < 0) sec.scrollIntoView();
        var cur = pager.querySelector('[aria-current="page"]');
        if (cur) cur.focus();
      });
      return b;
    };

    var renderPager = function (page) {
      pager.innerHTML = "";
      if (pages < 2) { pager.hidden = true; return; }
      pager.hidden = false;
      pager.appendChild(button("‹", page - 1, { aria: T.prev, disabled: page === 1 }));
      for (var i = 1; i <= pages; i++) {
        pager.appendChild(button(String(i), i, { aria: T.page(i), current: i === page }));
      }
      pager.appendChild(button("›", page + 1, { aria: T.next, disabled: page === pages }));
    };

    if (!items.length) {
      list.innerHTML = '<li class="news-empty">' + T.empty + '</li>';
    } else {
      render(1);
    }
  }

  // 年
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
