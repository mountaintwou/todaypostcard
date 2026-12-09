const allPoems = [
  ...(typeof poemsData1 !== "undefined" ? poemsData1 : []),
  ...(typeof poemsData2 !== "undefined" ? poemsData2 : []),
  ...(typeof poemsData3 !== "undefined" ? poemsData3 : []),
  ...(typeof poemsData4 !== "undefined" ? poemsData4 : []),
  ...(typeof poemsData5 !== "undefined" ? poemsData5 : []),
  ...(typeof poemsData6 !== "undefined" ? poemsData6 : [])
];

let currentPoem = null;
let lastIndex = -1;
let activeModalPost = null;
let modalSeason = "spring";

const bgImageCache = {};

const screens = {
  intro: document.getElementById("introScreen"),
  poem: document.getElementById("poemScreen"),
  board: document.getElementById("boardScreen")
};

const poemPoolInfo = document.getElementById("poemPoolInfo");
const poemTitle = document.getElementById("poemTitle");
const poemAuthor = document.getElementById("poemAuthor");
const poemTags = document.getElementById("poemTags");
const poemBody = document.getElementById("poemBody");
const postcard = document.getElementById("postcard");
const postPoemSelect = document.getElementById("postPoemSelect");

function htmlToPlainLines(htmlStr = "") {
  return String(htmlStr)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?p[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split("\n")
    .map((line) => line.trimEnd());
}

function populatePoemSelect() {
  if (!postPoemSelect) return;
  postPoemSelect.innerHTML = `<option value="">엽서에 시 함께 담기 (선택 안 함)</option>`;
  allPoems.forEach((poem, index) => {
    const opt = document.createElement("option");
    opt.value = String(index);
    opt.textContent = `${poem.title} - ${poem.author}`;
    postPoemSelect.appendChild(opt);
  });
}

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.remove("active"));
  if (screens[name]) {
    screens[name].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

const bgChips = document.querySelectorAll(".bg-chip");
function setBackground(season) {
  document.body.classList.remove("bg-spring", "bg-summer", "bg-autumn");
  document.body.classList.add(`bg-${season}`);
  bgChips.forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.bg === season);
  });
  modalSeason = season;
  syncModalBgChips(season);
  localStorage.setItem("postcard_bg_season", season);
}

bgChips.forEach((chip) => {
  chip.addEventListener("click", () => setBackground(chip.dataset.bg));
});

function drawRandomPoem() {
  if (!allPoems.length) {
    poemTitle.textContent = "시를 불러오지 못했습니다";
    poemBody.textContent = "poems1.js ~ poems6.js 파일 경로를 확인해주세요.";
    return;
  }

  let idx = Math.floor(Math.random() * allPoems.length);
  if (allPoems.length > 1 && idx === lastIndex) {
    idx = (idx + 1) % allPoems.length;
  }
  lastIndex = idx;
  currentPoem = allPoems[idx];

  poemPoolInfo.textContent = `전체 ${allPoems.length}편 중 오늘의 한 편`;
  poemTitle.textContent = currentPoem.title;
  poemAuthor.textContent = `${currentPoem.author} 시인`;

  poemTags.innerHTML = "";
  if (Array.isArray(currentPoem.tags)) {
    currentPoem.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.className = "tag-badge";
      span.textContent = `#${tag}`;
      poemTags.appendChild(span);
    });
  }

  poemBody.innerHTML = currentPoem.body;

  postcard.style.animation = "none";
  void postcard.offsetWidth;
  postcard.style.animation = "fadeUp 0.35s ease";
}

document.getElementById("goIntroBtn").addEventListener("click", () => showScreen("intro"));

document.getElementById("startDrawBtn").addEventListener("click", () => {
  drawRandomPoem();
  showScreen("poem");
});

document.getElementById("redrawBtn").addEventListener("click", drawRandomPoem);

document.getElementById("introBoardBtn").addEventListener("click", () => {
  renderPosts();
  showScreen("board");
});

document.getElementById("backToPoemBtn").addEventListener("click", () => {
  if (!currentPoem) drawRandomPoem();
  showScreen("poem");
});

document.getElementById("writeFromPoemBtn").addEventListener("click", () => {
  if (currentPoem && postPoemSelect) {
    const foundIdx = allPoems.findIndex(
      (p) => p.title === currentPoem.title && p.author === currentPoem.author
    );
    if (foundIdx >= 0) {
      postPoemSelect.value = String(foundIdx);
    }
  }
  renderPosts();
  showScreen("board");
});

const STORAGE_KEY = "today_postcard_board_posts_v1";
const boardForm = document.getElementById("boardForm");
const boardList = document.getElementById("boardList");
const postNickname = document.getElementById("postNickname");
const postContent = document.getElementById("postContent");
const charCount = document.getElementById("charCount");

const defaultPosts = [
  {
    id: "sample-1",
    nickname: "이슬비",
    poemIndex: 0,
    poemLabel: allPoems[0] ? `${allPoems[0].title} - ${allPoems[0].author}` : "",
    content: "저녁 산책길에 문득 마음이 놓였던 구절이에요. 오늘 하루도 애썼다고 스스로에게 말해주고 싶습니다.",
    createdAt: "2026-12-09"
  }
];

function loadPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPosts));
      return [...defaultPosts];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function renderPosts() {
  const posts = loadPosts();
  boardList.innerHTML = "";

  if (!posts.length) {
    boardList.innerHTML = `<div class="post-card"><p class="post-content">아직 올라온 글이 없어요. 첫 번째 글을 남겨보세요!</p></div>`;
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement("article");
    card.className = "post-card";

    const top = document.createElement("div");
    top.className = "post-top";

    const authorEl = document.createElement("span");
    authorEl.className = "post-author";
    authorEl.textContent = post.nickname;

    const dateEl = document.createElement("span");
    dateEl.className = "post-meta";
    dateEl.textContent = post.createdAt;

    top.append(authorEl, dateEl);
    card.appendChild(top);

    if (post.poemLabel) {
      const refEl = document.createElement("div");
      refEl.className = "post-ref";
      refEl.textContent = `시: ${post.poemLabel}`;
      card.appendChild(refEl);
    }

    const contentEl = document.createElement("p");
    contentEl.className = "post-content";
    contentEl.textContent = post.content;
    card.appendChild(contentEl);

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const postcardBtn = document.createElement("button");
    postcardBtn.className = "make-postcard-btn";
    postcardBtn.type = "button";
    postcardBtn.textContent = "💌 엽서 사진 만들기";
    postcardBtn.addEventListener("click", () => openPostcardModal(post));

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.type = "button";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", () => {
      const updated = loadPosts().filter((item) => item.id !== post.id);
      savePosts(updated);
      renderPosts();
    });

    actions.append(postcardBtn, delBtn);
    card.appendChild(actions);

    boardList.appendChild(card);
  });
}

postContent.addEventListener("input", () => {
  charCount.textContent = `${postContent.value.length} / 1000`;
});

boardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nickname = postNickname.value.trim();
  const content = postContent.value.trim();
  if (!nickname || !content) return;

  const selectedVal = postPoemSelect ? postPoemSelect.value : "";
  const poemIndex = selectedVal !== "" ? Number(selectedVal) : null;
  const chosenPoem =
    poemIndex !== null && Number.isInteger(poemIndex) && allPoems[poemIndex]
      ? allPoems[poemIndex]
      : null;

  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const newPost = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nickname,
    poemIndex: chosenPoem ? poemIndex : null,
    poemLabel: chosenPoem ? `${chosenPoem.title} - ${chosenPoem.author}` : "",
    content,
    createdAt: dateStr
  };

  const posts = loadPosts();
  posts.unshift(newPost);
  savePosts(posts);

  postContent.value = "";
  charCount.textContent = "0 / 1000";
  renderPosts();
});

/* 시 + 코멘트 엽서 사진 생성 (Canvas) */
const postcardModal = document.getElementById("postcardModal");
const postcardCanvas = document.getElementById("postcardCanvas");
const modalBgChips = document.querySelectorAll(".modal-bg-chip");

function syncModalBgChips(season) {
  modalBgChips.forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.modalBg === season);
  });
}

modalBgChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    modalSeason = chip.dataset.modalBg;
    syncModalBgChips(modalSeason);
    if (activeModalPost) {
      renderPostcardCanvas(activeModalPost, modalSeason);
    }
  });
});

function loadBgImage(season) {
  const pathMap = {
    spring: "images/spring-bg.png",
    summer: "images/summer-bg.png",
    autumn: "images/autumn-bg.png"
  };
  const src = pathMap[season] || pathMap.spring;
  if (bgImageCache[src]) {
    return Promise.resolve(bgImageCache[src]);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      bgImageCache[src] = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text).split("\n");
  const lines = [];

  paragraphs.forEach((para) => {
    if (!para.trim()) {
      lines.push("");
      return;
    }
    let current = "";
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  });

  return lines;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function renderPostcardCanvas(post, season) {
  const ctx = postcardCanvas.getContext("2d");
  const W = postcardCanvas.width;
  const H = postcardCanvas.height;

  ctx.clearRect(0, 0, W, H);

  // 배경 이미지 그리기
  const bgImg = await loadBgImage(season);
  if (bgImg) {
    const scale = Math.max(W / bgImg.width, H / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.drawImage(bgImg, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = "#4b6352";
    ctx.fillRect(0, 0, W, H);
  }

  // 은은한 어두운 막
  ctx.fillStyle = "rgba(18, 20, 18, 0.36)";
  ctx.fillRect(0, 0, W, H);

  // 엽서 종이 카드
  const padX = 64;
  const padY = 74;
  const cardW = W - padX * 2;
  const cardH = H - padY * 2;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  roundRectPath(ctx, padX, padY, cardW, cardH, 32);
  ctx.fillStyle = "rgba(255, 252, 246, 0.94)";
  ctx.fill();
  ctx.restore();

  const innerX = padX + 52;
  const innerW = cardW - 104;
  let cursorY = padY + 66;

  // 게시글에 연결된 시 우선, 없으면 오늘 읽은 시(currentPoem) 자동 사용
  const poem =
    typeof post.poemIndex === "number" && allPoems[post.poemIndex]
      ? allPoems[post.poemIndex]
      : currentPoem;

  // 1. 위쪽: 오늘 읽은 시 영역
  if (poem) {
    ctx.fillStyle = "#3d5a45";
    ctx.font = '700 22px "MyCustomFont", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("오늘의 시", W / 2, cursorY);
    cursorY += 44;

    ctx.fillStyle = "#231f1c";
    ctx.font = '800 34px "MyCustomFont", sans-serif';
    ctx.fillText(poem.title, W / 2, cursorY);
    cursorY += 38;

    ctx.fillStyle = "#635950";
    ctx.font = '700 22px "MyCustomFont", sans-serif';
    ctx.fillText(`${poem.author} 시인`, W / 2, cursorY);
    cursorY += 36;

    ctx.font = '500 22px "MyCustomFont", sans-serif';
    ctx.fillStyle = "#231f1c";
    const plainLines = htmlToPlainLines(poem.body);
    const wrappedPoem = [];
    plainLines.forEach((l) => {
      if (!l.trim()) {
        wrappedPoem.push("");
      } else {
        wrappedPoem.push(...wrapTextLines(ctx, l, innerW));
      }
    });

    const maxPoemLines = 11;
    const shownPoemLines = wrappedPoem.slice(0, maxPoemLines);
    if (wrappedPoem.length > maxPoemLines) {
      shownPoemLines[maxPoemLines - 1] = `${shownPoemLines[maxPoemLines - 1].slice(0, -1)}…`;
    }

    shownPoemLines.forEach((line) => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += 34;
    });

    cursorY += 16;
    ctx.strokeStyle = "rgba(35, 31, 28, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(innerX, cursorY);
    ctx.lineTo(W - innerX, cursorY);
    ctx.stroke();
    cursorY += 42;
  }

  // 2. 아래쪽: 큰따옴표("") + 기울임체 코멘트 영역
  const quotedComment = `"${post.content.trim()}"`;

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#3a332d";
  ctx.font = 'italic 500 23px "MyCustomFont", serif';

  const commentLines = wrapTextLines(ctx, quotedComment, innerW);
  const maxCommentLines = 7;
  const shownCommentLines = commentLines.slice(0, maxCommentLines);
  if (commentLines.length > maxCommentLines) {
    shownCommentLines[maxCommentLines - 1] = `${shownCommentLines[maxCommentLines - 1].slice(0, -2)}…"`;
  }

  shownCommentLines.forEach((line) => {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 36;
  });
  ctx.restore();

  // 하단 날짜 & 타이틀
  ctx.textAlign = "right";
  ctx.fillStyle = "#635950";
  ctx.font = '600 19px "MyCustomFont", sans-serif';
  ctx.fillText(`오늘의 시 엽서 · ${post.createdAt}`, W - innerX, padY + cardH - 36);
}

function openPostcardModal(post) {
  activeModalPost = post;
  syncModalBgChips(modalSeason);
  postcardModal.classList.add("open");
  postcardModal.setAttribute("aria-hidden", "false");
  renderPostcardCanvas(post, modalSeason);
}

function closePostcardModal() {
  postcardModal.classList.remove("open");
  postcardModal.setAttribute("aria-hidden", "true");
  activeModalPost = null;
}

document.getElementById("closeModalBtn").addEventListener("click", closePostcardModal);
document.getElementById("cancelModalBtn").addEventListener("click", closePostcardModal);
postcardModal.addEventListener("click", (e) => {
  if (e.target === postcardModal) closePostcardModal();
});

document.getElementById("downloadPostcardBtn").addEventListener("click", () => {
  if (!activeModalPost) return;
  const link = document.createElement("a");
  const safeName = (activeModalPost.nickname || "엽서").replace(/[\/:*?"<>|]/g, "_");
  link.download = `오늘의시엽서_${safeName}_${activeModalPost.createdAt}.png`;
  link.href = postcardCanvas.toDataURL("image/png");
  link.click();
});

populatePoemSelect();
const savedBg = localStorage.getItem("postcard_bg_season") || "spring";
setBackground(savedBg);
poemPoolInfo.textContent = `총 ${allPoems.length}편의 시 준비됨`;