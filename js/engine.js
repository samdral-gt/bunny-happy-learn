// 智慧熟練度引擎、雙兔童音服務、貼紙本＋雙兔有聲小相簿與跨裝置備份管理
(function () {
  const STORAGE_KEY = "bunny_happy_learn_v1";

  // 第一階段獎勵：32 款可愛房間貼紙
  const STICKER_CATALOG = [
    { id: "stk_train", emoji: "🚂", name: "紅色小火車" },
    { id: "stk_duck", emoji: "🦆", name: "可愛綠頭鴨" },
    { id: "stk_ball", emoji: "🏐", name: "彩色小皮球" },
    { id: "stk_cake", emoji: "🍰", name: "草莓小蛋糕" },
    { id: "stk_bear", emoji: "🧸", name: "抱抱小熊" },
    { id: "stk_rainbow", emoji: "🌈", name: "七彩彩虹" },
    { id: "stk_carousel", emoji: "🎠", name: "旋轉小木馬" },
    { id: "stk_icecream", emoji: "🍦", name: "甜筒冰淇淋" },
    { id: "stk_balloon", emoji: "🎈", name: "紅紅氣球" },
    { id: "stk_unicorn", emoji: "🦄", name: "夢幻獨角獸" },
    { id: "stk_crown", emoji: "👑", name: "閃亮小皇冠" },
    { id: "stk_ribbon", emoji: "🎀", name: "粉紅蝴蝶結" },
    { id: "stk_cookie", emoji: "🍪", name: "巧克力餅乾" },
    { id: "stk_strawberry", emoji: "🍓", name: "甜甜大草莓" },
    { id: "stk_donut", emoji: "🍩", name: "糖霜甜甜圈" },
    { id: "stk_flower", emoji: "🌸", name: "粉紅櫻花" },
    { id: "stk_sunflower", emoji: "🌻", name: "太陽花朵" },
    { id: "stk_butterfly", emoji: "🦋", name: "藍色蝴蝶" },
    { id: "stk_cat", emoji: "🐱", name: "喵喵小貓" },
    { id: "stk_dog", emoji: "🐶", name: "汪汪小狗" },
    { id: "stk_chick", emoji: "🐥", name: "啾啾小雞" },
    { id: "stk_star", emoji: "🌟", name: "閃亮大星星" },
    { id: "stk_moon", emoji: "🌙", name: "彎彎月亮" },
    { id: "stk_piano", emoji: "🎹", name: "小小鋼琴" },
    { id: "stk_palette", emoji: "🎨", name: "彩色畫盤" },
    { id: "stk_gift", emoji: "🎁", name: "驚喜禮物盒" },
    { id: "stk_lollipop", emoji: "🍭", name: "彩虹棒棒糖" },
    { id: "stk_pudding", emoji: "🍮", name: "雞蛋布丁" },
    { id: "stk_castle", emoji: "🏰", name: "童話小城堡" },
    { id: "stk_kite", emoji: "🪁", name: "高飛小風箏" },
    { id: "stk_ferris", emoji: "🎡", name: "摩天輪" },
    { id: "stk_heart", emoji: "💖", name: "閃亮愛心" }
  ];

  // 貼紙本三大場景（分流玩具、收藏品與點心自然貼紙，畫面清爽不擁擠！）
  const ROOM_SCENES = [
    { id: "playroom", name: "遊戲房", icon: "🏠", bg: "./assets/characters/playroom-bg.jpg", hasBunnies: true },
    { id: "cabinet", name: "收納櫃", icon: "🗄️", bg: "./assets/characters/cabinet-bg.jpg", hasBunnies: false },
    { id: "garden", name: "野餐墊", icon: "🌳", bg: "./assets/characters/garden-bg.jpg", hasBunnies: true }
  ];

  // 16 頁「雙兔有聲小相簿」（自然流暢的台灣繪本語句，自然融入正在學習的 56 個中文字！）
  const STORY_PAGES = [
    { id: "story_1", page: 1, title: "出門找好朋友", text: "早上走出大門，去馬路上找好朋友，大家開心地拍拍手！", img: "./assets/stories/story_1.jpg" },
    { id: "story_2", page: 2, title: "草地上玩大球", text: "微風吹著樹葉飛，我和好朋友在草地上跳高高、一起玩大球！", img: "./assets/stories/story_2.jpg" },
    { id: "story_3", page: 3, title: "去市場買美食", text: "搭車出門逛市場，買了白米、青菜，還有好吃的肉包和雞蛋！", img: "./assets/stories/story_3.jpg" },
    { id: "story_4", page: 4, title: "洗手開心吃飯", text: "吃飯前先把小手洗乾淨，白飯配菜包真是好味道！", img: "./assets/stories/story_4.jpg" },
    { id: "story_5", page: 5, title: "動動身體玩水球", text: "動動身體跳一跳，比一比誰的球比較大，夏天玩水球真好玩！", img: "./assets/stories/story_5.jpg" },
    { id: "story_6", page: 6, title: "下雨天小心回家", text: "天空下大雨了，走過馬路要小心交通，上車回家好安心！", img: "./assets/stories/story_6.jpg" },
    { id: "story_7", page: 7, title: "溫暖的社區鄰居", text: "我們住在社區的大樓裡，和樓下的好鄰居拍拍手，謝謝大家！", img: "./assets/stories/story_7.jpg" },
    { id: "story_8", page: 8, title: "月亮出來晚安囉", text: "彎彎的月亮出來了，洗好身體蓋上棉被，在家睡覺好安心！", img: "./assets/stories/story_8.jpg" },
    { id: "story_9", page: 9, title: "騎木馬轉風車", text: "姊姊開心地騎著小木馬，妹妹拿著彩色風車迎風轉呀轉！", img: "./assets/stories/story_9.jpg" },
    { id: "story_10", page: 10, title: "背小書包去上學", text: "背好小書包走出家門，排隊上車去找老師和好朋友囉！", img: "./assets/stories/story_10.jpg" },
    { id: "story_11", page: 11, title: "香噴噴的肉包", text: "我喜歡吃熱呼呼的大肉包，妹妹喜歡吃米飯，每一口都好美味！", img: "./assets/stories/story_11.jpg" },
    { id: "story_12", page: 12, title: "小雨過後玩水球", text: "滴滴答答下起小雨，雨水和草地上的水球一起滾呀滾，真好玩！", img: "./assets/stories/story_12.jpg" },
    { id: "story_13", page: 13, title: "動手做木頭小車", text: "動動小手做手工，用積木拼出一台木頭小汽車，開心拍拍手！", img: "./assets/stories/story_13.jpg" },
    { id: "story_14", page: 14, title: "陪姊姊去買菜", text: "一起去社區市場買東西，挑了翠綠的青菜和一籃大雞蛋！", img: "./assets/stories/story_14.jpg" },
    { id: "story_15", page: 15, title: "陽台上看大月亮", text: "站在住家大樓的陽台上吹吹風，抬頭看圓圓的大月亮真漂亮！", img: "./assets/stories/story_15.jpg" },
    { id: "story_16", page: 16, title: "相親相愛一家人", text: "謝謝我最喜歡的好朋友與家人，抱在一起心裡好溫暖、好安心！", img: "./assets/stories/story_16.jpg" }
  ];

  const BUNNIES = {
    blue: {
      id: "blue",
      name: "藍色兔兔姊姊",
      shortName: "兔兔姊姊",
      img: "./assets/characters/blue-sister.png",
      themeColor: "#6EB5FF",
      pitch: 1.15,
      greeting: "哈囉，我是藍色兔兔姊姊，今天我們一起開心地認字吧",
      cheers: [
        "哇塞，妳答對了耶，兔兔姊姊好開心，送給妳一張新貼紙喔",
        "太棒了吧，妳的眼睛好亮喔，送給妳一張新貼紙喔",
        "好耶，完全正確，給妳拍拍手，送給妳一張新貼紙喔",
        "好厲害喔，這個字妳記起來了耶，送給妳一張新貼紙喔"
      ],
      storyUnlockCheer: "好棒喔，我們一起翻開新的一頁兔兔故事相簿囉",
      storyChargeCheer: "太厲害了，再玩一局就能翻開下一頁故事相簿喔"
    },
    yellow: {
      id: "yellow",
      name: "黃色兔兔妹妹",
      shortName: "兔兔妹妹",
      img: "./assets/characters/yellow-sister.png",
      themeColor: "#FFB84D",
      pitch: 1.25,
      greeting: "好耶，我是黃色兔兔妹妹，快來跟我一起玩遊戲吧",
      cheers: [
        "好耶好耶，答對囉，妳超棒的，送給妳一張新貼紙喔",
        "哇嗚，好厲害喔，兔兔妹妹跳高高，送給妳一張新貼紙喔",
        "賓果，就是這個字，給妳一個大抱抱，送給妳一張新貼紙喔",
        "太強了啦，我們繼續往前衝，送給妳一張新貼紙喔"
      ],
      storyUnlockCheer: "好耶好耶，我們解鎖新的一頁兔兔故事相簿囉",
      storyChargeCheer: "妳超棒的耶，再過一局就能看下一頁新故事囉"
    }
  };

  function createDefaultState() {
    return {
      selectedBunny: "blue",
      settings: {
        showBopomofo: true,
        speechRate: 0.78, // 預設採用適合幼兒聽辨的「慢速清晰」
        questionsPerRound: 6,
        langMode: "zh"
      },
      totalRoundsCleared: 0,
      wordStats: {},
      unlockedStickers: ["stk_train", "stk_duck"],
      unlockedStories: [],
      nextAlbumCountdown: 0, // 0 代表「下一局立刻解鎖相簿」，解鎖後設為 3（接著連續 3 次貼紙再進相簿）
      currentRoomScene: "playroom",
      placedStickers: [
        { uid: "char_blue", scene: "playroom", type: "character", img: "./assets/characters/blue-sister.png", name: "藍色兔兔姊姊", x: 30, y: 66, scale: 1.0 },
        { uid: "char_yellow", scene: "playroom", type: "character", img: "./assets/characters/yellow-sister.png", name: "黃色兔兔妹妹", x: 70, y: 68, scale: 0.92 },
        { uid: "garden_blue", scene: "garden", type: "character", img: "./assets/characters/blue-sister.png", name: "藍色兔兔姊姊", x: 32, y: 66, scale: 1.0 },
        { uid: "garden_yellow", scene: "garden", type: "character", img: "./assets/characters/yellow-sister.png", name: "黃色兔兔妹妹", x: 68, y: 68, scale: 0.92 },
        { uid: "init_1", scene: "playroom", type: "sticker", stickerId: "stk_train", emoji: "🚂", name: "紅色小火車", x: 45, y: 83, scale: 1.0 },
        { uid: "init_2", scene: "playroom", type: "sticker", stickerId: "stk_duck", emoji: "🦆", name: "可愛綠頭鴨", x: 60, y: 84, scale: 1.0 }
      ]
    };
  }

  class Store {
    constructor() {
      this.state = createDefaultState();
      this.load();
    }

    ensureSceneCharacters() {
      // 舊存檔貼紙自動歸入 playroom、同步更新綠頭鴨正確名稱，並替新野餐墊場景補上雙兔
      const catalogMap = Object.fromEntries(STICKER_CATALOG.map((s) => [s.id, s.name]));
      this.state.placedStickers.forEach((p) => {
        if (!p.scene) p.scene = "playroom";
        if (p.type === "sticker" && p.stickerId && catalogMap[p.stickerId]) {
          p.name = catalogMap[p.stickerId];
        } else if (p.uid === "init_2" || p.emoji === "🦆") {
          p.name = "可愛綠頭鴨";
        }
      });
      const hasGardenBlue = this.state.placedStickers.some((p) => p.scene === "garden" && p.uid === "garden_blue");
      if (!hasGardenBlue) {
        this.state.placedStickers.push(
          { uid: "garden_blue", scene: "garden", type: "character", img: "./assets/characters/blue-sister.png", name: "藍色兔兔姊姊", x: 32, y: 66, scale: 1.0 },
          { uid: "garden_yellow", scene: "garden", type: "character", img: "./assets/characters/yellow-sister.png", name: "黃色兔兔妹妹", x: 68, y: 68, scale: 0.92 }
        );
      }
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const def = createDefaultState();
          this.state = {
            ...def,
            ...parsed,
            settings: { ...def.settings, ...(parsed.settings || {}) },
            wordStats: parsed.wordStats || {},
            unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : def.unlockedStickers,
            // 不回溯舊進度！保留目前已解鎖的相簿（若無則為 []），並將 nextAlbumCountdown 預設為 0 讓「下一局直接進相簿」！
            unlockedStories: Array.isArray(parsed.unlockedStories) ? parsed.unlockedStories : [],
            nextAlbumCountdown: typeof parsed.nextAlbumCountdown === "number" ? parsed.nextAlbumCountdown : 0,
            currentRoomScene: parsed.currentRoomScene || "playroom",
            placedStickers: Array.isArray(parsed.placedStickers) ? parsed.placedStickers : def.placedStickers
          };
          this.ensureSceneCharacters();
        }
      } catch (e) {
        console.warn("讀取紀錄失敗，使用預設狀態", e);
      }
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn("儲存紀錄失敗", e);
      }
    }

    getWordStat(id) {
      if (!this.state.wordStats[id]) {
        this.state.wordStats[id] = { level: 0, correct: 0, attempts: 0, lastSeen: 0, disabled: false };
      }
      return this.state.wordStats[id];
    }

    recordAnswer(id, isCorrectFirstTry) {
      const st = this.getWordStat(id);
      st.attempts += 1;
      st.lastSeen = Date.now();
      if (isCorrectFirstTry) {
        st.correct += 1;
        if (st.correct >= 6) st.level = 3;
        else if (st.correct >= 3) st.level = 2;
        else if (st.correct >= 1) st.level = Math.max(st.level, 1);
      } else {
        if (st.level >= 2) st.level = st.level - 1;
      }
      this.save();
    }

    toggleWordDisabled(id) {
      const st = this.getWordStat(id);
      st.disabled = !st.disabled;
      this.save();
      return st.disabled;
    }

    setAllWordsEnabled(ids) {
      ids.forEach((id) => {
        this.getWordStat(id).disabled = false;
      });
      this.save();
    }

    resetProgress() {
      const keepBunny = this.state.selectedBunny;
      this.state = createDefaultState();
      this.state.selectedBunny = keepBunny;
      this.save();
    }

    // 交錯式雙軌獎勵系統（不回溯既有進度）：
    // 1) nextAlbumCountdown === 0 時（包含升級後的「下一局」）：立刻解鎖 1 頁「雙兔有聲小相簿」！
    //    解鎖後若還有未收集貼紙，設 nextAlbumCountdown = 3（代表接下來連續 3 局拿貼紙，第 4 局再拿相簿）。
    // 2) 若 32 張貼紙已全部集滿，且相簿還有未解鎖頁數：每 2 局解鎖 1 頁相簿（1 局集氣 -> 1 局翻頁）。
    claimRoundReward() {
      this.state.totalRoundsCleared += 1;
      const ownedStickers = new Set(this.state.unlockedStickers);
      const lockedStickers = STICKER_CATALOG.filter((s) => !ownedStickers.has(s.id));
      const ownedStories = new Set(this.state.unlockedStories);
      const nextStory = STORY_PAGES.find((p) => !ownedStories.has(p.id));

      // 輪到解鎖相簿（nextAlbumCountdown <= 0）且尚有未解鎖相片
      if (nextStory && this.state.nextAlbumCountdown <= 0) {
        this.state.unlockedStories.push(nextStory.id);
        this.state.nextAlbumCountdown = lockedStickers.length > 0 ? 3 : 1;
        this.save();
        return { kind: "story_unlock", story: nextStory };
      }

      // 輪到拿新貼紙（且尚有未收集的貼紙）
      if (lockedStickers.length > 0) {
        const chosen = lockedStickers[Math.floor(Math.random() * Math.min(4, lockedStickers.length))];
        this.state.unlockedStickers.push(chosen.id);
        if (nextStory) {
          this.state.nextAlbumCountdown = Math.max(0, (this.state.nextAlbumCountdown || 0) - 1);
        }
        this.save();
        return { kind: "sticker", sticker: chosen };
      }

      // 貼紙已 32 張全滿，但相簿尚未全開且本局為集氣局（nextAlbumCountdown === 1）
      if (nextStory) {
        this.state.nextAlbumCountdown = Math.max(0, this.state.nextAlbumCountdown - 1);
        this.save();
        return { kind: "story_charge", nextStory };
      }

      // 32 張貼紙 + 16 頁故事相簿全部大滿貫！
      const bonusSticker = STICKER_CATALOG[Math.floor(Math.random() * STICKER_CATALOG.length)];
      this.save();
      return { kind: "sticker", sticker: bonusSticker, isBonus: true };
    }

    // 純本機離線備份碼匯出（不經任何雲端伺服器，Base64 UTF-8 編碼）
    exportBackupCode() {
      const json = JSON.stringify(this.state);
      const bytes = new TextEncoder().encode(json);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return "BUNNY1:" + btoa(bin);
    }

    importBackupCode(rawCode) {
      const trimmed = String(rawCode || "").trim();
      if (!trimmed.startsWith("BUNNY1:")) {
        throw new Error("備份碼開頭格式不正確（需為 BUNNY1:...）");
      }
      const b64 = trimmed.slice(7).trim();
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.unlockedStickers)) {
        throw new Error("備份碼內容不完整");
      }
      const def = createDefaultState();
      this.state = {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) },
        wordStats: parsed.wordStats || {},
        unlockedStories: Array.isArray(parsed.unlockedStories) ? parsed.unlockedStories : [],
        nextAlbumCountdown: typeof parsed.nextAlbumCountdown === "number" ? parsed.nextAlbumCountdown : 0,
        placedStickers: Array.isArray(parsed.placedStickers) ? parsed.placedStickers : def.placedStickers
      };
      this.ensureSceneCharacters();
      this.save();
    }
  }

  function pickSmartWords(store, content, count) {
    const mode = store.state.settings.langMode;
    let pool = [];
    if (mode === "en" && content.enWords.length >= 2) {
      pool = content.enWords;
    } else if (mode === "mix" && content.enWords.length > 0) {
      pool = [...content.zhWords, ...content.enWords];
    } else {
      pool = content.zhWords;
    }

    let active = pool.filter((w) => !store.getWordStat(w.id).disabled);
    if (active.length < 2) active = pool;

    const familiar = [];
    const unseen = [];
    active.forEach((w) => {
      const st = store.getWordStat(w.id);
      if (st.level >= 1 || st.attempts >= 1) familiar.push({ w, st });
      else unseen.push({ w, st });
    });

    familiar.sort((a, b) => (a.st.level - b.st.level) * 0.6 + (a.st.lastSeen - b.st.lastSeen) * 0.00001 + (Math.random() - 0.5));
    const activeWindowUnseen = unseen.slice(0, 10).sort(() => Math.random() - 0.5);

    const targetFamiliarCount = familiar.length === 0 ? 0 : Math.min(familiar.length, Math.max(1, Math.round(count * 0.68)));
    const selected = [];

    for (let i = 0; i < targetFamiliarCount && i < familiar.length; i++) {
      selected.push(familiar[i].w);
    }
    for (let i = 0; selected.length < count && i < activeWindowUnseen.length; i++) {
      selected.push(activeWindowUnseen[i].w);
    }
    const selectedIds = new Set(selected.map((x) => x.id));
    for (const item of [...familiar, ...unseen]) {
      if (selected.length >= count) break;
      if (!selectedIds.has(item.w.id)) {
        selected.push(item.w);
        selectedIds.add(item.w.id);
      }
    }

    return selected.sort(() => Math.random() - 0.5);
  }

  function pickSmartCompounds(store, content, count) {
    const mode = store.state.settings.langMode;
    if (mode === "en" && content.enWords.length >= 2) {
      return pickSmartWords(store, content, count).map((w) => ({
        mode: "en_spell",
        wordObj: w
      }));
    }

    const activeChars = new Set(
      content.zhWords.filter((w) => !store.getWordStat(w.id).disabled).map((w) => w.text)
    );
    let validCompounds = content.zhCompounds.filter(
      (c) => activeChars.has(c.word[0]) && activeChars.has(c.word[1])
    );
    if (validCompounds.length < 3) validCompounds = content.zhCompounds;

    const scored = validCompounds.map((c) => {
      const s0 = store.getWordStat("zh_" + c.word[0]);
      const s1 = store.getWordStat("zh_" + c.word[1]);
      const score = (s0.attempts > 0 ? 2 : 0) + (s1.attempts > 0 ? 2 : 0) - (s0.level + s1.level) * 0.4 + Math.random() * 2.5;
      return { c, score };
    });
    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, count).map((x) => ({
      mode: "zh_compound",
      compound: x.c
    }));
  }

  class AudioService {
    constructor(store) {
      this.store = store;
      this.ctx = null;
      this.currentAudio = null;
      this.voices = [];
      if ("speechSynthesis" in window) {
        const loadVoices = () => {
          this.voices = window.speechSynthesis.getVoices();
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    stopSpeech() {
      if (this.currentAudio) {
        try {
          this.currentAudio.onended = null;
          this.currentAudio.onerror = null;
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        } catch (_e) {}
        this.currentAudio = null;
      }
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (_e) {}
      }
    }

    cleanSpokenKey(text) {
      return String(text || "")
        .replace(/[^\u4e00-\u9fffA-Za-z0-9，。]/g, "")
        .replace(/^[，。]+|[，。]+$/g, "");
    }

    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playTone(freq, duration = 0.14, type = "sine", gainVal = 0.16, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    sfxTap() {
      this.playTone(580, 0.08, "triangle", 0.12, 0);
    }

    sfxCorrect() {
      this.playTone(523.25, 0.12, "triangle", 0.18, 0);
      this.playTone(659.25, 0.12, "triangle", 0.18, 0.09);
      this.playTone(783.99, 0.22, "triangle", 0.20, 0.18);
    }

    sfxGentleRetry() {
      this.playTone(350, 0.14, "sine", 0.12, 0);
      this.playTone(310, 0.18, "sine", 0.10, 0.1);
    }

    sfxTrainWhistle() {
      this.playTone(587.33, 0.22, "triangle", 0.15, 0);
      this.playTone(783.99, 0.22, "triangle", 0.13, 0);
      this.playTone(587.33, 0.30, "triangle", 0.16, 0.26);
      this.playTone(783.99, 0.30, "triangle", 0.14, 0.26);
    }

    sfxFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.playTone(n, 0.22, "triangle", 0.18, i * 0.11));
    }

    pickVoice(lang) {
      if (!this.voices || !this.voices.length) {
        this.voices = ("speechSynthesis" in window) ? window.speechSynthesis.getVoices() : [];
      }
      if (lang === "en") {
        return (
          this.voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Natural|Samantha|Aria|Jenny/i.test(v.name)) ||
          this.voices.find((v) => /^en/i.test(v.lang)) ||
          null
        );
      }
      return (
        this.voices.find((v) => /zh[-_]TW/i.test(v.lang) && /HsiaoChen|HsiaoYu|Google|Natural|Meijia/i.test(v.name)) ||
        this.voices.find((v) => /zh[-_]TW/i.test(v.lang)) ||
        this.voices.find((v) => /^zh/i.test(v.lang)) ||
        null
      );
    }

    // 四段清晰語速映射：超慢教學(0.65) -> 0.68x ｜ 慢速清晰(0.78) -> 0.80x ｜ 溫柔適中(0.92) -> 0.94x ｜ 一般(1.05) -> 1.06x
    getPlaybackRate() {
      const r = Number(this.store.state.settings.speechRate) || 0.78;
      if (r <= 0.68) return 0.68;
      if (r <= 0.82) return 0.80;
      if (r <= 0.96) return 0.94;
      return 1.06;
    }

    speak(text, lang = "zh", onEnd = null) {
      this.stopSpeech();
      const bunnyId = this.store.state.selectedBunny || "blue";
      const ttsMap = (window.BUNNY_GAME_CONTENT && window.BUNNY_GAME_CONTENT.ttsMap) || {};
      const cleaned = lang === "en" ? String(text || "").trim().toLowerCase() : this.cleanSpokenKey(text);
      if (!cleaned) {
        if (onEnd) setTimeout(onEnd, 150);
        return;
      }

      const mapKey = lang === "en" ? `en|${cleaned}` : `${bunnyId}|${cleaned}`;
      const pregenUrl = ttsMap[mapKey];

      if (pregenUrl) {
        const player = new Audio(pregenUrl);
        this.currentAudio = player;
        const rateRatio = this.getPlaybackRate();
        player.playbackRate = rateRatio;
        if ("preservesPitch" in player) player.preservesPitch = true;
        if ("webkitPreservesPitch" in player) player.webkitPreservesPitch = true;
        if ("mozPreservesPitch" in player) player.mozPreservesPitch = true;

        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (this.currentAudio === player) this.currentAudio = null;
          if (onEnd) onEnd();
        };
        player.onloadedmetadata = () => {
          player.playbackRate = rateRatio;
        };
        player.onended = done;
        player.onerror = () => this.fallbackWebSpeech(cleaned, lang, done);
        player.play().catch(() => this.fallbackWebSpeech(cleaned, lang, done));
        return;
      }

      this.fallbackWebSpeech(cleaned, lang, onEnd);
    }

    fallbackWebSpeech(cleanedText, lang = "zh", onEnd = null) {
      if (!("speechSynthesis" in window)) {
        if (onEnd) setTimeout(onEnd, 450);
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(cleanedText);
        const bunny = BUNNIES[this.store.state.selectedBunny] || BUNNIES.blue;
        utter.lang = lang === "en" ? "en-US" : "zh-TW";
        const voice = this.pickVoice(lang);
        if (voice) utter.voice = voice;
        utter.rate = this.getPlaybackRate();
        utter.pitch = lang === "en" ? 1.1 : bunny.pitch;
        let called = false;
        const finish = () => {
          if (called) return;
          called = true;
          if (onEnd) onEnd();
        };
        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
      } catch (_e) {
        if (onEnd) setTimeout(onEnd, 450);
      }
    }

    playRewardPraise(fallbackText) {
      const rewards = (window.BUNNY_GAME_CONTENT && window.BUNNY_GAME_CONTENT.rewardAudios) || [];
      if (rewards.length > 0) {
        this.stopSpeech();
        const url = rewards[Math.floor(Math.random() * rewards.length)];
        const player = new Audio(url);
        this.currentAudio = player;
        player.play().catch(() => this.speak(fallbackText, "zh"));
      } else {
        this.speak(fallbackText, "zh");
      }
    }
  }

  window.BunnyEngine = {
    STICKER_CATALOG,
    ROOM_SCENES,
    STORY_PAGES,
    BUNNIES,
    Store,
    AudioService,
    pickSmartWords,
    pickSmartCompounds
  };
})();
