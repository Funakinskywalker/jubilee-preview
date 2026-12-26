(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';

  const header = $(".site-head");
  const languageButton = $(".language-toggle");
  const isEnglish = () => document.documentElement.lang === "en";
  const menu = $(".menu-toggle");
  const nav = $("#site-nav");
  const mobileMenu = matchMedia("(max-width: 1000px)");

  function showMenu(open) {
    header.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
    const label = isEnglish() ? (open ? "Close menu" : "Open menu") : (open ? "メニューを閉じる" : "メニューを開く");
    menu.setAttribute("aria-label", label);
  }
  menu.addEventListener("click", () => {
    const open = !header.classList.contains("menu-open");
    showMenu(open);
    if (open) {
      nav.scrollTop = 0;
      $("a", nav).focus({preventScroll: true});
    }
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) showMenu(false);
  });
  header.addEventListener("focusout", event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) showMenu(false);
  });
  mobileMenu.addEventListener("change", () => showMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      showMenu(false);
      menu.focus();
    }
  });

  languageButton.addEventListener("click", () => {
    const english = !isEnglish();
    const visibleSection = $$("main > *").find(section => section.getBoundingClientRect().bottom > header.offsetHeight + 20);
    const top = visibleSection?.getBoundingClientRect().top;
    document.documentElement.lang = english ? "en" : "ja";
    $(".slide-status").textContent = "";
    jubileeLanguage.render(document.documentElement);
    languageButton.lang = english ? "ja" : "en";
    languageButton.textContent = english ? "JP" : "EN";
    languageButton.setAttribute("aria-label", english ? "JP · 日本語" : "EN · English");
    showMenu(false);
    if (visibleSection && scrollY > 0) {
      const change = visibleSection.getBoundingClientRect().top - top;
      window.scrollBy({top:change, behavior:"instant"});
    }
  });

  const homeWatcher = new IntersectionObserver(([entry]) => {
    header.classList.toggle("scrolled", !entry.isIntersecting);
  }, {rootMargin: "-110px 0px 0px"});
  homeWatcher.observe($(".hero"));

  // Keep photographs still until the visitor chooses to advance.
  const gallery = $(".hero-visual");
  const slides = $$(".hero-slide", gallery);
  let slide = 0;

  function moveSlide(by) {
    slide = (slide + by + slides.length) % slides.length;
    slides.forEach((photo, i) => {
      photo.classList.toggle("current", i === slide);
      photo.setAttribute("aria-hidden", String(i !== slide));
    });
    $(".slide-num", gallery).textContent = String(slide + 1).padStart(2, "0");
    $(".track span", gallery).style.transform = "translateX(" + slide * 100 + "%)";
    const position = isEnglish() ? "Photo " + (slide + 1) + " of " + slides.length + ". " : (slide + 1) + "枚目、";
    $(".slide-status", gallery).textContent = position + slides[slide].alt;
  }
  $(".prev", gallery).addEventListener("click", () => moveSlide(-1));
  $(".next", gallery).addEventListener("click", () => moveSlide(1));
  gallery.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveSlide(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  const photoFrame = $("#hero-photos");
  let touch = null;
  photoFrame.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  photoFrame.addEventListener("touchend", event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.35) moveSlide(dx < 0 ? 1 : -1);
    touch = null;
  }, {passive: true});
  photoFrame.addEventListener("touchcancel", () => { touch = null; });

  const tabs = $$(".class-chooser [role=tab]");
  function selectTab(active) {
    tabs.forEach(tab => {
      const selected = tab === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !selected;
      if (selected) $("img", panel).loading = "eager";
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
      const n = tabs.length;
      const position = { ArrowRight: (index + 1) % n, ArrowLeft: (index + n - 1) % n, Home: 0, End: n - 1 }[event.key];
      if (position === undefined) return;
      event.preventDefault();
      tabs[position].focus();
      selectTab(tabs[position]);
    });
  });

  // Dates are displayed in Japan time. Each story links back to a public source.
  const blog = "https://www.jubilee-i.com/info/news/";
  const news = {
    concert: {
      date: "2026.12.14", tag: "園の行事", title: "クリスマスコンサートを開催しました",
      text: "朝はいつもと違う雰囲気に、ちょっぴり緊張した子どもたち。本番ではみんなが舞台に立ち、毎日練習してきた英語の劇と歌を披露しました。<br><br>年長さんにとっては、じゅばりーで最後のクリスマスコンサート。せりふや演技も友だちと話し合いながら作り上げました。温かい拍手をありがとうございました。",
      source: blog + "509-2026-10-26-02-16-63",
      insta: "https://www.instagram.com/jubilee.inter/reel/Dg6E3CrsaA_/"
    },
    baby: {
      date: "2026.11.30", tag: "親子クラス", title: "親子で楽しむベビークラス",
      text: "ハイハイができるようになった頃から1歳半までのお子さまと、保護者の方が一緒に参加するクラスです。歌や絵本、からだを動かす遊びで、英語の音やリズムを楽しみます。<h3>2027年1月〜3月の開催予定</h3><p>1月27日（水）<br>2月3日（水）・10日（水）・24日（水）<br>3月3日（水）</p><p>各日 10:30〜11:10</p><p>通常の保育とは別の親子クラスです。日程や空き状況は園の公式フォームまたはInstagramのDMでご確認ください。</p>",
      insta: "https://www.instagram.com/jubilee.inter/reel/DgXh71DP2_x/",
      source: blog + "499-2026-09-29-01-16-33"
    },
    harvest: {
      date: "2026.11.12", tag: "園の生活", title: "年長さん、園の畑でお芋掘り",
      text: "5月にみんなで植えたサツマイモの苗。秋晴れの園庭で、年長さんがお芋掘りをしました。土の中から次々に大きなお芋が顔を出し、子どもたちから歓声が上がりました。",
      source: blog + "506-2026-10-26-02-16-60"
    },
    science: {
      date: "2026.10.26", tag: "学び", title: "10円玉をぴかぴかにするには？",
      text: "ケチャップとレモン汁とマヨネーズ。どれで磨くと、10円玉がきれいになるでしょう。年中と年長の子どもたちは、まず自分で予想を立ててから、身近なものを使って変化を確かめました。",
      source: blog + "503-2026-10-26-02-16-59"
    },
    sports: {
      date: "2026.10.14", tag: "園の行事", title: "家族も一緒に、スポーツデー",
      text: "10月10日の運動会。友だちと力を合わせる競技や、親子対抗リレーで園庭がにぎわいました。練習のときから子どもたちを応援してくださったご家族の皆さま、ありがとうございました。",
      source: blog + "502-2026-10-12-09-06-19"
    }
  };

  const dialog = $("#info-dialog");
  const content = $("#dialog-content");
  const heading = $("#dialog-heading");
  const close = $(".close", dialog);

  function details(label, title, body) {
    $(".dialog-kicker", dialog).textContent = label;
    heading.textContent = title;
    content.innerHTML = body;
    if (isEnglish()) jubileeLanguage.render($(".modal-body", dialog));
    if (!dialog.open) dialog.showModal();
    $(".modal-body", dialog).scrollTop = 0;
    close.focus({preventScroll: true});
  }
  const external = (label, href, style = "link-button") =>
    '<a class="' + style + '" target="_blank" rel="noopener noreferrer" href="' + href + '">' + label + icon("external") + '</a>';
  const contactButton = '<button type="button" class="pill coral" data-visit>' + icon("mail") + '見学・お問い合わせ' + icon("right") + '</button>';

  function openVisit() {
    details("Visit us", "見学・お問い合わせ",
      '<p>園を見学したい方は、公式フォームで「見学について」を選び、お子さまの年齢とご希望の時期をお知らせください。入園や空き状況のご相談も受け付けています。</p>' +
      '<div class="modal-actions">' + external(icon("mail") + "園の公式フォームを開く", "https://www.jubilee-i.com/info/contact", "pill coral") +
      '<p class="note">フォームは別のタブで開きます。見学日時は園からの連絡をお待ちください。</p></div>' +
      '<div class="call-out"><h3>お急ぎの方はお電話で</h3><a class="tel" href="tel:0774953995">' + icon("tel") + '0774-95-3995</a>' +
      '<p class="note">フォームへのお返事に2〜3営業日かかる場合があります。</p></div>');
  }

  function openNews() {
    const articles = Object.entries(news).map(([key, item]) =>
      '<button class="news-row" type="button" data-article="' + key + '"><time datetime="' + item.date.replaceAll(".", "-") + '">' +
      item.date + '</time><span class="news-tag">' + item.tag + '</span><span>' + item.title + '</span>' + icon("chevron") + '</button>'
    ).join("");
    details("News", "お知らせ", '<div class="news-list">' + articles + '</div><div class="modal-actions">' + external("園ブログをもっと見る", "https://www.jubilee-i.com/info/news") + '</div>');
  }

  function openArticle(key) {
    const item = news[key];
    if (!item) return;
    const links = external("園ブログで読む", item.source) + (item.insta ? external("Instagramで見る", item.insta) : "");
    details("News", item.title, '<div class="story-meta"><time>' + item.date + '</time><span class="news-tag">' + item.tag +
      '</span></div><div class="article-body">' + item.text + '</div><div class="article-links">' + links + '</div>' +
      (key === "baby" ? '<div class="modal-actions">' + contactButton + '</div>' : "") +
      '<button class="link-button news-back" type="button" data-news>' + icon("right") + 'お知らせ一覧へ</button>');
  }

  function openPrices() {
    details("Tuition", "保育料と諸費用",
      '<p>月額保育料の目安です。通園日数やご希望のコースによって金額が変わります。</p>' +
      '<dl class="fees"><div><dt>1歳児<small>週2日から</small></dt><dd>48,500円〜</dd></div>' +
      '<div><dt>2歳児<small>週3日から</small></dt><dd>60,000円〜</dd></div>' +
      '<div><dt>年少〜年長<small>週5日ショート</small></dt><dd>82,500円〜</dd></div></dl>' +
      '<h3>別途かかる費用</h3><p>入園金 100,000円、年会費 50,000円、教育施設費 月4,500円。おやつは1食150円、給食は注文された場合に1食400円です。</p>' +
      '<p class="note">2026年12月に園サイトで確認した金額です。ご入園年度の費用と募集状況は園にご確認ください。</p>' +
      external("園の入園案内を確認する", "https://www.jubilee-i.com/info/info") +
      '<div class="modal-actions">' + contactButton + '</div>');
  }

  function openCurriculum() {
    details("Learning", "じゅばりーのカリキュラム",
      '<h3>毎日のことばと英語のレッスン</h3><p>英語の挨拶や会話を生活の中で繰り返しながら、毎日のレッスンで聞く・話す・読む・書く力を育みます。年中と年長は合同で、習熟度に合わせて4グループに分かれます。</p>' +
      '<h3>実験とロボットプログラミング</h3><p>年中からは英語で科学の実験やロボット作りに挑戦します。思ったように動かないときは、どこを変えたらよいか考え、もう一度試してみます。</p>' +
      '<h3>日本語で考える時間</h3><p>ロングコースでは16時から、ひらがなや数を身近なものと結びつけて学びます。何を聞かれたのかを理解して、自分の考えを相手に伝える練習もします。</p>' +
      '<h3>音楽・体育・手先を使う活動</h3><p>音を聴いて合奏したり、跳び箱や鉄棒に挑戦したり。指先で細かなものを扱う活動にもじっくり取り組みます。</p>' +
      '<div class="modal-actions">' + external("カリキュラムの詳細を読む", "https://www.jubilee-i.com/curriculum", "pill outline") + '</div>');
  }

  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-visit],[data-news],[data-article],[data-prices],[data-curriculum]");
    if (!trigger) return;
    event.preventDefault();
    const action = trigger.dataset;
    if ("visit" in action) openVisit();
    if ("news" in action) openNews();
    if ("article" in action) openArticle(action.article);
    if ("prices" in action) openPrices();
    if ("curriculum" in action) openCurriculum();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();

