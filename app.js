// app.js
(() => {
  const workSets = [
    {
      label: "現在",
      caption: "現在の作品",
      works: [
        {
          title: "逃げる机",
          status: "試作 v2 製作中",
          statusClass: "progress",
          tags: ["機構", "動く", "試作"],
          look: "机が逃げて宿題ができません！",
          gimmick: "足で歩く机（普段動かない前提を壊す）",
          bullets: ["重心と転倒対策", "足機構の小型化（v2）", "v1→v2改善（動作／強度／メンテ性）"],
          note: "材料購入 → 試作v1完成 → v2（小型で実際に動くモデル）製作中",
          image: "images/desk_placeholder.svg",
          alt: "逃げる机（仮イメージ）",
          link: "#",
        },
        {
          title: "1円より小さいバラ",
          status: "完成",
          statusClass: "normal",
          tags: ["折り紙", "極小", "手作業"],
          look: "小さすぎて、作ったと信じられない。",
          gimmick: "道具に頼らず、すべて指で追って折る",
          bullets: ["破れない折り筋の作り方", "精度が出る折り順", "崩れない調整"],
          note: "",
          image: "images/rose.jpg",
          alt: "1円玉より小さい折り紙のバラ",
          link: "#",
        },
        {
          title: "押すと球になるペーパークラフト",
          status: "体験できる",
          statusClass: "interactive",
          tags: ["紙工作", "変形", "押す"],
          look: "最初は平面。押すと、立体が生まれる。",
          gimmick: "押す場所がトリガーになって球体へ変形",
          bullets: ["折り線・切り込みの設計", "トリガー位置の調整", "耐久・形状保持"],
          note: "",
          image: "images/sphere.jpg",
          alt: "押すと球になるペーパークラフト",
          link: "#",
        },
      ],
    },
    {
      label: "過去",
      caption: "過去の作品（仮）",
      works: [
        {
          title: "過去作品A（仮）",
          status: "アーカイブ",
          statusClass: "normal",
          tags: ["試作", "記録"],
          look: "ここに一言キャッチ",
          gimmick: "ここに仕掛けの説明",
          bullets: ["ポイント1", "ポイント2", "ポイント3"],
          note: "",
          image: "images/desk_placeholder.svg",
          alt: "過去作品A（仮）",
          link: "#",
        },
        {
          title: "過去作品B（仮）",
          status: "アーカイブ",
          statusClass: "normal",
          tags: ["紙", "試作"],
          look: "ここに一言キャッチ",
          gimmick: "ここに仕掛けの説明",
          bullets: ["ポイント1", "ポイント2", "ポイント3"],
          note: "",
          image: "images/desk_placeholder.svg",
          alt: "過去作品B（仮）",
          link: "#",
        },
        {
          title: "過去作品C（仮）",
          status: "アーカイブ",
          statusClass: "normal",
          tags: ["機構", "試作"],
          look: "ここに一言キャッチ",
          gimmick: "ここに仕掛けの説明",
          bullets: ["ポイント1", "ポイント2", "ポイント3"],
          note: "",
          image: "images/desk_placeholder.svg",
          alt: "過去作品C（仮）",
          link: "#",
        },
      ],
    },
  ];

  function setBadgeClass(badgeEl, kind) {
    badgeEl.classList.remove("badge--progress", "badge--interactive");
    if (kind === "progress") badgeEl.classList.add("badge--progress");
    if (kind === "interactive") badgeEl.classList.add("badge--interactive");
  }

  function updateTimelineFill(range) {
    const max = Number(range.max) || 0;
    const p = max === 0 ? 0 : (Number(range.value) / max) * 100;
    document.querySelector(".timeline")?.style.setProperty("--p", `${p}%`);
  }

  function renderSet(index) {
    const set = workSets[index];
    if (!set) return;

    const grid = document.getElementById("worksGridA");
    const caption = document.getElementById("worksCaption");
    const labelTitle = document.querySelector(".timeline__labelTitle");

    if (caption) caption.textContent = set.caption ?? set.label;
    if (labelTitle) labelTitle.textContent = set.label;

    if (!grid) return;

    // 切替の出現感
    grid.classList.add("is-switching");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => grid.classList.remove("is-switching"));
    });

    const cards = [...grid.querySelectorAll(".card[data-slot]")];

    cards.forEach((card) => {
      const slot = Number(card.dataset.slot);
      const w = set.works[slot];
      if (!w) return;

      const img = card.querySelector(".card__media img");
      const badge = card.querySelector(".badge");
      const chips = card.querySelector(".chips");
      const title = card.querySelector(".card__title");
      const lookStrong = card.querySelector(".mode--look strong");
      const gimmickP = card.querySelector(".mode--gimmick");
      const bullets = card.querySelector(".bullets");
      const note = card.querySelector(".note");
      const link = card.querySelector(".card__link");

      if (img) { img.src = w.image; img.alt = w.alt ?? "作品画像"; }
      if (badge) { badge.textContent = w.status; setBadgeClass(badge, w.statusClass); }

      if (chips) {
        chips.innerHTML = "";
        (w.tags ?? []).forEach((t) => {
          const span = document.createElement("span");
          span.className = "chip";
          span.textContent = t;
          chips.appendChild(span);
        });
      }

      if (title) title.textContent = w.title;
      if (lookStrong) lookStrong.textContent = w.look ?? "";
      if (gimmickP) gimmickP.innerHTML = `<strong>仕掛け：</strong>${w.gimmick ?? ""}`;

      if (bullets) {
        bullets.innerHTML = "";
        (w.bullets ?? []).forEach((b) => {
          const li = document.createElement("li");
          li.textContent = b;
          bullets.appendChild(li);
        });
      }

      if (note) note.textContent = w.note ?? "";
      if (link) link.href = w.link ?? "#";
    });
  }

  // ヌルッと動いて、表示は段階固定
  let currentIndex = 0;
  let isSnapping = false;

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function nearestIndex(v, maxIndex) {
    return Math.round(clamp(v, 0, maxIndex));
  }

  function snapRangeTo(range, targetValue, durationMs = 180) {
    if (isSnapping) return;
    isSnapping = true;

    const start = Number(range.value);
    const end = targetValue;
    const t0 = performance.now();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const t = Math.min(1, (now - t0) / durationMs);
      const v = start + (end - start) * easeOutCubic(t);

      range.value = String(v);
      updateTimelineFill(range);

      if (t < 1) requestAnimationFrame(tick);
      else {
        range.value = String(end);
        updateTimelineFill(range);
        isSnapping = false;
      }
    };

    requestAnimationFrame(tick);
  }

  function initTimeline() {
    const range = document.getElementById("timeline");
    if (!range) return;

    const maxIndex = Math.max(0, workSets.length - 1);

    // つまみは滑らか
    range.min = "0";
    range.max = String(maxIndex);
    range.step = "0.01";
    range.value = "0";

    currentIndex = 0;
    renderSet(0);
    updateTimelineFill(range);

    const onInput = () => {
      if (isSnapping) return;

      const v = Number(range.value);
      updateTimelineFill(range);

      // 表示は段階固定
      const idx = nearestIndex(v, maxIndex);
      if (idx !== currentIndex) {
        currentIndex = idx;
        renderSet(currentIndex);
      }
    };

    const onChange = () => {
      // 離したら最寄り段階へスナップ
      snapRangeTo(range, currentIndex, 180);
    };

    range.addEventListener("input", onInput);
    range.addEventListener("change", onChange);
  }

  document.addEventListener("DOMContentLoaded", initTimeline);
})();
