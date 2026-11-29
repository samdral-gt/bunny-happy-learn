// 智慧熟練度引擎、雙兔童音服務、貼紙本＋雙兔有聲小相簿與跨裝置備份管理
(function () {
  const STORAGE_KEY = "bunny_happy_learn_v1";

  // 第一階段獎勵：32 款可愛房間貼紙
  const STICKER_CATALOG = [
    { id: "stk_train", emoji: "🚂", name: "紅色小火車" },
    { id: "stk_duck", emoji: "🦆", name: "黃色小鴨鴨" },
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

  // 第二階段獎勵：8 頁「雙兔有聲小相簿」（100% 由女兒的 56 個中文字寫成，建立閱讀成就感！）
  const STORY_PAGES = [
    {
      id: "story_1",
      page: 1,
      title: "好朋友出門",
      text: "我出大門，走馬路，好朋友大拍手！",
      img: "./assets/stories/story_1.jpg"
    },
    {
      id: "story_2",
      page: 2,
      title: "地上玩大球",
      text: "風飛木葉，好朋友地上走跳，玩大球！",
      img: "./assets/stories/story_2.jpg"
    },
    {
      id: "story_3",
      page: 3,
      title: "市區買菜",
      text: "上大車出門，市區買米，買菜，買肉蛋！",
      img: "./assets/stories/story_3.jpg"
    },
    {
      id: "story_4",
      page: 4,
      title: "洗手吃米飯",
      text: "洗好小手，大家吃米飯，吃菜包，好吃好味！",
      img: "./assets/stories/story_4.jpg"
    },
    {
      id: "story_5",
      page: 5,
      title: "動動身比大小",
      text: "動動身，上下走跳，比大小，玩水球，好好玩！",
      img: "./assets/stories/story_5.jpg"
    },
    {
      id: "story_6",
      page: 6,
      title: "下雨安心住家",
      text: "下大雨，走馬路小心，大家上車安心住家！",
      img: "./assets/stories/story_6.jpg"
    },
    {
      id: "story_7",
      page: 7,
      title: "我家住社區大樓",
      text: "我家住社區大樓，樓下朋友拍拍手，謝謝大家！",
      img: "./assets/stories/story_7.jpg"
    },
    {
      id: "story_8",
      page: 8,
      title: "月出住家安心",
      text: "月出大門上，洗好小手小身，住我家好安心！",
      img: "./assets/stories/story_8.jpg"
    }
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
      storyProgress: 0,
      placedStickers: [
        { uid: "char_blue", type: "character", img: "./assets/characters/blue-sister.png", name: "藍色兔兔姊姊", x: 30, y: 66, scale: 1.0 },
        { uid: "char_yellow", type: "character", img: "./assets/characters/yellow-sister.png", name: "黃色兔兔妹妹", x: 70, y: 68, scale: 0.92 },
        { uid: "init_1", type: "sticker", stickerId: "stk_train", emoji: "🚂", name: "紅色小火車", x: 45, y: 83, scale: 1.0 },
        { uid: "init_2", type: "sticker", stickerId: "stk_duck", emoji: "🦆", name: "黃色小鴨鴨", x: 60, y: 84, scale: 1.0 }
      ]
    };
  }

  class Store {
    constructor() {
      this.state = createDefaultState();
      this.load();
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
            unlockedStories: Array.isArray(parsed.unlockedStories) ? parsed.unlockedStories : [],
            storyProgress: Number(parsed.storyProgress) || 0,
            placedStickers: Array.isArray(parsed.placedStickers) ? parsed.placedStickers : def.placedStickers
          };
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

    // 兩階段過關獎勵系統：
    // 階段 1：前 32 種貼紙未集滿時，每局解鎖 1 張新貼紙
    // 階段 2：32 種貼紙全滿後，進入「雙兔有聲小相簿」！首局立即解鎖第 1 頁，後續每 2 局解鎖新的一頁故事！
    claimRoundReward() {
      this.state.totalRoundsCleared += 1;
      const ownedStickers = new Set(this.state.unlockedStickers);
      const lockedStickers = STICKER_CATALOG.filter((s) => !ownedStickers.has(s.id));

      if (lockedStickers.length > 0) {
        const chosen = lockedStickers[Math.floor(Math.random() * Math.min(4, lockedStickers.length))];
        this.state.unlockedStickers.push(chosen.id);
        this.save();
        return { kind: "sticker", sticker: chosen };
      }

      // 貼紙已集滿 32 張 -> 進入第二階段「雙兔有聲小相簿」
      const ownedStories = new Set(this.state.unlockedStories);
      const nextStory = STORY_PAGES.find((p) => !ownedStories.has(p.id));

      if (nextStory) {
        // 剛集滿貼紙後的第一場直接送第 1 頁故事相簿！之後每 2 局解鎖 1 頁
        const threshold = this.state.unlockedStories.length === 0 ? 1 : 2;
        this.state.storyProgress = (this.state.storyProgress || 0) + 1;
        if (this.state.storyProgress >= threshold) {
          this.state.storyProgress = 0;
          this.state.unlockedStories.push(nextStory.id);
          this.save();
          return { kind: "story_unlock", story: nextStory };
        }
        this.save();
        return { kind: "story_charge", nextStory, current: this.state.storyProgress, target: threshold };
      }

      // 貼紙 32 張 + 故事 8 頁全部大滿貫！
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
        placedStickers: Array.isArray(parsed.placedStickers) ? parsed.placedStickers : def.placedStickers
      };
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
    STORY_PAGES,
    BUNNIES,
    Store,
    AudioService,
    pickSmartWords,
    pickSmartCompounds
  };
})();
