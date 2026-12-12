// 主應用程式控制器：畫面切換、三合一學習遊戲（完整播完不切音）、貼紙房、雙兔有聲小相簿與家長專區
(function () {
  const CONTENT = window.BUNNY_GAME_CONTENT || { zhWords: [], zhCompounds: [], enWords: [], rewardAudios: [] };
  const { STICKER_CATALOG, ROOM_SCENES, STORY_PAGES, BUNNIES, Store, AudioService, pickSmartWords, pickSmartCompounds } = window.BunnyEngine;

  const store = new Store();
  const audio = new AudioService(store);

  const TREATS = ["🍪", "🍓", "🍰", "🥕", "🍩", "🍮", "🍎"];

  let currentMode = null;
  let sessionState = null;
  let pendingAdvanceTimer = null;
  let currentAlbumIndex = 0;

  const screens = {
    welcome: document.getElementById("screen-welcome"),
    hub: document.getElementById("screen-hub"),
    game: document.getElementById("screen-game"),
    room: document.getElementById("screen-room"),
    album: document.getElementById("screen-album")
  };

  const elHubAvatar = document.getElementById("hub-mini-avatar");
  const elHubBunnyImg = document.getElementById("hub-bunny-img");
  const elHubSpeech = document.getElementById("hub-speech");
  const elHubStickerCount = document.getElementById("hub-sticker-count");
  const elHubAlbumBtn = document.getElementById("btn-hub-album");
  const elHubAlbumCount = document.getElementById("hub-album-count");
  const elRoomToAlbumBtn = document.getElementById("btn-room-to-album");

  const elGameBunnyActor = document.getElementById("game-bunny-actor");
  const elGameBunnyImg = document.getElementById("game-bunny-img");
  const elFlyingFx = document.getElementById("flying-fx-layer");
  const elPromptText = document.getElementById("game-prompt-text");
  const elProgressStars = document.getElementById("progress-stars");
  const elBoard = document.getElementById("game-board");

  const modalReward = document.getElementById("modal-reward");
  const modalGate = document.getElementById("modal-gate");
  const modalParent = document.getElementById("modal-parent");

  function clearPendingAdvance() {
    if (pendingAdvanceTimer) {
      clearTimeout(pendingAdvanceTimer);
      pendingAdvanceTimer = null;
    }
  }

  // 確保語音 100% 完整唸完後，再留一段自然停頓才換下一題（不論調多慢都絕不腰斬句子！）
  function speakThenAdvance(text, lang, pauseAfterMs, nextFn) {
    clearPendingAdvance();
    let advanced = false;
    const go = () => {
      if (advanced) return;
      advanced = true;
      clearPendingAdvance();
      pendingAdvanceTimer = setTimeout(() => {
        pendingAdvanceTimer = null;
        if (screens.game.classList.contains("active")) {
          nextFn();
        }
      }, pauseAfterMs);
    };
    // 安全保底：萬一瀏覽器音訊無回應，最長等 7.5 秒後放行
    pendingAdvanceTimer = setTimeout(go, 7500);
    audio.speak(text, lang, go);
  }

  function applySettingsToDOM() {
    document.body.classList.toggle("hide-bopomofo", !store.state.settings.showBopomofo);
    const bunny = BUNNIES[store.state.selectedBunny] || BUNNIES.blue;
    elHubAvatar.src = bunny.img;
    elHubBunnyImg.src = bunny.img;
    elGameBunnyImg.src = bunny.img;
    elHubStickerCount.textContent = `${store.state.unlockedStickers.length}/${STICKER_CATALOG.length}`;

    // 當貼紙集滿 32 張或已解鎖任何故事頁時，顯示「雙兔有聲小相簿」入口
    const showAlbumEntry = store.state.unlockedStickers.length >= STICKER_CATALOG.length || store.state.unlockedStories.length > 0;
    elHubAlbumBtn.classList.toggle("hidden", !showAlbumEntry);
    elRoomToAlbumBtn.classList.toggle("hidden", !showAlbumEntry);
    elHubAlbumCount.textContent = `${store.state.unlockedStories.length}/${STORY_PAGES.length}`;

    // 若貼紙已全數收集完畢且正在收集相簿，主畫面右下角第 4 格也可直接進入小相簿（小相簿右上角仍可隨時回貼紙房！）
    const fourthIcon = document.getElementById("hub-fourth-icon");
    const fourthTitle = document.getElementById("hub-fourth-title");
    const fourthSub = document.getElementById("hub-fourth-sub");
    if (store.state.unlockedStickers.length >= STICKER_CATALOG.length && store.state.unlockedStories.length < STORY_PAGES.length) {
      fourthIcon.textContent = "📖";
      fourthTitle.textContent = "雙兔小相簿";
      fourthSub.textContent = "讀故事看相片";
    } else {
      fourthIcon.textContent = "🏠";
      fourthTitle.textContent = "兔兔貼紙本";
      fourthSub.textContent = "佈置可愛房間";
    }
  }

  function showScreen(name) {
    clearPendingAdvance();
    Object.entries(screens).forEach(([k, sec]) => {
      sec.classList.toggle("active", k === name);
    });
    applySettingsToDOM();
  }

  function getBunny() {
    return BUNNIES[store.state.selectedBunny] || BUNNIES.blue;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  }

  function setPromptDisplay(rawText) {
    const safe = escapeHtml(rawText)
      .replace(/\[？\]/g, '<span class="blank-token">？</span>')
      .replace(/「[^」]+」/g, (m) => `<span class="nowrap-phrase">${m}</span>`);
    elPromptText.innerHTML = safe;
  }

  function maskCharWithToken(text, targetChar) {
    if (!text || !targetChar) return text;
    return String(text).split(targetChar).join("[？]");
  }

  function maskCharHtml(text, targetChar) {
    return escapeHtml(text).split(escapeHtml(targetChar)).join('<span class="blank-token">？</span>');
  }

  function renderProgress(done, total) {
    let html = "";
    for (let i = 0; i < total; i++) {
      html += `<span>${i < done ? "⭐" : "☆"}</span>`;
    }
    elProgressStars.innerHTML = html;
  }

  function triggerBunnyHappy(fxEmoji = "💖") {
    elGameBunnyActor.classList.remove("happy");
    void elGameBunnyActor.offsetWidth;
    elGameBunnyActor.classList.add("happy");
    elFlyingFx.textContent = fxEmoji;
    elFlyingFx.style.opacity = "1";
    elFlyingFx.style.transform = "translateY(-28px) scale(1.2)";
    elFlyingFx.style.transition = "all 0.55s ease-out";
    setTimeout(() => {
      elFlyingFx.style.opacity = "0";
      elFlyingFx.style.transform = "translateY(0) scale(0.7)";
    }, 560);
  }

  function randomCheer() {
    const cheers = getBunny().cheers;
    return cheers[Math.floor(Math.random() * cheers.length)];
  }

  // ===== 1. 選兔兔夥伴 =====
  document.querySelectorAll(".bunny-pick-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bunnyId = btn.dataset.bunny;
      store.state.selectedBunny = bunnyId;
      store.save();
      audio.sfxTap();
      const bunny = getBunny();
      elHubSpeech.textContent = `我是${bunny.name}，想玩哪一個呢？`;
      showScreen("hub");
      audio.speak(bunny.greeting, "zh");
    });
  });

  document.getElementById("btn-switch-bunny").addEventListener("click", () => {
    audio.sfxTap();
    showScreen("welcome");
    audio.speak("今天想跟誰一起玩呢", "zh");
  });

  document.getElementById("hub-bunny-tap").addEventListener("click", () => {
    audio.sfxTap();
    const msg = `${getBunny().shortName}陪妳一起玩，點下面的大圖案開始喔`;
    elHubSpeech.textContent = msg;
    audio.speak(msg, "zh");
  });

  // ===== 2. 啟動三種遊戲模式 =====
  document.querySelectorAll(".mode-card[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.sfxTap();
      startGame(btn.dataset.mode);
    });
  });

  document.getElementById("btn-game-home").addEventListener("click", () => {
    audio.sfxTap();
    clearPendingAdvance();
    audio.stopSpeech();
    showScreen("hub");
  });

  document.getElementById("btn-replay-voice").addEventListener("click", () => {
    audio.sfxTap();
    replayCurrentPrompt();
  });

  document.getElementById("game-prompt-bubble").addEventListener("click", () => {
    audio.sfxTap();
    replayCurrentPrompt();
  });

  function replayCurrentPrompt() {
    if (!sessionState || !sessionState.speakPrompt) return;
    sessionState.speakPrompt();
  }

  function startGame(mode) {
    clearPendingAdvance();
    currentMode = mode;
    showScreen("game");
    const total = Number(store.state.settings.questionsPerRound) || 6;

    if (mode === "feed") {
      const targets = pickSmartWords(store, CONTENT, total);
      sessionState = {
        mode: "feed",
        targets,
        index: 0,
        total: targets.length,
        hadMistakeThisTurn: false,
        locked: false,
        speakPrompt: null
      };
      nextFeedQuestion();
    } else if (mode === "memory") {
      const words = pickSmartWords(store, CONTENT, 6);
      sessionState = {
        mode: "memory",
        batches: [words.slice(0, 3), words.slice(3, 6)].filter((b) => b.length >= 2),
        batchIdx: 0,
        matchedTotal: 0,
        totalPairs: Math.min(6, words.length),
        flipped: [],
        locked: true,
        speakPrompt: () => audio.speak("翻開兩張牌，把圖案和國字配成一對喔", "zh")
      };
      startMemoryBatch();
    } else if (mode === "train") {
      const items = pickSmartCompounds(store, CONTENT, total);
      sessionState = {
        mode: "train",
        items,
        index: 0,
        total: items.length,
        hadMistakeThisTurn: false,
        locked: false,
        speakPrompt: null
      };
      nextTrainQuestion();
    }
  }

  // ===== 玩法 1：🥕 餵兔兔點心 =====
  function nextFeedQuestion() {
    const st = sessionState;
    if (!st || st.mode !== "feed") return;
    if (st.index >= st.total) {
      return finishRound();
    }
    st.hadMistakeThisTurn = false;
    st.locked = false;
    renderProgress(st.index, st.total);

    const target = st.targets[st.index];
    const wordStat = store.getWordStat(target.id);
    const optionCount = wordStat.level === 0 ? 2 : wordStat.level === 1 ? 3 : 4;

    const pool = (target.lang === "en" ? CONTENT.enWords : CONTENT.zhWords).filter((w) => w.id !== target.id);
    const distractors = pool.sort(() => Math.random() - 0.5).slice(0, optionCount - 1);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);

    const promptDisplay = target.lang === "en"
      ? `聽發音，找出「${target.phrase}」的英文單字`
      : `聽聽看，兔兔想吃哪一個字？`;

    setPromptDisplay(promptDisplay);
    st.speakPrompt = () => {
      if (target.lang === "en") {
        audio.speak(`請找出${target.phrase}`, "zh", () => audio.speak(target.text, "en"));
      } else {
        audio.speak(`我想吃，${target.prompt}`, "zh");
      }
    };

    const grid = document.createElement("div");
    grid.className = `feed-grid count-${options.length}`;

    options.forEach((opt, idx) => {
      const treat = TREATS[(st.index + idx) % TREATS.length];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "word-card";
      card.innerHTML = `
        <span class="treat-badge">${treat}</span>
        <span class="card-char ${opt.lang === "en" ? "en-word" : "learn-font"}">${opt.display || opt.text}</span>
      `;

      card.addEventListener("click", () => {
        if (st.locked) return;
        if (opt.id === target.id) {
          st.locked = true;
          card.classList.add("correct");
          audio.sfxCorrect();
          triggerBunnyHappy(treat);
          store.recordAnswer(target.id, !st.hadMistakeThisTurn);
          renderProgress(st.index + 1, st.total);

          // 等待整句讚美 100% 播放完畢後再留 420ms 才換題，絕不切斷句子！
          if (target.lang === "en") {
            setPromptDisplay(`答對囉！${target.text}（${target.phrase}）`);
            speakThenAdvance(target.text, "en", 450, () => {
              st.index += 1;
              nextFeedQuestion();
            });
          } else {
            setPromptDisplay(`答對囉！「${target.phrase}」的${target.display || target.text}`);
            speakThenAdvance(`${target.phrase}的${target.text}，好棒喔`, "zh", 420, () => {
              st.index += 1;
              nextFeedQuestion();
            });
          }
        } else {
          st.hadMistakeThisTurn = true;
          card.classList.remove("gentle-shake");
          void card.offsetWidth;
          card.classList.add("gentle-shake");
          audio.sfxGentleRetry();
          if (target.lang === "en") {
            setPromptDisplay(`小提示：「${target.phrase}」，再聽一次發音喔`);
            audio.speak(target.text, "en");
          } else {
            const maskedPhrase = target.phrase !== target.text
              ? `「${maskCharWithToken(target.phrase, target.text)}」`
              : "再聽一次聲音喔";
            setPromptDisplay(`小提示：${maskedPhrase}`);
            audio.speak(`再試試看喔，是${target.hint}`, "zh");
          }
        }
      });

      grid.appendChild(card);
    });

    elBoard.innerHTML = "";
    elBoard.appendChild(grid);
    setTimeout(() => st.speakPrompt && st.speakPrompt(), 180);
  }

  // ===== 玩法 2：🃏 兔兔翻翻樂（支援專屬 2D 情境插圖 ＋ 挖空詞，翻圖靜音推理） =====
  function startMemoryBatch() {
    const st = sessionState;
    if (!st || st.mode !== "memory") return;
    if (st.batchIdx >= st.batches.length) {
      return finishRound();
    }
    const batchWords = st.batches[st.batchIdx];
    renderProgress(st.matchedTotal, st.totalPairs);
    elPromptText.textContent = "先看一眼記起來，把圖案和字配成一對";

    const deck = [];
    batchWords.forEach((w) => {
      deck.push({ pairId: w.id, kind: "pic", word: w });
      deck.push({ pairId: w.id, kind: "char", word: w });
    });
    deck.sort(() => Math.random() - 0.5);

    const grid = document.createElement("div");
    grid.className = "memory-grid";
    st.flipped = [];
    st.locked = true;
    let batchMatched = 0;

    const cardEls = deck.map((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mem-card flipped";

      let picSubHtml = "";
      if (item.word.lang === "en") {
        picSubHtml = `<span class="mem-sub ui-font">${escapeHtml(item.word.phrase)}</span>`;
      } else if (item.word.phrase && item.word.phrase !== item.word.text) {
        picSubHtml = `<span class="mem-sub learn-font">${maskCharHtml(item.word.phrase, item.word.text)}</span>`;
      }

      const visualGraphicHtml = item.word.img
        ? `<img src="${item.word.img}" class="mem-word-img" alt="" draggable="false" />`
        : `<span class="mem-pic">${item.word.emoji}</span>`;

      const frontHtml = item.kind === "pic"
        ? `${visualGraphicHtml}${picSubHtml}`
        : `<span class="mem-char ${item.word.lang === "en" ? "ui-font" : "learn-font"}">${item.word.display || item.word.text}</span>`;

      card.innerHTML = `
        <div class="mem-inner">
          <div class="mem-face mem-back">🐰</div>
          <div class="mem-face mem-front">${frontHtml}</div>
        </div>
      `;

      card.addEventListener("click", () => {
        if (st.locked || card.classList.contains("flipped") || card.classList.contains("matched")) return;
        audio.sfxTap();
        card.classList.add("flipped");
        // 圖案卡保持靜音讓孩子視覺推理，國字卡唸出單字拉長音！
        if (item.kind === "char") {
          audio.speak(item.word.text, item.word.lang === "en" ? "en" : "zh");
        }

        st.flipped.push({ card, item });
        if (st.flipped.length === 2) {
          st.locked = true;
          const [a, b] = st.flipped;
          if (a.item.pairId === b.item.pairId) {
            setTimeout(() => {
              a.card.classList.add("matched");
              b.card.classList.add("matched");
              audio.sfxCorrect();
              triggerBunnyHappy("🌟");
              store.recordAnswer(a.item.word.id, true);
              st.matchedTotal += 1;
              batchMatched += 1;
              renderProgress(st.matchedTotal, st.totalPairs);
              st.flipped = [];
              st.locked = false;

              if (batchMatched >= batchWords.length) {
                setTimeout(() => {
                  st.batchIdx += 1;
                  startMemoryBatch();
                }, 950);
              }
            }, 380);
          } else {
            setTimeout(() => {
              a.card.classList.remove("flipped");
              b.card.classList.remove("flipped");
              st.flipped = [];
              st.locked = false;
            }, 980);
          }
        }
      });

      grid.appendChild(card);
      return card;
    });

    elBoard.innerHTML = "";
    elBoard.appendChild(grid);

    if (st.batchIdx === 0) {
      audio.speak("先看一眼記起來喔", "zh");
    }
    setTimeout(() => {
      cardEls.forEach((c) => c.classList.remove("flipped"));
      elPromptText.textContent = "翻開兩張牌，找出配對的圖案和字";
      st.locked = false;
    }, 1850);
  }

  // ===== 玩法 3：🚂 語詞小火車 =====
  function nextTrainQuestion() {
    const st = sessionState;
    if (!st || st.mode !== "train") return;
    if (st.index >= st.total) {
      return finishRound();
    }
    st.hadMistakeThisTurn = false;
    st.locked = false;
    renderProgress(st.index, st.total);

    const entry = st.items[st.index];
    elBoard.innerHTML = "";

    const arena = document.createElement("div");
    arena.className = "train-arena";

    if (entry.mode === "zh_compound") {
      const comp = entry.compound;
      const blankIdx = Math.random() < 0.5 ? 0 : 1;
      const targetChar = comp.word[blankIdx];
      const targetId = "zh_" + targetChar;

      const distractorChars = CONTENT.zhWords
        .map((w) => w.text)
        .filter((ch) => ch !== comp.word[0] && ch !== comp.word[1])
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      const choices = [targetChar, ...distractorChars].sort(() => Math.random() - 0.5);

      setPromptDisplay(`聽聲音，幫小火車補上缺的字`);
      st.speakPrompt = () => audio.speak(`請幫小火車接上，${comp.word}。${comp.sentence}`, "zh");

      const charDisplayMap = Object.fromEntries(CONTENT.zhWords.map((w) => [w.text, w.display || w.text]));
      const dispChar = (c) => charDisplayMap[c] || c;
      const maskedSentenceHtml = maskCharHtml(comp.sentence, targetChar);

      arena.innerHTML = `
        <div class="train-track-box">
          <div class="train-meaning-badge learn-font">
            <span id="train-sentence-text">${maskedSentenceHtml}</span>
          </div>
          <div class="train-consist" id="train-consist">
            <div class="locomotive">🚂</div>
            <div class="carriage learn-font ${blankIdx === 0 ? "slot-empty" : ""}" id="car-0">${blankIdx === 0 ? "？" : dispChar(comp.word[0])}</div>
            <div class="carriage learn-font ${blankIdx === 1 ? "slot-empty" : ""}" id="car-1">${blankIdx === 1 ? "？" : dispChar(comp.word[1])}</div>
          </div>
        </div>
        <div class="train-choices" id="train-choices"></div>
      `;

      const choicesBox = arena.querySelector("#train-choices");
      choices.forEach((ch) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ticket-btn learn-font";
        btn.textContent = dispChar(ch);
        btn.addEventListener("click", () => {
          if (st.locked) return;
          if (ch === targetChar) {
            st.locked = true;
            const slotEl = arena.querySelector(`#car-${blankIdx}`);
            slotEl.textContent = dispChar(ch);
            slotEl.classList.remove("slot-empty");
            arena.querySelector("#train-sentence-text").textContent = comp.sentence;
            setPromptDisplay(`答對囉！「${comp.word}」出發囉`);
            audio.sfxTrainWhistle();
            triggerBunnyHappy("🚂");
            store.recordAnswer(targetId, !st.hadMistakeThisTurn);
            renderProgress(st.index + 1, st.total);

            setTimeout(() => {
              const consist = arena.querySelector("#train-consist");
              if (consist) consist.classList.add("departing");
            }, 450);

            // 等待「XX，出發囉！」整句完整唸完再進下一題，絕不切斷！
            speakThenAdvance(`${comp.word}，出發囉`, "zh", 450, () => {
              st.index += 1;
              nextTrainQuestion();
            });
          } else {
            st.hadMistakeThisTurn = true;
            btn.classList.remove("gentle-shake");
            void btn.offsetWidth;
            btn.classList.add("gentle-shake");
            audio.sfxGentleRetry();
            setPromptDisplay(`再聽一次喔：「${maskCharWithToken(comp.word, targetChar)}」`);
            audio.speak(`再聽一次喔，${comp.word}的${targetChar}`, "zh");
          }
        });
        choicesBox.appendChild(btn);
      });
    } else {
      const w = entry.wordObj;
      const wordText = w.text.toLowerCase();
      const targetLetter = wordText[0];
      const alphabet = "abcdefghijklmnopqrstuvwxyz".split("").filter((l) => l !== targetLetter);
      const choices = [targetLetter, ...alphabet.sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);

      setPromptDisplay(`聽英文發音，補上第一個字母`);
      st.speakPrompt = () => audio.speak(w.text, "en");

      arena.innerHTML = `
        <div class="train-track-box">
          <div class="train-meaning-badge ui-font">
            <span>${w.phrase}</span>
          </div>
          <div class="train-consist" id="train-consist">
            <div class="locomotive">🚂</div>
            <div class="carriage ui-font slot-empty" id="car-en-0">?</div>
            <div class="carriage ui-font">${wordText.slice(1)}</div>
          </div>
        </div>
        <div class="train-choices" id="train-choices"></div>
      `;

      const choicesBox = arena.querySelector("#train-choices");
      choices.forEach((ltr) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ticket-btn ui-font";
        btn.textContent = ltr;
        btn.addEventListener("click", () => {
          if (st.locked) return;
          if (ltr === targetLetter) {
            st.locked = true;
            const slotEl = arena.querySelector("#car-en-0");
            slotEl.textContent = ltr;
            slotEl.classList.remove("slot-empty");
            setPromptDisplay(`答對囉！${w.text}（${w.phrase}）`);
            audio.sfxTrainWhistle();
            triggerBunnyHappy("🌟");
            store.recordAnswer(w.id, !st.hadMistakeThisTurn);
            renderProgress(st.index + 1, st.total);
            setTimeout(() => {
              const consist = arena.querySelector("#train-consist");
              if (consist) consist.classList.add("departing");
            }, 450);
            speakThenAdvance(w.text, "en", 450, () => {
              st.index += 1;
              nextTrainQuestion();
            });
          } else {
            st.hadMistakeThisTurn = true;
            btn.classList.add("gentle-shake");
            audio.sfxGentleRetry();
            audio.speak(w.text, "en");
          }
        });
        choicesBox.appendChild(btn);
      });
    }

    elBoard.appendChild(arena);
    setTimeout(() => st.speakPrompt && st.speakPrompt(), 200);
  }

  // ===== 過關結算：兩階段獎勵（貼紙 -> 雙兔有聲小相簿） =====
  let lastRewardOutcome = null;

  function finishRound() {
    const outcome = store.claimRoundReward();
    lastRewardOutcome = outcome;
    applySettingsToDOM();

    const elTitle = document.getElementById("reward-title");
    const elEmoji = document.getElementById("reward-sticker-emoji");
    const elStoryImg = document.getElementById("reward-story-img");
    const elName = document.getElementById("reward-sticker-name");
    const btnPrimary = document.getElementById("btn-reward-primary");

    audio.sfxFanfare();

    if (outcome.kind === "sticker") {
      elTitle.textContent = "好棒喔！過關囉！";
      elEmoji.classList.remove("hidden");
      elStoryImg.classList.add("hidden");
      elEmoji.textContent = outcome.sticker.emoji;
      elName.textContent = outcome.sticker.name;
      btnPrimary.textContent = "📒 去貼貼紙！";
      setTimeout(() => audio.playRewardPraise(randomCheer()), 360);
    } else if (outcome.kind === "story_unlock") {
      elTitle.textContent = "解鎖新故事相片囉！";
      elEmoji.classList.add("hidden");
      elStoryImg.classList.remove("hidden");
      elStoryImg.src = outcome.story.img;
      elName.textContent = `第 ${outcome.story.page} 頁：${outcome.story.title}`;
      btnPrimary.textContent = "📖 翻開小相簿！";
      setTimeout(() => audio.playRewardPraise(getBunny().storyUnlockCheer), 360);
    } else if (outcome.kind === "story_charge") {
      elTitle.textContent = "好棒喔！故事能量增加！";
      elEmoji.classList.remove("hidden");
      elStoryImg.classList.add("hidden");
      elEmoji.textContent = "📖";
      elName.textContent = `再玩 1 局就翻開第 ${outcome.nextStory.page} 頁故事！`;
      btnPrimary.textContent = "📖 看小相簿";
      setTimeout(() => audio.playRewardPraise(getBunny().storyChargeCheer), 360);
    }

    modalReward.classList.remove("hidden");
  }

  document.getElementById("btn-reward-again").addEventListener("click", () => {
    audio.sfxTap();
    modalReward.classList.add("hidden");
    startGame(currentMode || "feed");
  });

  document.getElementById("btn-reward-primary").addEventListener("click", () => {
    audio.sfxTap();
    modalReward.classList.add("hidden");
    if (lastRewardOutcome && lastRewardOutcome.kind === "sticker") {
      spawnStickerInRoom(lastRewardOutcome.sticker);
      lastRewardOutcome = null;
      openStickerRoom();
    } else if (lastRewardOutcome && lastRewardOutcome.kind === "story_unlock") {
      const pageIdx = lastRewardOutcome.story.page - 1;
      lastRewardOutcome = null;
      openStoryAlbum(pageIdx);
    } else {
      lastRewardOutcome = null;
      openStoryAlbum();
    }
  });

  // ===== 4. 📒 兔兔房間貼紙本（三場景切換 ＋ 點一下放出/收回開關 ＋ 一鍵收玩具） =====
  const elRoomCanvas = document.getElementById("room-canvas");
  const elStickerTray = document.getElementById("sticker-tray");
  const elTrashZone = document.getElementById("room-trash-zone");
  const modalTidy = document.getElementById("modal-tidy");
  let topStickerZ = 10;

  function getCurrentSceneMeta() {
    const id = store.state.currentRoomScene || "playroom";
    return ROOM_SCENES.find((s) => s.id === id) || ROOM_SCENES[0];
  }

  document.querySelectorAll("#room-scene-tabs .scene-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      audio.sfxTap();
      store.state.currentRoomScene = tab.dataset.scene;
      store.save();
      renderRoomCanvas();
      renderStickerTray();
    });
  });

  document.getElementById("btn-enter-room").addEventListener("click", () => {
    audio.sfxTap();
    if (store.state.unlockedStickers.length >= STICKER_CATALOG.length && store.state.unlockedStories.length < STORY_PAGES.length) {
      openStoryAlbum();
    } else {
      openStickerRoom();
    }
  });

  document.getElementById("btn-hub-stickers").addEventListener("click", () => {
    audio.sfxTap();
    openStickerRoom();
  });

  document.getElementById("btn-room-home").addEventListener("click", () => {
    audio.sfxTap();
    audio.stopSpeech();
    showScreen("hub");
  });

  // 點擊右上角「📦 收玩具」開啟一鍵收整齊確認框
  elTrashZone.addEventListener("click", () => {
    const sceneId = getCurrentSceneMeta().id;
    const countInScene = store.state.placedStickers.filter((p) => p.scene === sceneId && p.type === "sticker").length;
    if (countInScene === 0) {
      audio.sfxTap();
      return;
    }
    audio.sfxTap();
    modalTidy.classList.remove("hidden");
  });

  document.getElementById("btn-cancel-tidy").addEventListener("click", () => {
    audio.sfxTap();
    modalTidy.classList.add("hidden");
  });

  document.getElementById("btn-confirm-tidy").addEventListener("click", () => {
    const sceneId = getCurrentSceneMeta().id;
    store.state.placedStickers = store.state.placedStickers.filter(
      (p) => !(p.scene === sceneId && p.type === "sticker")
    );
    store.save();
    modalTidy.classList.add("hidden");
    audio.sfxCorrect();
    renderRoomCanvas();
    renderStickerTray();
    audio.speak("好棒喔，貼紙都收進盒子囉", "zh");
  });

  function openStickerRoom() {
    showScreen("room");
    renderRoomCanvas();
    renderStickerTray();
    audio.speak("歡迎來到兔兔房間，用手指移動貼紙佈置房間吧", "zh");
  }

  function spawnStickerInRoom(stickerMeta) {
    const scene = getCurrentSceneMeta();
    // 若同一場景已經有這張貼紙，不重複堆疊分身！
    const exists = store.state.placedStickers.some(
      (p) => p.scene === scene.id && p.type === "sticker" && p.stickerId === stickerMeta.id
    );
    if (exists) return;

    // 針對「收納櫃」場景提供更均勻的格子初始落點，一般場景則落在中下方舒適區
    const yRange = scene.id === "cabinet" ? (24 + Math.random() * 58) : (52 + Math.random() * 32);
    store.state.placedStickers.push({
      uid: "stk_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      scene: scene.id,
      type: "sticker",
      stickerId: stickerMeta.id,
      emoji: stickerMeta.emoji,
      name: stickerMeta.name,
      x: 22 + Math.random() * 56,
      y: yRange,
      scale: 1.0
    });
    store.save();
  }

  function renderStickerTray() {
    const owned = new Set(store.state.unlockedStickers);
    const sceneId = getCurrentSceneMeta().id;
    const activeStickerIds = new Set(
      store.state.placedStickers
        .filter((p) => p.scene === sceneId && p.type === "sticker")
        .map((p) => p.stickerId)
    );

    elStickerTray.innerHTML = "";
    STICKER_CATALOG.forEach((stk) => {
      const isOwned = owned.has(stk.id);
      const inScene = activeStickerIds.has(stk.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tray-sticker-btn ${isOwned ? "" : "locked"} ${inScene ? "in-scene" : ""}`;
      btn.textContent = isOwned ? stk.emoji : "❔";
      btn.title = !isOwned ? "過關即可收集新貼紙！" : inScene ? `再點一下可把${stk.name}收回抽屜` : stk.name;
      btn.addEventListener("click", () => {
        if (!isOwned) {
          audio.sfxGentleRetry();
          audio.speak("再去玩一局遊戲，就能打開新貼紙喔", "zh");
          return;
        }
        // 開關模式：若該貼紙已在當前場景中（包含舊紀錄重複貼的多張），點一下直接收回抽屜！
        if (inScene) {
          audio.sfxTap();
          store.state.placedStickers = store.state.placedStickers.filter(
            (p) => !(p.scene === sceneId && p.type === "sticker" && p.stickerId === stk.id)
          );
          store.save();
          renderRoomCanvas();
          renderStickerTray();
          return;
        }
        audio.sfxCorrect();
        spawnStickerInRoom(stk);
        renderRoomCanvas();
        renderStickerTray();
        audio.speak(stk.name, "zh");
      });
      elStickerTray.appendChild(btn);
    });
  }

  function renderRoomCanvas() {
    const scene = getCurrentSceneMeta();
    document.querySelectorAll("#room-scene-tabs .scene-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.scene === scene.id);
    });
    elRoomCanvas.style.backgroundColor = "#FDF5E8";
    elRoomCanvas.style.backgroundImage = `url("${scene.bg}")`;
    elRoomCanvas.style.backgroundSize = scene.id === "cabinet" ? "100% 100%" : "cover";
    elRoomCanvas.style.backgroundPosition = scene.id === "cabinet" ? "center center" : "center 58%";
    elRoomCanvas.innerHTML = "";

    const sceneItems = store.state.placedStickers.filter((p) => (p.scene || "playroom") === scene.id);
    sceneItems.forEach((item, index) => {
      const node = document.createElement("div");
      const isChar = item.type === "character";
      node.className = `placed-item ${isChar ? "char-sticker" : "emoji-sticker"}`;
      node.style.left = `${item.x}%`;
      node.style.top = `${item.y}%`;
      // 讓雙兔角色層級高於一般貼紙（z-index 40+），不會再被排球跟火車埋住臉！
      node.style.zIndex = String(isChar ? 40 + index : (index % 30) + 3);

      if (isChar) {
        node.innerHTML = `<img src="${item.img}" alt="${item.name}" draggable="false" />`;
      } else {
        node.textContent = item.emoji;
      }

      attachDragBehavior(node, item);
      elRoomCanvas.appendChild(node);
    });
  }

  function attachDragBehavior(node, item) {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    const isChar = item.type === "character";

    node.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      node.style.zIndex = "65";
      node.setPointerCapture(e.pointerId);
    });

    node.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;

      const rect = elRoomCanvas.getBoundingClientRect();
      const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(10, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
      item.x = Math.round(xPct * 10) / 10;
      item.y = Math.round(yPct * 10) / 10;
      node.style.left = `${item.x}%`;
      node.style.top = `${item.y}%`;

      if (!isChar) {
        const trashRect = elTrashZone.getBoundingClientRect();
        const overTrash =
          e.clientX >= trashRect.left - 12 &&
          e.clientX <= trashRect.right + 12 &&
          e.clientY >= trashRect.top - 12 &&
          e.clientY <= trashRect.bottom + 12;
        elTrashZone.classList.toggle("drag-hover", overTrash);
      }
    });

    const finishPointer = (e) => {
      if (!dragging) return;
      dragging = false;
      elTrashZone.classList.remove("drag-hover");

      if (!isChar) {
        topStickerZ = (topStickerZ % 30) + 4;
        node.style.zIndex = String(topStickerZ);
        const trashRect = elTrashZone.getBoundingClientRect();
        const overTrash =
          e.clientX >= trashRect.left - 12 &&
          e.clientX <= trashRect.right + 12 &&
          e.clientY >= trashRect.top - 12 &&
          e.clientY <= trashRect.bottom + 12;
        if (overTrash) {
          audio.sfxTap();
          store.state.placedStickers = store.state.placedStickers.filter((p) => p.uid !== item.uid);
          store.save();
          renderRoomCanvas();
          renderStickerTray();
          return;
        }
      } else {
        node.style.zIndex = "42";
      }

      if (!moved) {
        audio.sfxTap();
        audio.speak(item.name, "zh");
      }
      store.save();
    };

    node.addEventListener("pointerup", finishPointer);
    node.addEventListener("pointercancel", finishPointer);
  }

  // ===== 5. 📖 雙兔有聲小相簿（56 字閱讀成就感故事書） =====
  elHubAlbumBtn.addEventListener("click", () => {
    audio.sfxTap();
    openStoryAlbum();
  });

  elRoomToAlbumBtn.addEventListener("click", () => {
    audio.sfxTap();
    openStoryAlbum();
  });

  document.getElementById("btn-album-home").addEventListener("click", () => {
    audio.sfxTap();
    audio.stopSpeech();
    showScreen("hub");
  });

  document.getElementById("btn-album-to-room").addEventListener("click", () => {
    audio.sfxTap();
    openStickerRoom();
  });

  function openStoryAlbum(targetIdx = null) {
    showScreen("album");
    if (targetIdx !== null && targetIdx >= 0 && targetIdx < STORY_PAGES.length) {
      currentAlbumIndex = targetIdx;
    } else if (store.state.unlockedStories.length > 0) {
      const lastUnlockedId = store.state.unlockedStories[store.state.unlockedStories.length - 1];
      const idx = STORY_PAGES.findIndex((p) => p.id === lastUnlockedId);
      currentAlbumIndex = idx >= 0 ? idx : 0;
    } else {
      currentAlbumIndex = 0;
    }
    renderAlbumPage(true);
  }

  function renderAlbumPage(autoSpeak = false) {
    const story = STORY_PAGES[currentAlbumIndex] || STORY_PAGES[0];
    const owned = new Set(store.state.unlockedStories);
    const isUnlocked = owned.has(story.id);

    const elImg = document.getElementById("album-photo-img");
    const elLocked = document.getElementById("album-locked-overlay");
    const elCaptionArea = document.getElementById("album-caption-area");
    const elPageTag = document.getElementById("album-page-tag");
    const elSentence = document.getElementById("album-sentence");
    const elDots = document.getElementById("album-dots");

    elImg.src = story.img;
    elPageTag.textContent = `第 ${story.page} 頁：${story.title}`;

    if (isUnlocked) {
      elLocked.classList.add("hidden");
      elCaptionArea.classList.remove("hidden");

      elSentence.innerHTML = "";
      // 以連續文字節點渲染每個分句，讓「注音芫荽」OpenType 自動破音字規則（如：睡覺、漂亮、吹著、開心地 vs 草地上）100% 正確生效，同時支援點字聽單字發音！
      const clauses = story.text.match(/[^，、。！？]+[，、。！？]?/g) || [story.text];
      clauses.forEach((clause) => {
        const group = document.createElement("span");
        group.className = "album-clause learn-font";
        group.textContent = clause;
        group.addEventListener("click", (ev) => {
          let tappedChar = "";
          if (document.caretRangeFromPoint) {
            const range = document.caretRangeFromPoint(ev.clientX, ev.clientY);
            if (range && range.startContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
              const txt = range.startContainer.textContent || "";
              const idx = Math.min(Math.max(0, range.startOffset), Math.max(0, txt.length - 1));
              tappedChar = txt[idx] || "";
            }
          }
          if (!/[\u4e00-\u9fff]/.test(tappedChar)) {
            const rect = group.getBoundingClientRect();
            const ratio = rect.width > 0 ? Math.max(0, Math.min(0.999, (ev.clientX - rect.left) / rect.width)) : 0;
            const approxIdx = Math.floor(ratio * clause.length);
            const candidate = clause[approxIdx] || "";
            tappedChar = /[\u4e00-\u9fff]/.test(candidate) ? candidate : (clause.match(/[\u4e00-\u9fff]/) || [""])[0];
          }
          if (tappedChar) {
            audio.sfxTap();
            audio.speak(tappedChar, "zh");
          }
        });
        elSentence.appendChild(group);
      });

      if (autoSpeak) {
        audio.speak(story.text, "zh");
      }
    } else {
      elLocked.classList.remove("hidden");
      elCaptionArea.classList.add("hidden");
      document.getElementById("album-locked-msg").textContent =
        `第 ${story.page} 頁還沒翻開喔！再玩認字遊戲就能解鎖新故事！`;
    }

    elDots.innerHTML = "";
    STORY_PAGES.forEach((p, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      const pOwned = owned.has(p.id);
      dot.className = `album-dot ${idx === currentAlbumIndex ? "active" : ""} ${pOwned ? "" : "locked"}`;
      dot.textContent = pOwned ? String(p.page) : "🔒";
      dot.addEventListener("click", () => {
        audio.sfxTap();
        currentAlbumIndex = idx;
        renderAlbumPage(pOwned);
      });
      elDots.appendChild(dot);
    });

    const activeDot = elDots.querySelector(".album-dot.active");
    if (activeDot && activeDot.scrollIntoView) {
      activeDot.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    document.getElementById("btn-album-prev").disabled = currentAlbumIndex <= 0;
    document.getElementById("btn-album-next").disabled = currentAlbumIndex >= STORY_PAGES.length - 1;
  }

  document.getElementById("btn-album-prev").addEventListener("click", () => {
    if (currentAlbumIndex > 0) {
      audio.sfxTap();
      currentAlbumIndex -= 1;
      const pOwned = store.state.unlockedStories.includes(STORY_PAGES[currentAlbumIndex].id);
      renderAlbumPage(pOwned);
    }
  });

  document.getElementById("btn-album-next").addEventListener("click", () => {
    if (currentAlbumIndex < STORY_PAGES.length - 1) {
      audio.sfxTap();
      currentAlbumIndex += 1;
      const pOwned = store.state.unlockedStories.includes(STORY_PAGES[currentAlbumIndex].id);
      renderAlbumPage(pOwned);
    }
  });

  document.getElementById("btn-read-story").addEventListener("click", () => {
    const story = STORY_PAGES[currentAlbumIndex];
    if (!story) return;
    audio.sfxTap();
    audio.speak(story.text, "zh");
  });

  // ===== 6. 🔒 家長專區、備份碼與算術鎖 =====
  let gateAnswer = 8;

  document.getElementById("btn-open-parent").addEventListener("click", () => {
    audio.sfxTap();
    const a = 2 + Math.floor(Math.random() * 5);
    const b = 2 + Math.floor(Math.random() * 5);
    gateAnswer = a + b;
    document.getElementById("gate-question").textContent = `${a} + ${b} = ?`;

    const opts = new Set([gateAnswer]);
    while (opts.size < 4) {
      opts.add(Math.max(2, gateAnswer + Math.floor(Math.random() * 7) - 3));
    }
    const container = document.getElementById("gate-options");
    container.innerHTML = "";
    [...opts].sort((x, y) => x - y).forEach((num) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gate-opt-btn";
      btn.textContent = String(num);
      btn.addEventListener("click", () => {
        if (num === gateAnswer) {
          audio.sfxTap();
          modalGate.classList.add("hidden");
          openParentModal();
        } else {
          audio.sfxGentleRetry();
          modalGate.classList.add("hidden");
        }
      });
      container.appendChild(btn);
    });

    modalGate.classList.remove("hidden");
  });

  document.getElementById("btn-close-gate").addEventListener("click", () => {
    modalGate.classList.add("hidden");
  });

  document.getElementById("btn-close-parent").addEventListener("click", () => {
    modalParent.classList.add("hidden");
    applySettingsToDOM();
  });

  function bindSegmented(groupId, getCurrent, onSelect) {
    const group = document.getElementById(groupId);
    const curVal = String(getCurrent());
    let matchedAny = false;
    group.querySelectorAll(".seg-btn").forEach((btn) => {
      const isMatch = curVal === btn.dataset.val;
      if (isMatch) matchedAny = true;
      btn.classList.toggle("active", isMatch);
      btn.onclick = () => {
        if (btn.disabled) return;
        audio.sfxTap();
        onSelect(btn.dataset.val);
        group.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        store.save();
        applySettingsToDOM();
      };
    });
    if (!matchedAny) {
      const fallback = group.querySelector('[data-val="0.78"]') || group.querySelector(".seg-btn");
      if (fallback) fallback.classList.add("active");
    }
  }

  function openParentModal() {
    const hasEn = CONTENT.enWords && CONTENT.enWords.length >= 2;
    document.getElementById("lang-btn-en").disabled = !hasEn;
    document.getElementById("lang-btn-mix").disabled = !hasEn;
    if (!hasEn && store.state.settings.langMode !== "zh") {
      store.state.settings.langMode = "zh";
    }

    bindSegmented("seg-bopomofo", () => store.state.settings.showBopomofo, (v) => {
      store.state.settings.showBopomofo = v === "true";
    });
    bindSegmented("seg-rate", () => store.state.settings.speechRate, (v) => {
      store.state.settings.speechRate = Number(v);
    });
    bindSegmented("seg-count", () => store.state.settings.questionsPerRound, (v) => {
      store.state.settings.questionsPerRound = Number(v);
    });
    bindSegmented("seg-lang", () => store.state.settings.langMode, (v) => {
      store.state.settings.langMode = v;
      renderParentWordGrid();
    });

    const rewardCount = (CONTENT.rewardAudios || []).length;
    document.getElementById("parent-pack-info").textContent =
      `目前載入：中文字 ${CONTENT.zhWords.length} 字（雙字詞 ${CONTENT.zhCompounds.length} 組）、` +
      `英文 ${CONTENT.enWords.length} 字 ｜ 貼紙 ${store.state.unlockedStickers.length}/${STICKER_CATALOG.length} ｜ 故事相簿 ${store.state.unlockedStories.length}/${STORY_PAGES.length} ｜ ` +
      `自訂獎勵錄音：${rewardCount > 0 ? rewardCount + " 段" : "尚未放入（目前使用兔兔童音鼓勵）"}`;

    document.getElementById("backup-status").textContent = "";
    renderParentWordGrid();
    modalParent.classList.remove("hidden");
  }

  function renderParentWordGrid() {
    const words = store.state.settings.langMode === "en" ? CONTENT.enWords : CONTENT.zhWords;
    const grid = document.getElementById("parent-word-grid");
    grid.innerHTML = "";

    const counts = [0, 0, 0, 0];
    words.forEach((w) => {
      const st = store.getWordStat(w.id);
      counts[st.level] = (counts[st.level] || 0) + 1;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `word-chip lv-${st.level} ${st.disabled ? "disabled" : ""}`;
      const lvLabel = ["🌱初識", "🌿練習", "🌸熟練", "👑精通"][st.level] || "🌱";
      chip.innerHTML = `<span>${w.text}</span><small>${st.disabled ? "已暫停" : lvLabel}</small>`;
      chip.addEventListener("click", () => {
        audio.sfxTap();
        store.toggleWordDisabled(w.id);
        renderParentWordGrid();
      });
      grid.appendChild(chip);
    });

    document.getElementById("mastery-summary").textContent =
      `👑 精通 ${counts[3]} ｜ 🌸 熟練 ${counts[2]} ｜ 🌿 練習中 ${counts[1]} ｜ 🌱 待學 ${counts[0]}`;
  }

  document.getElementById("btn-enable-all-words").addEventListener("click", () => {
    audio.sfxTap();
    const allIds = [...CONTENT.zhWords, ...CONTENT.enWords].map((w) => w.id);
    store.setAllWordsEnabled(allIds);
    renderParentWordGrid();
  });

  // 匯出與匯入本機備份碼
  document.getElementById("btn-export-backup").addEventListener("click", () => {
    audio.sfxTap();
    const code = store.exportBackupCode();
    const box = document.getElementById("backup-textarea");
    const status = document.getElementById("backup-status");
    box.value = code;
    box.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        status.textContent = "✅ 已產生並複製備份碼到剪貼簿！可傳至新平板貼上還原。";
      }).catch(() => {
        status.textContent = "✅ 已產生備份碼於上方框內，請全選複製！";
      });
    } else {
      status.textContent = "✅ 已產生備份碼於上方框內，請全選複製！";
    }
  });

  document.getElementById("btn-import-backup").addEventListener("click", () => {
    const box = document.getElementById("backup-textarea");
    const status = document.getElementById("backup-status");
    try {
      store.importBackupCode(box.value);
      audio.sfxCorrect();
      applySettingsToDOM();
      renderParentWordGrid();
      status.textContent = "🎉 進度還原成功！貼紙、房間佈置與單字熟練度皆已載入。";
    } catch (err) {
      audio.sfxGentleRetry();
      status.textContent = `⚠️ 還原失敗：${err.message}`;
    }
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (window.confirm("確定要重置所有單字熟練度、貼紙與故事相簿紀錄嗎？")) {
      store.resetProgress();
      applySettingsToDOM();
      renderParentWordGrid();
    }
  });

  applySettingsToDOM();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("SW register skipped:", err);
      });
    });
  }
})();
