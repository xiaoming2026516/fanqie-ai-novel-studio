/* 番茄 AI 小说工坊 — 纯前端应用 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const STORE_KEY = 'fanqie_novel_studio_v1';

  const GENRES = {
    '男频长篇': ['都市高武', '都市脑洞', '都市日常', '都市种田', '都市修真', '悬疑脑洞', '悬疑灵异', '抗战谍战', '历史脑洞', '历史古代', '东方仙侠', '玄幻脑洞', '科幻末世', '动漫衍生', '游戏体育'],
    '女频长篇': ['豪门总裁', '现言脑洞', '职场婚恋', '青春甜宠', '古言脑洞', '古风世情', '宫斗宅斗', '女频悬疑', '年代', '种田', '快穿', '玄幻言情', '星光璀璨', '民国言情'],
    '短故事': ['男频脑洞', '女频脑洞', '悬疑惊悚', '玄幻仙侠', '青春虐恋', '古言虐恋', '历史古代', '都市日常', '宫斗宅斗', '现言甜宠', '古言甜宠', '民国旧影', '年代', '女性成长', '家庭世情', '现实成长']
  };

  // 番茄短故事：超短 8千—2.49万字，中短 2.5万—8万字；≤1万字一次成稿
  const SHORT_WORD_MIN = 8000;
  const SHORT_ULTRA_MAX = 24900;
  const SHORT_WORD_MAX = 80000;
  const SHORT_SINGLE_MAX = 10000;

  // 短故事标签建议：按题材给出，避免所有分类都套同一组「悬疑 + 打脸」
  const SHORT_TAG_MAP = {
    '男频脑洞': { main: '男频脑洞', theme: '脑洞 / 反转', role: '普通人', plot: '逆袭 / 打脸', content: '系统 / 脑洞', world: '都市异闻' },
    '女频脑洞': { main: '女频脑洞', theme: '脑洞 / 反转', role: '普通人 / 大女主', plot: '逆袭 / 打脸', content: '系统 / 脑洞', world: '都市异闻' },
    '悬疑惊悚': { main: '悬疑惊悚', theme: '悬疑 / 反转', role: '普通人 / 高智商', plot: '破案 / 推理', content: '推理 / 反转', world: '规则怪谈 / 都市异闻' },
    '玄幻仙侠': { main: '玄幻仙侠', theme: '热血 / 成长', role: '普通人 / 修士', plot: '逆袭 / 复仇', content: '升级 / 宗门', world: '东方玄幻 / 修仙' },
    '青春虐恋': { main: '青春虐恋', theme: '虐恋 / 成长', role: '普通人 / 学生', plot: '误会 / 重逢', content: '暗恋 / 虐心', world: '现代都市' },
    '古言虐恋': { main: '古言虐恋', theme: '虐恋 / 权谋', role: '大女主 / 贵族', plot: '和亲 / 冷宫', content: '虐心 / 宫斗', world: '古代宫廷' },
    '历史古代': { main: '历史古代', theme: '权谋 / 复仇', role: '普通人 / 官员', plot: '逆袭 / 复仇', content: '权谋 / 朝堂', world: '历史古代' },
    '都市日常': { main: '都市日常', theme: '日常 / 治愈', role: '普通人 / 职工', plot: '逆袭 / 打脸', content: '职场 / 家庭', world: '现代都市' },
    '宫斗宅斗': { main: '宫斗宅斗', theme: '宅斗 / 权谋', role: '大女主 / 贵族', plot: '逆袭 / 复仇', content: '宫斗 / 宅斗', world: '古代宫廷' },
    '现言甜宠': { main: '现言甜宠', theme: '甜宠 / 治愈', role: '普通人 / 职工', plot: '先婚后爱 / 重逢', content: '甜宠 / 职场', world: '现代都市' },
    '古言甜宠': { main: '古言甜宠', theme: '甜宠 / 治愈', role: '大女主 / 贵族', plot: '先婚后爱 / 和亲', content: '甜宠 / 古言', world: '古代宫廷' },
    '民国旧影': { main: '年代', theme: '家国 / 情义', role: '普通人 / 地下工作者', plot: '潜伏 / 复仇', content: '民国 / 谍战', world: '民国旧影' },
    '年代': { main: '年代', theme: '年代 / 奋斗', role: '普通人 / 职工', plot: '逆袭 / 致富', content: '年代 / 家庭', world: '年代背景' },
    '女性成长': { main: '女性成长', theme: '成长 / 治愈', role: '大女主 / 普通人', plot: '逆袭 / 复仇', content: '女性成长 / 职场', world: '现代都市' },
    '家庭世情': { main: '现实情感', theme: '世情 / 共鸣', role: '普通人 / 职工', plot: '逆袭 / 打脸', content: '家庭 / 婚恋', world: '现代都市' },
    '现实成长': { main: '现实情感', theme: '成长 / 治愈', role: '普通人 / 职工', plot: '逆袭 / 奋斗', content: '现实 / 职场', world: '现代都市' }
  };

  const AI_WORDS = ['仿佛', '似乎', '不禁', '缓缓', '微微', '不由得', '深吸一口气', '眼神一凛', '嘴角勾起', '空气仿佛凝固', '一系列', '综上所述', '值得注意的是'];

  const defaultSettings = {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    apiKey: '',
    temperature: 0.85,
    stream: true,
    worldGraphStyle: 'minimal'
  };

  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function emptyWorldIndex() {
    return {
      characters: [], events: [], relations: [], rules: [], factions: [], chapters: [],
      baseline: null, setupSignature: '', baselineAt: 0, graphPos: {}
    };
  }

  // 拆书重组：对标文只留在内存，不写入工程 JSON；结果与重组章纲随工程导出
  function emptyDeckBook() {
    return {
      sourceName: '', chars: 0, kind: '爆款爽文', focus: '',
      rhythm: '', skeleton: '', turns: '', report: '', plan: '', at: 0
    };
  }

  function newProject() {
    return {
      id: uid(),
      title: '', channel: '男频长篇', genre: GENRES['男频长篇'][0],
      hook: '', gold: '', hero: '', villain: '', style: '快节奏爽文', pov: '第三人称',
      targetWords: 150000, planChapters: 50, taboos: '',
      synopsis: '', outline: '', chapters: [], activeChapterId: null,
      reviseChat: [], reviseBackup: null,
      writerPrefs: '', reviewReport: '', humanReport: '', reviewMemory: emptyReviewMemory(), worldIndex: emptyWorldIndex(),
      deckBook: emptyDeckBook(),
      // 复盘闭环：伏笔回收表 + 版本快照（版本号 1.0 起，每次 +0.1）
      foreshadows: [], versionSnapshots: [], docVersion: 1.0, loopReport: '',
      createdAt: Date.now(), updatedAt: Date.now()
    };
  }

  function normalizeState(s) {
    if (!s || !Array.isArray(s.projects) || !s.projects.length) return null;
    s.projects.forEach(p => {
      if (!Array.isArray(p.reviseChat)) p.reviseChat = [];
      if (!p.reviseBackup) p.reviseBackup = null;
      if (typeof p.writerPrefs !== 'string') p.writerPrefs = '';
      if (typeof p.reviewReport !== 'string') p.reviewReport = '';
      if (typeof p.humanReport !== 'string') p.humanReport = '';
      if (!p.reviewMemory || typeof p.reviewMemory !== 'object' || Array.isArray(p.reviewMemory)) p.reviewMemory = emptyReviewMemory();
      if (!Array.isArray(p.reviewMemory.items)) p.reviewMemory.items = [];
      if (!Array.isArray(p.reviewMemory.selected)) p.reviewMemory.selected = [];
      if (typeof p.reviewMemory.touched !== 'boolean') p.reviewMemory.touched = false;
      if (!p.worldIndex) p.worldIndex = emptyWorldIndex();
      if (!Array.isArray(p.worldIndex.characters)) p.worldIndex.characters = [];
      if (!Array.isArray(p.worldIndex.events)) p.worldIndex.events = [];
      if (!Array.isArray(p.worldIndex.relations)) p.worldIndex.relations = [];
      if (!Array.isArray(p.worldIndex.rules)) p.worldIndex.rules = [];
      if (!Array.isArray(p.worldIndex.factions)) p.worldIndex.factions = [];
      if (!Array.isArray(p.worldIndex.chapters)) p.worldIndex.chapters = [];
      if (p.worldIndex.baseline === undefined || p.worldIndex.baseline === null) p.worldIndex.baseline = null;
      if (typeof p.worldIndex.setupSignature !== 'string') p.worldIndex.setupSignature = '';
      if (typeof p.worldIndex.baselineAt !== 'number') p.worldIndex.baselineAt = 0;
      if (!p.worldIndex.graphPos || typeof p.worldIndex.graphPos !== 'object' || Array.isArray(p.worldIndex.graphPos)) p.worldIndex.graphPos = {};
      if (!Array.isArray(p.foreshadows)) p.foreshadows = [];
      if (!Array.isArray(p.versionSnapshots)) p.versionSnapshots = [];
      if (typeof p.docVersion !== 'number' || !isFinite(p.docVersion)) p.docVersion = 1.0;
      if (typeof p.loopReport !== 'string') p.loopReport = '';
      if (!p.deckBook || typeof p.deckBook !== 'object' || Array.isArray(p.deckBook)) p.deckBook = emptyDeckBook();
      const dk = p.deckBook;
      ['sourceName', 'kind', 'focus', 'rhythm', 'skeleton', 'turns', 'report', 'plan'].forEach(k => {
        if (typeof dk[k] !== 'string') dk[k] = '';
      });
      if (typeof dk.chars !== 'number' || !isFinite(dk.chars)) dk.chars = 0;
      if (typeof dk.at !== 'number' || !isFinite(dk.at)) dk.at = 0;
    });
    return {
      settings: Object.assign({}, defaultSettings, s.settings || {}),
      projects: s.projects,
      activeId: s.activeId || s.projects[0].id,
      savedAt: s.savedAt || 0
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = normalizeState(JSON.parse(raw));
        if (s) return s;
      }
    } catch (e) { console.warn('读取本地数据失败', e); }
    const p = newProject();
    return { settings: Object.assign({}, defaultSettings), projects: [p], activeId: p.id, savedAt: 0 };
  }

  let state = loadState();
  let saveTimer = null;
  let busy = false;
  let manageMode = false;
  let pendingDeleteIds = [];
  let idbReady = false;
  let idbFailed = false;

  function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      state.savedAt = Date.now();
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
      catch (e) {
        if (!idbReady) toast('本地存储写入失败：' + e.message, true);
      }
      if (idbReady && window.FanqieDB) {
        window.FanqieDB.set('state', state).catch(() => {});
      }
    }, 120);
  }

  async function initStorage() {
    if (!window.FanqieDB || !window.FanqieDB.available()) { idbFailed = true; return; }
    try {
      const remote = await window.FanqieDB.get('state');
      const local = normalizeState(JSON.parse(localStorage.getItem(STORE_KEY) || 'null'));
      if (remote && (!local || (remote.savedAt || 0) > (local.savedAt || 0))) {
        const s = normalizeState(remote);
        if (s) { state = s; renderAll(); renderRules(); }
      }
      idbReady = true;
      await window.FanqieDB.set('state', state);
    } catch (e) {
      idbFailed = true;
      console.warn('IndexedDB 不可用，沿用 localStorage', e);
    }
  }

  function project() {
    return state.projects.find(p => p.id === state.activeId) || state.projects[0];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function countWords(text) { return String(text || '').replace(/\s/g, '').length; }

  function toast(msg, bad) {
    const el = $('toast');
    el.textContent = msg;
    el.style.background = bad ? '#a83524' : '#2b2723';
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function showLoading(text, inline) {
    $('loadingText').textContent = text;
    $('loading').classList.toggle('inline', !!inline);
    $('loading').classList.remove('hidden');
  }
  function hideLoading() { $('loading').classList.add('hidden'); }

  function assertReady() {
    const s = state.settings;
    if (!s.apiKey && location.port !== '8787') {
      toast('请先在「API 设置」中填写 API Key', true);
      $('btnSettings').click();
      return false;
    }
    return true;
  }

  /* ---------- LLM 调用 ---------- */
  async function callLLM(system, user, options) {
    options = options || {};
    const s = state.settings;
    const useProxy = location.port === '8787';
    const url = useProxy
      ? '/api/chat'
      : String(s.baseUrl || '').replace(/\/$/, '') + '/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    if (useProxy) {
      headers['x-api-key'] = s.apiKey || '';
      headers['x-base-url'] = s.baseUrl || '';
    } else {
      headers['Authorization'] = 'Bearer ' + (s.apiKey || '');
    }
    const stream = !!(s.stream && options.onChunk);

    // 单次请求：返回 { text, finish }，finish 为 finish_reason（length 表示被 token 上限截断）
    async function request(messages) {
      const body = {
        model: s.model,
        messages,
        temperature: options.temperature == null ? s.temperature : options.temperature,
        stream
      };
      if (options.maxTokens) body.max_tokens = options.maxTokens;
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
      if (!res.ok) {
        let detail = '';
        try { detail = (await res.text()).slice(0, 400); } catch (e) { }
        throw new Error('接口返回 ' + res.status + '：' + detail);
      }
      if (!stream) {
        const data = await res.json();
        const choice = data.choices && data.choices[0];
        return {
          text: (choice && choice.message && choice.message.content) || '',
          finish: (choice && choice.finish_reason) || ''
        };
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '', full = '', finish = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          const payload = t.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const j = JSON.parse(payload);
            const choice = j.choices && j.choices[0];
            if (!choice) continue;
            if (choice.finish_reason) finish = choice.finish_reason;
            const delta = choice.delta && choice.delta.content;
            if (delta) { full += delta; options.onChunk(delta); }
          } catch (e) { /* 忽略不完整分片 */ }
        }
      }
      return { text: full, finish };
    }

    // 截断续写：若 finish_reason === 'length'，把已产出内容作为 assistant 上下文继续写，最多 maxRounds 轮
    let acc = '', truncated = false;
    let messages = [{ role: 'system', content: system }, { role: 'user', content: user }];
    const maxRounds = options.complete ? Math.max(1, options.maxRounds || 3) : 1;
    for (let round = 0; round < maxRounds; round++) {
      const r = await request(messages);
      acc += r.text || '';
      if (r.finish === 'length' && round < maxRounds - 1) {
        truncated = true;
        messages = [
          { role: 'system', content: system },
          { role: 'user', content: user },
          { role: 'assistant', content: acc },
          { role: 'user', content: '你的上一条回复因长度限制被截断了。请从中断处继续把剩余内容写完：直接衔接，不要重复已经输出的内容，不要解释、道歉或加任何元话语。' }
        ];
        continue;
      }
      break;
    }
    if (truncated && options.onTruncated) {
      try { options.onTruncated(); } catch (e) { }
    }
    return acc;
  }

  function parseJsonArray(text) {
    let t = String(text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const a = t.indexOf('['), b = t.lastIndexOf(']');
    if (a < 0 || b <= a) throw new Error('模型未返回有效的章节列表，请重试');
    return JSON.parse(t.slice(a, b + 1));
  }

  /* ---------- 提示词 ---------- */
  function baseSystem(p) {
    return [
      '你是资深中文网文编辑与签约作者，熟悉番茄小说平台的读者偏好与签约评估标准。',
      '只输出可直接使用的成品文字，不输出解释、批注、免责声明或任何元话语。',
      '',
      '平台红线（严格遵守）：',
      '- 拒绝粗制滥造、机械扩写、重复堆砌、空洞水文、提纲式复述、剧情流水账。',
      '- 拒绝词藻堆砌、句式呆板、模板化拼接；文字要有画面感、代入感与质感。',
      '- 情节逻辑自洽，人物动机明确，前后不矛盾，不烂尾。',
      '- 原创，不套用已有作品的人物设定与核心剧情。',
      '- 正文中不出现「楔子/前言/序言/导言」等章节，不出现创作说明。',
      '',
      '【作品档案】',
      '频道：' + p.channel,
      '分类：' + p.genre,
      '书名：' + (p.title || '（待定）'),
      '一句话卖点：' + (p.hook || '（未定）'),
      '核心设定/金手指：' + (p.gold || '（未定）'),
      '主角人设：' + (p.hero || '（未定）'),
      '反派与冲突：' + (p.villain || '（未定）'),
      '文风：' + p.style + '；视角：' + p.pov,
      '禁忌：' + (p.taboos || '无')
    ].join('\n');
  }

  function channelGuide(p) {
    if (isShort(p)) {
      const m = shortWritingMode(p);
      return '\n【短故事专项要求】' + m.tier + '，目标约 ' + m.words.toLocaleString() + ' 字，单篇完结。' +
        (m.single ? '本次为单篇成稿，不分章节。' : '可分 ' + m.chapters + ' 章写作，每章带小标题。') +
        '第一句就进入事件，导语承载人物、冲突与情绪；高冲突仪式感场景切入；靠常识、规则、凭证完成「及时的道德反击」；中段必须有反转；不要长铺垫，不要楔子；结尾完整、善恶有报，不写「未完待续」。';
    }
    if (p.channel.indexOf('女频') === 0) {
      return '\n【女频趋势】情绪优先，三章内完成第一次打脸；女主有自我驱动力而非恋爱脑；善用身份反差、马甲、追妻火葬场；每 3 章一个小高潮；避免流水线真假千金与无脑甜宠。';
    }
    return '\n【男频趋势】三章内出现第一个爽点；开局困境 → 金手指 → 打脸 → 身份反差；每 3 章一个小高潮、每 10 章一个大高潮；专业流要写真实可信的细节；避免纯打脸套路与无敌流堆砌。';
  }

  function isShort(p) { return !!p && p.channel === '短故事'; }

  function shortTierLabel(words) {
    return words >= 25000 ? '中短（2.5万—8万字）' : '超短（8千—2.49万字）';
  }

  function shortChapterCount(words) {
    const w = Number(words) || 16000;
    if (w <= SHORT_SINGLE_MAX) return 1;
    return Math.max(4, Math.min(32, Math.round(w / 2500)));
  }

  function shortWritingMode(p) {
    const w = Math.max(SHORT_WORD_MIN, Math.min(SHORT_WORD_MAX, Number(p.targetWords) || 16000));
    return {
      words: w,
      single: w <= SHORT_SINGLE_MAX,
      chapters: shortChapterCount(w),
      tier: shortTierLabel(w)
    };
  }

  function applyChannelPreset(p, channel) {
    p.channel = channel;
    const list = GENRES[channel] || GENRES['男频长篇'];
    p.genre = list[0];
    if (channel === '短故事') {
      const w = Number(p.targetWords);
      p.targetWords = (w >= SHORT_WORD_MIN && w <= SHORT_WORD_MAX) ? w : 16000;
      p.planChapters = shortChapterCount(p.targetWords);
    } else {
      const w = Number(p.targetWords);
      p.targetWords = (w >= 60000 && w <= 1000000) ? w : 150000;
      p.planChapters = Math.max(3, Math.round(p.targetWords / 3000));
    }
  }

  function renderShortHint() {
    const el = $('shortModeHint');
    if (!el) return;
    const p = project();
    if (!isShort(p)) { el.classList.add('hidden'); return; }
    const w = Number(p.targetWords) || 16000;
    const mode = shortWritingMode(p);
    const tier = w >= 25000 ? '中短' : '超短';
    const band = w < SHORT_WORD_MIN ? '低于超短下限，请至少写 8000 字'
      : w > SHORT_WORD_MAX ? '超过短故事上限，建议压缩到 8 万字内或改长篇'
      : '当前落在' + tier + '档';
    el.classList.remove('hidden');
    el.innerHTML = '<h3>短故事模式已启用 <span class="pack-badge">' + esc(tier) + '</span></h3>' +
      '<div class="short-hint-grid">' +
      '<div><b>字数档位</b><span>超短 8千—2.49万字 · 中短 2.5万—8万字</span><span>' + esc(band) + '（计划 ' + w.toLocaleString() + ' 字）</span></div>' +
      '<div><b>成稿方式</b><span>' + (mode.single ? '单篇成稿：不分章，一次写完完整故事' : '分章写作：建议 ' + mode.chapters + ' 章，每章约 ' + Math.round(w / mode.chapters).toLocaleString() + ' 字') + '</span><span>当前分章数：' + (Number(p.planChapters) || 0) + ' 章（可手动调整）</span></div>' +
      '<div><b>投稿通道</b><span>作家专区 → 作品管理 → 短故事 → 新建短故事</span><span>或邮件内投 fanqiexiaoshuoduangushi@bytedance.com（3—5 工作日回复）</span></div>' +
      '<div><b>硬要求</b><span>第一句进事件、单篇完结、结尾完整；不要楔子与长铺垫</span><span>AI 初稿须你亲自改写后再投稿</span></div>' +
      '</div>';
  }

  async function genTitles() {
    if (!assertReady()) return;
    const p = project();
    setBusy(true); showLoading('正在构思书名……');
    try {
      const out = await callLLM(baseSystem(p) + channelGuide(p),
        '请给出 10 个书名候选，每行一个，不要编号和解释。要求：20 字以内，含核心类型词，有冲突感或反差感，避免生僻字，避免与知名作品重名。', {});
      $('titleText').textContent = out;
      $('titleCard').hidden = false;
      p.titleOptions = out;
      saveState();
      toast('书名候选已生成');
    } catch (e) { toast('生成失败：' + e.message, true); }
    finally { setBusy(false); hideLoading(); }
  }

  async function genSynopsis() {
    if (!assertReady()) return;
    const p = project();
    setBusy(true); showLoading('正在撰写简介……');
    try {
      const out = await callLLM(baseSystem(p) + channelGuide(p), [
        '请写 3 个版本的简介，每版不超过 200 字。',
        '格式严格如下：',
        '【版本一 · 悬念型】',
        '正文',
        '【版本二 · 情绪型】',
        '正文',
        '【版本三 · 爽点型】',
        '正文',
        '每个版本都要包含：主角身份与处境、最吸引人的核心冲突或爽点、一句戛然而止的钩子。',
        '不要写成情节流水账，不要剧透结局，不要任何说明文字。'
      ].join('\n'), {});
      $('synopsisText').textContent = out;
      $('synopsisCard').hidden = false;
      p.synopsis = out;
      saveState();
      renderExport();
      toast('简介已生成并保存');
    } catch (e) { toast('生成失败：' + e.message, true); }
    finally { setBusy(false); hideLoading(); }
  }

  async function genOutline() {
    if (!assertReady()) return;
    const p = project();
    setBusy(true); showLoading('正在搭建故事主线……');
    try {
      const shortOutline = [
        '请基于作品档案输出短故事大纲，严格按以下六个小节，使用 Markdown 二级标题：',
        '## 核心卖点',
        '一句话，25 字内。',
        '## 一句话梗概',
        '60 字内，写清主角、困境与反转。',
        '## 三幕结构',
        '开端（触发事件）、对抗（升级与反转）、结局（收束与报应），各 150—250 字。',
        '## 爽点与反转分布',
        '按开篇/中段/结尾列出至少 6 个具体事件，每个一句话，要具体到事件而非形容词。',
        '## 人物弧光',
        '主角与对手各自的动机、变化与结局。',
        '## 风险提示',
        '列出本设定可能存在的同质化、逻辑、字数或合规风险 2—3 条。',
        '本故事为' + shortWritingMode(p).tier + '，目标约 ' + shortWritingMode(p).words.toLocaleString() + ' 字，必须单篇完结，不写续集钩子。'
      ];
      const longOutline = [
        '请基于作品档案输出故事大纲，严格按以下六个小节，使用 Markdown 二级标题：',
        '## 核心卖点',
        '一句话，25 字内。',
        '## 主线梗概',
        '400—600 字，写清起因、转折、高潮与结局。',
        '## 爽点分布',
        '按开篇/中段/后段列出至少 8 个具体爽点，每个一句话，要具体到事件而非形容词。',
        '## 人物弧光',
        '主角与反派各自的动机、变化与结局。',
        '## 开篇三章设计',
        '每章写清：核心事件、第一个爽点出现的位置、章末钩子。',
        '## 风险提示',
        '列出本设定可能存在的同质化、逻辑或合规风险 2—3 条。'
      ];
      const out = await callLLM(baseSystem(p) + channelGuide(p), (isShort(p) ? shortOutline : longOutline).join('\n'), { maxTokens: 3000 });
      $('f-outline').value = out;
      p.outline = out;
      saveState();
      toast('故事大纲已生成');
    } catch (e) { toast('生成失败：' + e.message, true); }
    finally { setBusy(false); hideLoading(); }
  }

  const PLAN_BATCH = 30;

  async function genChapters() {
    if (!assertReady()) return;
    const p = project();
    if (!p.outline.trim()) { toast('请先生成或填写故事大纲', true); return; }
    const sm = isShort(p) ? shortWritingMode(p) : null;
    const n = sm ? Math.max(1, Math.min(1000, Number(p.planChapters) || sm.chapters))
      : Math.max(3, Math.min(1000, Number(p.planChapters) || 30));
    const per = sm ? Math.max(1000, Math.round(sm.words / n / 100) * 100)
      : Math.max(1000, Math.min(6000, Math.round((Number(p.targetWords) || n * 2500) / n / 100) * 100));
    const collected = [];
    const prevLines = [];
    let short = false;

    const commit = (msg, bad) => {
      p.chapters = collected;
      p.activeChapterId = collected[0] ? collected[0].id : null;
      saveState();
      renderOutline(); renderWrite(); renderExport(); renderProjects();
      toast(msg, !!bad);
    };

    setBusy(true);
    showLoading('正在拆分 ' + n + ' 章……', true);
    try {
      for (let start = 0; start < n; start += PLAN_BATCH) {
        const count = Math.min(PLAN_BATCH, n - start);
        const firstNo = start + 1;
        const lastNo = start + count;
        showLoading('正在拆分第 ' + firstNo + '—' + lastNo + ' 章（共 ' + n + ' 章）……', true);
        const prev = prevLines.slice(-10).join('、') || '（本批为开篇）';
        const out = await callLLM(baseSystem(p) + channelGuide(p), [
          '依据下面的故事大纲，输出第 ' + firstNo + ' 章到第 ' + lastNo + ' 章，共 ' + count + ' 章的分章规划。',
          '只输出一个 JSON 数组，不要代码块标记，不要任何解释文字。数组中每个对象格式：',
          '{"title":"第' + firstNo + '章 章节名","words":' + per + ',"conflict":"本章核心冲突","payoff":"本章爽点","hook":"章末钩子"}',
          '标题编号必须从「第' + firstNo + '章」严格连续排到「第' + lastNo + '章」，不得跳号、重排或使用中文数字。',
          '要求：每章冲突具体、钩子留悬念；每 3 章一个小高潮；不要楔子和前言；不要与前面已列章节重复。',
          sm ? '这是短故事（' + sm.tier + '），共 ' + n + ' 章。' + (n === 1 ? '第1章即全篇，规划里要写清开端—对抗—反转—结局。' : '最后一章必须完整收束，不写续集钩子。') : '',
          firstNo === 1 && !sm ? '全书第 3 章内必须出现第一个爽点。' : '',
          '',
          '【前面已规划的章节（不要重复）】',
          prev,
          '',
          '【故事大纲】',
          p.outline.slice(0, 8000)
        ].filter(Boolean).join('\n'), { maxTokens: 8000 });
        const arr = parseJsonArray(out);
        arr.slice(0, count).forEach((c, i) => {
          const no = firstNo + i;
          let title = String(c.title || '').trim() || '新章节';
          title = /^第\s*\d+\s*章/.test(title)
            ? title.replace(/^第\s*\d+\s*章/, '第' + no + '章')
            : '第' + no + '章 ' + title;
          collected.push({
            id: uid(),
            title: title,
            words: Math.max(1000, Number(c.words) || per),
            conflict: String(c.conflict || ''),
            payoff: String(c.payoff || ''),
            hook: String(c.hook || ''),
            content: ''
          });
          prevLines.push('第' + no + '章《' + title + '》');
        });
        if (collected.length < lastNo) { short = true; break; }
      }
      if (short) {
        commit('模型返回章节不足，已保留前 ' + collected.length + ' 章；剩余章节可用「手动添加章节」补齐', true);
      } else {
        commit('已生成 ' + collected.length + ' 章规划');
      }
    } catch (e) {
      if (collected.length) {
        commit('生成在第 ' + (collected.length + 1) + ' 章附近中断，已保留前 ' + collected.length + ' 章：' + e.message, true);
      } else {
        toast('生成失败：' + e.message, true);
      }
    } finally { setBusy(false); hideLoading(); }
  }

  function recentContext(p, index) {
    const start = Math.max(0, index - 3);
    return p.chapters.slice(start, index).map((c, i) => {
      return '第' + (start + i + 1) + '章《' + c.title + '》：' +
        (c.conflict || '') + ' 爽点：' + (c.payoff || '') + ' 钩子：' + (c.hook || '') +
        (c.content ? ' 已写正文摘要：' + c.content.slice(0, 180) : '（尚未写正文）');
    }).join('\n') || '（这是第一章，暂无前文）';
  }

  async function genChapter(index, quiet) {
    if (!assertReady()) return false;
    const p = project();
    const c = p.chapters[index];
    if (!c) { toast('请先生成分章规划', true); return false; }
    // 短篇 ≤1 万字：整篇一次成稿（内部分三段输出，避免单次 token 截断）
    if (isShort(p) && p.chapters.length === 1 && (Number(c.words) || 0) > 4500) {
      return genShortSingle(index, quiet);
    }
    const target = Math.max(1000, Number(c.words) || 2500);
    const system = baseSystem(p) + channelGuide(p) + '\n你现在的任务：直接写出这一章的完整正文。';
    const user = [
      '【本章信息】',
      '章节：' + c.title,
      '目标字数：约 ' + target + ' 个中文字符，不得少于 1000 字。',
      '核心冲突：' + (c.conflict || '按大纲自行设计'),
      '本章爽点：' + (c.payoff || '按大纲自行设计'),
      '章末钩子：' + (c.hook || '留一个悬念'),
      '',
      '【前文脉络】',
      recentContext(p, index),
      '',
      '【全局大纲（节选）】',
      (p.outline || '无').slice(0, 3000),
      '',
      '【写作硬要求】',
      '1. 开篇直接进入事件，不要任何铺垫式总结，不要「楔子」。',
      '2. 必须有具体场景、动作、对话与心理，禁止用概述句复述剧情。',
      '3. 台词符合人物身份，避免所有角色一个腔调。',
      '4. 爽点自然落地，不要靠旁白宣告「他很爽」。',
      '5. 章末用一句悬念收尾，不要总结全章。',
      '6. 句式长短交错，避免「仿佛/似乎/不禁/缓缓/微微/深吸一口气」等高频词堆叠。',
      '7. 只输出正文，不要标题、序号或任何说明。'
    ].join('\n');

    if (!quiet) {
      setBusy(true);
      showLoading('正在写「' + c.title + '」……', true);
      $('f-content').value = '';
    }
    try {
      let full = '';
      const out = await callLLM(system, user, {
        maxTokens: Math.min(8000, Math.round(target * 2.2)),
        onChunk: quiet ? null : (d) => {
          full += d;
          $('f-content').value = full;
          $('wordCount').textContent = '（' + countWords(full) + ' 字）';
          $('f-content').scrollTop = $('f-content').scrollHeight;
        }
      });
      c.content = (out || full).trim();
      saveState();
      await autoExtractChapter(p, index, quiet);
      renderCheckBar(); renderExport(); renderProjects();
      if (!quiet) toast('本章已生成，请通读改写');
      return true;
    } catch (e) {
      if (!quiet) {
        $('f-content').value = c.content || '';
        toast('生成失败：' + e.message, true);
      }
      return false;
    } finally { if (!quiet) { setBusy(false); hideLoading(); } }
  }

  // 短篇单篇成稿：三段连续输出后合并为一章，视觉上仍是「一次写成一篇」
  async function genShortSingle(index, quiet) {
    const p = project();
    const c = p.chapters[index];
    if (!c) return false;
    const target = Math.max(SHORT_WORD_MIN, Number(c.words) || Number(p.targetWords) || 10000);
    const system = baseSystem(p) + channelGuide(p) + '\n你现在的任务：分段完成一篇完整短故事，本次只写指定段落。';
    const parts = [
      { label: '开端与冲突建立（不要结局）', ratio: 0.32 },
      { label: '对抗升级与反转（不要结局）', ratio: 0.36 },
      { label: '高潮与完整结局（必须收束，善恶有报）', ratio: 0.32 }
    ];
    if (!quiet) {
      setBusy(true);
      showLoading('正在写完整短篇（分三段生成）……', true);
      $('f-content').value = '';
    }
    let full = '';
    try {
      for (let i = 0; i < parts.length; i++) {
        const want = Math.max(1000, Math.round(target * parts[i].ratio / 100) * 100);
        if (!quiet) showLoading('正在写：' + parts[i].label + '（' + (i + 1) + '/3）……', true);
        const user = [
          '【本次任务】写短故事的' + parts[i].label + '，约 ' + want + ' 字。',
          '全篇目标约 ' + target + ' 字；本次只写这一段，不要标题、序号或说明。',
          '',
          '【一句话卖点】' + (p.hook || '（未定）'),
          '【故事大纲】', (p.outline || '无').slice(0, 3500),
          '【章节规划】核心冲突：' + (c.conflict || '按大纲设计') + '；爽点：' + (c.payoff || '按大纲设计') + '；结尾要求：' + (c.hook || '完整收束'),
          '',
          '【已写正文结尾（衔接，不要重复）】',
          full ? full.slice(-1200) : '（本段是开篇）',
          '',
          '【写作硬要求】',
          '1. 开篇第一段直接进入事件，不写铺垫式总结，不写楔子。',
          '2. 只输出本段正文；不要「未完待续」；最后一段必须把故事讲完。',
          '3. 必须有具体场景、动作、对话与心理，禁止用概述句复述剧情。',
          '4. 台词符合人物身份；反转要由前文细节支撑，不要靠旁白宣告。',
          '5. 句式长短交错，避免「仿佛/似乎/不禁/缓缓/微微/深吸一口气」等高频词堆叠。',
          '6. 只输出正文，不要标题、序号或任何说明。'
        ].join('\n');
        let streamed = '';
        const seg = await callLLM(system, user, {
          maxTokens: Math.min(8000, Math.round(want * 2.4)),
          onChunk: quiet ? null : (d) => {
            streamed += d;
            $('f-content').value = full + streamed;
            $('wordCount').textContent = '（' + countWords(full + streamed) + ' 字）';
            $('f-content').scrollTop = $('f-content').scrollHeight;
          }
        });
        const piece = String(seg || streamed).trim();
        if (piece) full = (full ? full.replace(/\s+$/, '') + '\n\n' : '') + piece;
        if (!quiet) {
          $('f-content').value = full;
          $('wordCount').textContent = '（' + countWords(full) + ' 字）';
        }
      }
      c.content = full.trim();
      saveState();
      await autoExtractChapter(p, index, quiet);
      renderCheckBar(); renderExport(); renderProjects();
      if (!quiet) toast('短篇已写完，请通读改写');
      return true;
    } catch (e) {
      if (!quiet) {
        $('f-content').value = full || c.content || '';
        toast('生成失败：' + e.message, true);
      }
      return false;
    } finally { if (!quiet) { setBusy(false); hideLoading(); } }
  }

  async function polishChapter() {
    if (!assertReady()) return;
    const p = project(); const c = currentChapter(p);
    if (!c || !c.content.trim()) { toast('当前章节还没有正文', true); return; }
    setBusy(true); showLoading('正在精修……', true);
    const original = c.content;
    try {
      let full = '';
      const out = await callLLM(
        baseSystem(p) + '\n你现在的任务：对章节做「去 AI 味」精修，保留剧情与人物不变。',
        [
          '精修要求：',
          '1. 删除重复表达、空泛抒情与解释性旁白。',
          '2. 把概述句改写成具体场景、动作与对话。',
          '3. 句式长短交错，减少「仿佛/似乎/不禁/缓缓/微微/深吸一口气/嘴角勾起」等高频词。',
          '4. 强化人物动机与逻辑连贯，修正前后矛盾。',
          '5. 保留章末钩子，字数不少于原文。',
          '只输出精修后的完整正文，不要批注。',
          '',
          '【原文】',
          original.slice(0, 12000)
        ].join('\n'),
        {
          maxTokens: 8000,
          onChunk: (d) => {
            full += d;
            $('f-content').value = full;
            $('wordCount').textContent = '（' + countWords(full) + ' 字）';
          }
        }
      );
      c.content = (out || full).trim();
      $('f-content').value = c.content;
      saveState(); renderCheckBar(); renderExport();
      await autoExtractChapter(p, p.chapters.indexOf(c), false);
      toast('精修完成');
    } catch (e) { toast('精修失败：' + e.message, true); $('f-content').value = original; }
    finally { setBusy(false); hideLoading(); }
  }

  async function continueChapter() {
    if (!assertReady()) return;
    const p = project(); const c = currentChapter(p);
    if (!c) { toast('请先选择章节', true); return; }
    setBusy(true); showLoading('正在续写……', true);
    const prev = c.content;
    try {
      let full = '';
      const out = await callLLM(baseSystem(p) + channelGuide(p) + '\n你现在的任务：续写本章正文。', [
        '【本章设定】',
        '章节：' + c.title,
        '冲突：' + (c.conflict || ''),
        '爽点：' + (c.payoff || ''),
        '章末钩子：' + (c.hook || ''),
        '',
        '【已写正文结尾】',
        prev.slice(-2500),
        '',
        '请接着写 500 字左右，推进情节而非重复已有内容，最后仍要留下悬念。',
        '只输出续写部分，不要重复原文，不要任何说明。'
      ].join('\n'), {
        maxTokens: 2500,
        onChunk: (d) => { full += d; }
      });
      c.content = prev + '\n' + (out || full).trim();
      $('f-content').value = c.content;
      saveState(); renderCheckBar(); renderExport();
      await autoExtractChapter(p, p.chapters.indexOf(c), false);
      toast('续写已追加');
    } catch (e) { toast('续写失败：' + e.message, true); }
    finally { setBusy(false); hideLoading(); }
  }

  /* ---------- AI 编辑室（新增独立模块，不改动原有流程） ---------- */
  function renderStudio() {
    const p = project();
    $('f-writerPrefs').value = p.writerPrefs || '';
    $('reviewReport').textContent = p.reviewReport || '还没有看稿报告。点「看本章」「看全书」或「看区间」开始。';
    renderReviewMemory(p);
    $('humanReport').textContent = p.humanReport || '点「检查本章」统计 AI 高频词与重复表达。';
  }

  function savePrefs() {
    const p = project();
    p.writerPrefs = $('f-writerPrefs').value.trim();
    saveState();
    toast(p.writerPrefs ? '偏好已保存，看稿时会参考' : '偏好已清空');
  }

  const REVIEW_SYSTEM = [
    '你是资深中文网文签约编辑，熟悉番茄小说的读者偏好、签约审核与 AI 内容治理规则。',
    '你只输出审稿报告，绝不改写原文，也不输出解释、免责声明或任何元话语。',
    '报告必须具体：指出原文中的词句或段落位置，给出可直接执行的修改方向，不要空泛评价。',
    '尊重作者已声明的写作偏好，不要把偏好本身当成问题。'
  ].join('\n');

  function reviewHead(p) {
    return [
      '【作品档案】',
      '频道：' + p.channel + '；分类：' + p.genre,
      '书名：' + (p.title || '（待定）'),
      '卖点：' + (p.hook || '（未定）'),
      '金手指：' + (p.gold || '（未定）'),
      '主角：' + (p.hero || '（未定）'),
      '文风：' + p.style + '；视角：' + p.pov,
      '',
      '【我的写作偏好（请据此给出个性化建议）】',
      p.writerPrefs || '（未填写）'
    ].join('\n');
  }

  async function runReview(scope) {
    if (!assertReady()) return;
    const p = project();
    if (scope === 'range') { return runRangeReview(p); }
    let heading, material, structure;
    if (scope === 'chapter') {
      const c = currentChapter(p);
      if (!c || !c.content.trim()) { toast('当前章节还没有正文', true); return; }
      heading = '本章：' + (c.title || '未命名');
      material = String(c.content).slice(0, 12000);
      structure = [
        '1. 一句话结论（最大优势与是否值得继续打磨）',
        '2. 三个最值得保留的优点（引用原文短句）',
        '3. 三个必须修改的问题（指出位置与改法）',
        '4. AI 痕迹与人工感建议（列出具体套语及替换方向）',
        '5. 番茄签约风险（开篇、节奏、字数、原创性）',
        '6. 下一章钩子建议'
      ].join('\n');
    } else {
      if (!p.chapters.length) { toast('还没有章节可看', true); return; }
      heading = '全书共 ' + p.chapters.length + ' 章';
      const parts = p.chapters.slice(0, 60).map((c, i) => {
        const body = String(c.content || '');
        return '第' + (i + 1) + '章《' + (c.title || '') + '》\n开头：' + body.slice(0, 220) + '\n结尾：' + body.slice(-160);
      });
      material = parts.join('\n\n').slice(0, 16000);
      structure = [
        '1. 整体判断（一句话）',
        '2. 开篇三章吸引力',
        '3. 主线推进与人物弧光',
        '4. 爽点与节奏分布',
        '5. AI 痕迹与人工感',
        '6. 签约风险与优先修改清单（按急迫程度排序）'
      ].join('\n');
    }
    setBusy(true); showLoading('正在看稿……', true);
    try {
      let full = '', didTruncate = false;
      const out = await callLLM(REVIEW_SYSTEM, [
        reviewHead(p),
        '',
        '【看稿范围】' + heading,
        '',
        '【原文材料】',
        material,
        '',
        '请严格按下面结构输出审稿报告：',
        structure
      ].join('\n'), {
        maxTokens: 7000,
        complete: true,
        onTruncated: () => { didTruncate = true; },
        onChunk: (d) => {
          full += d;
          $('reviewReport').textContent = full;
        }
      });
      let report = (out || full).trim();
      if (didTruncate) {
        report += '\n\n〔提示：原输出触发长度上限，已自动续写补全；个别处可能衔接不够顺，请以完整报告为准。〕';
        toast('看稿报告已生成并自动补全（原文未改动）');
      } else {
        toast('看稿报告已生成（原文未改动）');
      }
      p.reviewReport = report;
      $('reviewReport').textContent = report;
      saveState();
    } catch (e) {
      const msg = '看稿失败：' + (e && e.message ? e.message : String(e));
      p.reviewReport = msg;
      $('reviewReport').textContent = msg;
      toast(msg, true);
    }
    finally { setBusy(false); hideLoading(); }
  }

  // ===== 区间看稿记忆：让后一段看稿能承接前一段 =====
  function emptyReviewMemory() { return { items: [], selected: [], touched: false }; }

  function clipText(text, n) {
    const s = String(text || '');
    return s.length <= n ? s : s.slice(0, n) + '\n……（此处已按上下文上限截断，完整版见存档报告）';
  }

  function buildLedger(picked, from) {
    const lines = [], seen = new Set();
    picked.forEach((c, i) => {
      const body = String(c.content || '');
      const no = from + i;
      const re = /(欠阴[：:]?\s*\d+\s*年(?:\d+\s*个月)?|余寿[^\n，。；]{0,18}|\d+\s*年(?:\d+\s*个月)?)/g;
      let m;
      while ((m = re.exec(body)) && lines.length < 80) {
        const v = m[1].replace(/\s+/g, '');
        const key = no + '|' + v;
        if (seen.has(key)) continue;
        seen.add(key);
        lines.push('第' + no + '章：' + v);
      }
    });
    return lines.slice(0, 80).join('\n');
  }

  function buildIndex(picked, from) {
    return picked.map((c, i) => {
      const body = String(c.content || '');
      return '第' + (from + i) + '章《' + (c.title || '') + '》\n开头：' + body.slice(0, 180) + '\n结尾：' + body.slice(-120);
    }).join('\n');
  }

  function buildUnresolved(report) {
    return String(report || '').split('\n').filter(l => {
      const s = l.trim();
      return s.length > 8 && s.length < 220 && /P0|P1|P2|P3|必须|矛盾|复读|断裂|重名|冲突|未接|失联|对不上|硬伤|需改|建议/.test(s);
    }).slice(0, 45).join('\n');
  }

  function saveReviewMemory(p, from, to, report, picked) {
    const mem = p.reviewMemory || (p.reviewMemory = emptyReviewMemory());
    const raw = picked.map((c, i) => ({ no: from + i, title: c.title || '', text: String(c.content || '') }));
    const item = {
      id: 'rv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      from: from, to: to, createdAt: Date.now(),
      report: clipText(report, 50000),
      unresolved: buildUnresolved(report),
      ledger: buildLedger(picked, from),
      index: buildIndex(picked, from),
      raw: raw
    };
    mem.items.push(item);
    if (mem.items.length > 12) mem.items.splice(0, mem.items.length - 12);
    // 控制本地存储体积：只保留最近三份的边界原文，其余只留报告与索引
    mem.items.forEach((x, idx) => {
      if (idx < mem.items.length - 3) delete x.raw;
      else if (Array.isArray(x.raw) && x.raw.length > 16) {
        x.raw = x.raw.slice(0, 4).concat(x.raw.slice(-12));
      }
    });
    // 不在这里预设 selected：承接来源由当前起始章在 resolveCarryItems 中动态推导，
    // 否则会把刚看完的区间自己当成“已看区间”造成自我引用。
  }

  function resolveCarryItems(p, from) {
    const mem = p.reviewMemory || emptyReviewMemory();
    if (mem.touched) return mem.items.filter(it => mem.selected.indexOf(it.id) >= 0);
    if (!Number.isFinite(from)) return [];
    const exact = mem.items.filter(it => it.to === from - 1).sort((a, b) => b.createdAt - a.createdAt);
    if (exact.length) return [exact[0]];
    const before = mem.items.filter(it => it.to < from).sort((a, b) => b.to - a.to);
    return before.length ? [before[0]] : [];
  }

  function continuityFor(p, from, to) {
    const chosen = resolveCarryItems(p, from);
    if (!chosen.length) return null;
    const blocks = chosen.map(it => {
      const parts = [
        '【已看区间】第' + it.from + '—' + it.to + '章',
        '【该次报告全文】\n' + clipText(it.report, 12000),
        '【未解决/待核对清单】\n' + clipText(it.unresolved || buildUnresolved(it.report), 4000),
        '【人物与数值口径表】\n' + clipText(it.ledger, 4000),
        '【正文压缩索引】\n' + clipText(it.index, 9000)
      ];
      if (Array.isArray(it.raw) && it.raw.length) {
        const raw = it.raw.map(x => '第' + x.no + '章《' + x.title + '》\n' + x.text).join('\n\n');
        parts.push('【已看区间边界章节原文（用于跨区间复读比对）】\n' + clipText(raw, 14000));
      }
      return parts.join('\n\n');
    });
    return {
      text: '【承接档案：以下区间已看过，不要重复报已经指出的问题；重点检查跨区间复读、人物与数值口径冲突、伏笔是否接得上】\n\n' + blocks.join('\n\n────────\n\n'),
      sources: chosen.map(it => '第' + it.from + '—' + it.to + '章').join('、')
    };
  }

  function updateCarryHint(p) {
    const el = $('carryHint');
    if (!el) return;
    const from = parseInt(($('f-reviewFrom') || {}).value, 10);
    const mem = p.reviewMemory || emptyReviewMemory();
    const chosen = resolveCarryItems(p, from);
    if (!chosen.length) { el.textContent = '当前未承接历史报告，本次区间将独立看稿。'; return; }
    const adj = chosen.some(it => it.to === from - 1);
    el.textContent = '本次承接：' + chosen.map(it => '第' + it.from + '—' + it.to + '章').join('、') + (adj ? '（相邻区间，自动承接）' : '') + '；报告末尾单列跨区间一致性。';
  }

  function renderReviewMemory(p) {
    const list = $('reviewMemoryList');
    if (!list) return;
    const mem = p.reviewMemory || emptyReviewMemory();
    if (!mem.items.length) {
      list.innerHTML = '<em class="review-memory-empty">还没有历史看稿。看完一个区间后会自动存档。</em>';
    } else {
      const from = parseInt(($('f-reviewFrom') || {}).value, 10);
      const carried = resolveCarryItems(p, from).map(it => it.id);
      list.innerHTML = mem.items.slice().reverse().map(it => {
        const checked = carried.indexOf(it.id) >= 0 ? ' checked' : '';
        const d = new Date(it.createdAt);
        const ts = isNaN(d.getTime()) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        return '<div class="review-memory-item"><label><input type="checkbox" data-rv-id="' + it.id + '"' + checked + '><span>第' + it.from + '—' + it.to + '章</span><span class="rv-tag">' + ts + '</span></label></div>';
      }).join('');
      list.querySelectorAll('input[type=checkbox]').forEach(el => {
        el.addEventListener('change', () => {
          const p2 = project(), m = p2.reviewMemory;
          const id = el.getAttribute('data-rv-id');
          if (!m.touched) {
            // 首次手动勾选：先把自动推导的承接集固化下来，再应用本次点击
            m.selected = resolveCarryItems(p2, parseInt(($('f-reviewFrom') || {}).value, 10)).map(x => x.id);
            m.touched = true;
          }
          if (el.checked) { if (m.selected.indexOf(id) < 0) m.selected.push(id); }
          else { m.selected = m.selected.filter(x => x !== id); }
          saveState();
          renderReviewMemory(p2);
        });
      });
    }
    updateCarryHint(p);
  }

  const RANGE_BATCH_SYSTEM = [
    '你是资深中文网文签约编辑，熟悉番茄小说的读者偏好、签约审核与 AI 内容治理规则。',
    '这是"区间看稿"的一批。你只输出本批的审稿发现，绝不改写原文，不输出解释或元话语。',
    '报告必须具体到词句或段落位置，重点发现跨章复读、重复段落、句式卡带、伏笔矛盾与爽点断档。',
    '尊重作者已声明的写作偏好，不要把偏好本身当成问题。'
  ].join('\n');

  const RANGE_BATCH_STRUCTURE = [
    '1. 本批一句话结论',
    '2. 本批最值得保留的优点（引用原文短句，最多3条）',
    '3. 本批必须修改的问题（指出章号与具体词句，最多5条）',
    '4. 本批 AI 痕迹与跨章复读（列出具体套语、重复句式或重复段落及所在章）',
    '5. 本批爽点与钩子（节奏是否掉档、章末钩子是否有力）'
  ].join('\n');

  const RANGE_FINAL_STRUCTURE = [
    '1. 整体判断（一句话）',
    '2. 本区间开篇吸引力与主线推进',
    '3. 人物弧光与伏笔（含伏笔矛盾、回收情况）',
    '4. 爽点与节奏分布（指出掉点章号）',
    '5. AI 痕迹与跨章复读（列出具体词句及所在章）',
    '6. 签约风险与优先修改清单（按急迫程度排序）'
  ].join('\n');

  function splitRangeBatches(chapters, maxChars, from) {
    const batches = [];
    let cur = [], size = 0, start = from || 1;
    for (let i = 0; i < chapters.length; i++) {
      const c = chapters[i];
      const body = String(c.content || '');
      const no = (from || 1) + i;
      // 章号必须用全书章号，否则看101—152章时会被当成第1—52章，导致报告章号全错
      const block = '第' + no + '章《' + (c.title || '') + '》\n' + body;
      if (cur.length && size + block.length > maxChars) {
        batches.push({ text: cur.join('\n\n'), start: start, end: no - 1 });
        cur = []; size = 0; start = no;
      }
      cur.push(block); size += block.length;
    }
    if (cur.length) batches.push({ text: cur.join('\n\n'), start: start, end: (from || 1) + chapters.length - 1 });
    return batches;
  }

  async function runRangeReview(p) {
    const total = p.chapters.length;
    if (!total) { toast('还没有章节可看', true); return; }
    let from = parseInt($('f-reviewFrom').value, 10);
    let to = parseInt($('f-reviewTo').value, 10);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from < 1 || to < 1) {
      toast('请填写有效的起止章号', true); return;
    }
    from = Math.max(1, Math.floor(from));
    to = Math.min(total, Math.floor(to));
    if (from > to) { toast('起始章不能大于结束章', true); return; }
    if (to - from + 1 > 100) {
      to = from + 99;
      toast('单次最多看 100 章，已按第 ' + from + '—' + to + ' 章处理', true);
      $('f-reviewTo').value = to;
    }
    const picked = p.chapters.slice(from - 1, to);
    const batches = splitRangeBatches(picked, 16000, from);
    const totalBatches = batches.length;
    const partials = [];
    const carry = continuityFor(p, from, to);

    setBusy(true);
    try {
      for (let i = 0; i < totalBatches; i++) {
        const b = batches[i];
        showLoading('区间精读：第 ' + (i + 1) + '/' + totalBatches + ' 批（第 ' + b.start + '—' + b.end + ' 章）……', true);
        let full = '';
        const heading = '第 ' + from + ' 章至第 ' + to + ' 章（共 ' + (to - from + 1) + ' 章）第 ' + (i + 1) + '/' + totalBatches + ' 批全文，本批为第 ' + b.start + '—' + b.end + ' 章';
        const out = await callLLM(RANGE_BATCH_SYSTEM, [
          reviewHead(p),
          '',
          carry ? carry.text : '',
          '【看稿范围】' + heading,
          '',
          '【本批原文材料（全文）】',
          b.text,
          '',
          '请严格按下面结构输出本批审稿发现：',
          RANGE_BATCH_STRUCTURE,
          carry ? '\n注意：本批章号是全书章号，直接引用，不要重新编号。承接档案里已指出的问题不要重复报，但如在本批再次出现请标明“跨区间复读”。' : ''
        ].join('\n'), {
          maxTokens: 4000,
          complete: true,
          onChunk: (d) => { full += d; }
        });
        partials.push('【第 ' + (i + 1) + ' 批】\n' + (out || full).trim());
        $('reviewReport').textContent = '已完成 ' + (i + 1) + ' / ' + totalBatches + ' 批全文精读，正在汇总……\n\n' + partials.join('\n\n');
      }

      showLoading('正在汇总区间审稿报告……', true);
      let finalFull = '', didTruncate = false;
      const finalStructure = carry
        ? RANGE_FINAL_STRUCTURE + '\n7. 与已看区间的跨区间一致性（人物身份、数值口径、伏笔接续、复读句是否延续、上次未解决问题是否仍存在）'
        : RANGE_FINAL_STRUCTURE;
      const out = await callLLM(REVIEW_SYSTEM, [
        reviewHead(p),
        '',
        carry ? carry.text : '',
        '【看稿范围】第 ' + from + ' 章至第 ' + to + ' 章（共 ' + (to - from + 1) + ' 章，分 ' + totalBatches + ' 批全文精读）',
        '',
        '【分批审稿发现】',
        partials.join('\n\n'),
        '',
        '请把上面的分批发现去重、合并成一份完整的区间审稿报告，严格按下面结构输出：',
        finalStructure,
        '',
        '汇总要求：合并同类问题，按急迫程度排序；指出具体章号与原文短句，章号一律用全书章号（第 ' + from + '—' + to + ' 章），不要重新编号；重点覆盖跨章复读、伏笔矛盾与节奏掉点。',
        carry ? '\n本次为承接看稿（承接来源：' + carry.sources + '）。报告以“本区间新问题”为主，已经在上次报告中指出且本次未再出现的问题不要重复列；凡与上次区间有关联的，必须写明“承接第几章的什么问题、现在是延续还是已修复”。' : ''
      ].join('\n'), {
        maxTokens: 7000,
        complete: true,
        onTruncated: () => { didTruncate = true; },
        onChunk: (d) => {
          finalFull += d;
          $('reviewReport').textContent = finalFull;
        }
      });
      let report = (out || finalFull).trim();
      if (didTruncate) {
        report += '\n\n〔提示：原输出触发长度上限，已自动续写补全；个别处可能衔接不够顺，请以完整报告为准。〕';
        toast('区间看稿报告已生成并自动补全（原文未改动）');
      } else {
        toast('区间看稿报告已生成（第 ' + from + '—' + to + ' 章，原文未改动）');
      }
      p.reviewReport = report;
      saveReviewMemory(p, from, to, report, picked);
      renderReviewMemory(p);
      $('reviewReport').textContent = report;
      saveState();
    } catch (e) {
      const msg = '区间看稿失败：' + (e && e.message ? e.message : String(e));
      $('reviewReport').textContent = msg;
      toast(msg, true);
    } finally {
      setBusy(false); hideLoading();
    }
  }

  function humanCheck() {
    const p = project(); const c = currentChapter(p);
    if (!c || !c.content.trim()) { toast('当前章节还没有正文', true); return; }
    const text = String(c.content);
    const len = countWords(text) || 1;
    const hits = [];
    AI_WORDS.forEach(w => {
      const n = text.split(w).length - 1;
      if (n > 0) hits.push({ w: w, n: n });
    });
    hits.sort((a, b) => b.n - a.n);
    const clean = text.replace(/[\s，。！？；：、,.!?;:“”‘’（）()【】\n]/g, '');
    const grams = {};
    for (let i = 0; i + 4 <= clean.length; i++) {
      const g = clean.slice(i, i + 4);
      grams[g] = (grams[g] || 0) + 1;
    }
    const repKeys = Object.keys(grams).filter(g => grams[g] >= 3);
    const repeats = repKeys.sort((a, b) => grams[b] - grams[a]).slice(0, 8)
      .map(g => g + '（' + grams[g] + '次）');
    const hitSum = hits.reduce((s, h) => s + h.n, 0);
    const repSum = repKeys.reduce((s, g) => s + (grams[g] - 2), 0);
    const idx = Math.min(100, Math.round(hitSum * 1.2 + repSum * 3));
    p.humanReport = [
      '本章：' + (c.title || '未命名'),
      '字数：' + len,
      'AI 痕迹指数：' + idx + ' / 100（越低越自然；本地估算，非平台检测结果）',
      '',
      '高频套语：' + (hits.length ? hits.map(h => h.w + '×' + h.n).join('、') : '未发现'),
      '重复四字短语：' + (repeats.length ? repeats.join('、') : '未发现明显重复'),
      '',
      '建议：' + (idx >= 30
        ? '套语和重复偏多，建议先用「去 AI 味精修」处理，再人工通读一遍。'
        : '节奏较自然，仍建议人工通读，替换最生硬的 3 处表达。')
    ].join('\n');
    $('humanReport').textContent = p.humanReport;
    saveState();
    toast('人工感体检完成');
  }

  /* ---------- 世界观索引：每章增量抽取 ---------- */
  function parseJsonObject(text) {
    let t = String(text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('模型未返回有效的设定 JSON');
    return JSON.parse(t.slice(a, b + 1));
  }

  const WORLD_FIELDS = [
    '固定字段（缺项返回空数组）：',
    'characters: [{name,alias:[],role,traits:[],firstChapter}] 本章出现或被明确提到的人物；alias 收称呼、简称、外号。',
    'events: [{chapter,event,time,location}] 本章关键事件，一条一句。',
    'relations: [{a,b,type,note,fromChapter}] 人物关系；a、b 填人物姓名或 alias 里的称呼；type 用 2—6 字中文（如 师徒、债主与欠债人、宿敌、同盟、父子、上下级）；note 写清本章哪句话或哪个动作体现该关系。',
    'rules: [{name,content,cost,firstChapter}] 本章新出现的世界规则、金手指能力或代价。',
    'factions: [{name,desc,firstChapter}] 本章新出现的组织、势力或地点势力。'
  ].join('\n');

  const WORLD_SYSTEM = [
    '你是长篇小说设定档案管理员，把一章正文压缩成结构化索引。只输出一个 JSON 对象，不要代码块、不要解释文字。',
    WORLD_FIELDS,
    '重要：人物关系不要只列人名。只要本章有对话、动作、称呼、心理活动能体现两人关系，就必须写进 relations，并在 note 里写出依据；依据不足的不要编造。',
    '规则与势力同理：本章明确展示了新规则/新组织才写入，没有就返回空数组（全书基线另由设定生成，不要重复抄基线内容）。',
    '示例：{"characters":[{"name":"郝运","alias":["小运"],"role":"主角","traits":["谨慎"],"firstChapter":1}],"events":[{"chapter":1,"event":"郝运在旧楼收到一张欠条","time":"子时","location":"旧楼"}],"relations":[{"a":"郝运","b":"周立","type":"债主与欠债人","note":"周立登门说欠债须以阳寿偿还","fromChapter":1}],"rules":[{"name":"欠阴账","content":"欠债须以阳寿偿还","cost":"折寿","firstChapter":1}],"factions":[]}',
    '所有 firstChapter / fromChapter / chapter 都填【本章章号】。'
  ].join('\n');

  const SETUP_SYSTEM = [
    '你是长篇小说设定档案管理员。根据作品设定建立全书世界观基线。只输出一个 JSON 对象，不要代码块、不要解释文字。',
    WORLD_FIELDS,
    '重点：rules 要把金手指的能力、限制、代价拆成一条条独立规则；factions 要列出设定中明确写出的组织、势力、地点势力。',
    'characters 收录设定中明确写出的主角、反派、重要配角；relations 按设定里明确的身份与对立关系生成，type 用 2—6 字中文。',
    'events 从大纲抽关键节点。所有 firstChapter / fromChapter / chapter 一律填 0，表示来自作品设定而非正文章节。',
    '禁止编造设定里没有的内容；信息不足的字段返回空数组。'
  ].join('\n');

  function normText(v) { return String(v == null ? '' : v).trim(); }
  function asArray(v) { return Array.isArray(v) ? v : []; }
  function uniqAdd(target, values) {
    values.forEach(v => { if (v && target.indexOf(v) < 0) target.push(v); });
  }
  function cleanName(v) { return normText(v).replace(/[（(][^）)]*[）)]/g, '').trim(); }
  function resolveWorldName(name, chars) {
    const s = normText(name);
    if (!s) return '';
    const list = asArray(chars);
    const hit = list.find(c => cleanName(c.name) === s);
    if (hit) return normText(hit.name);
    const aliasHit = list.find(c => asArray(c.alias).some(a => cleanName(a) === s));
    if (aliasHit) return normText(aliasHit.name);
    const contain = list.find(c => s.indexOf(cleanName(c.name)) >= 0 || cleanName(c.name).indexOf(s) >= 0);
    if (contain) return normText(contain.name);
    return s;
  }

  function mergeWorldIndex(w, data, chapterNo, chapterId, chapterTitle) {
    if (!w) return;
    const drop = list => asArray(list).filter(it => Number(it.sourceChapter) !== chapterNo);
    w.characters = drop(w.characters);
    w.events = drop(w.events);
    w.relations = drop(w.relations);
    w.rules = drop(w.rules);
    w.factions = drop(w.factions);

    asArray(data.characters).forEach(x => {
      const name = normText(x.name); if (!name) return;
      const traits = asArray(x.traits).map(normText).filter(Boolean);
      const aliases = asArray(x.alias).map(normText).filter(Boolean);
      const old = w.characters.find(c => normText(c.name) === name);
      if (old) {
        uniqAdd(old.alias, aliases);
        uniqAdd(old.traits, traits);
        if (normText(x.role)) old.role = normText(x.role);
        if (chapterNo > 0) old.firstChapter = Math.min(old.firstChapter || chapterNo, chapterNo);
      } else {
        w.characters.push({
          id: uid(), name: name, alias: aliases, role: normText(x.role), traits: traits,
          firstChapter: chapterNo, sourceChapter: chapterNo
        });
      }
    });

    asArray(data.events).forEach(x => {
      const event = normText(x.event); if (!event) return;
      if (w.events.some(e => Number(e.sourceChapter) === chapterNo && normText(e.event) === event)) return;
      w.events.push({
        id: uid(), chapter: chapterNo, event: event,
        time: normText(x.time), location: normText(x.location), sourceChapter: chapterNo
      });
    });

    asArray(data.relations).forEach(x => {
      const a = resolveWorldName(x.a, w.characters), b = resolveWorldName(x.b, w.characters), type = normText(x.type) || '关联';
      if (!a || !b) return;
      const note = normText(x.note);
      const old = w.relations.find(r => normText(r.a) === a && normText(r.b) === b && normText(r.type) === type);
      if (old) {
        if (note && note !== old.note) old.note = old.note ? old.note + '；' + note : note;
        if (chapterNo > 0) old.fromChapter = Math.min(old.fromChapter || chapterNo, chapterNo);
      } else {
        w.relations.push({
          id: uid(), a: a, b: b, type: type, note: note,
          fromChapter: chapterNo, sourceChapter: chapterNo
        });
      }
    });

    asArray(data.rules).forEach(x => {
      const name = normText(x.name), content = normText(x.content);
      if (!name && !content) return;
      const key = name || content.slice(0, 12);
      const old = w.rules.find(r => normText(r.name) === key);
      const cost = normText(x.cost);
      if (old) {
        if (content && content !== old.content) old.content = content;
        if (cost && cost !== old.cost) old.cost = cost;
        if (chapterNo > 0) old.firstChapter = Math.min(old.firstChapter || chapterNo, chapterNo);
      } else {
        w.rules.push({
          id: uid(), name: key, content: content, cost: cost,
          firstChapter: chapterNo, sourceChapter: chapterNo
        });
      }
    });

    asArray(data.factions).forEach(x => {
      const name = normText(x.name); if (!name) return;
      const desc = normText(x.desc);
      const old = w.factions.find(f => normText(f.name) === name);
      if (old) {
        if (desc && desc !== old.desc) old.desc = desc;
        if (chapterNo > 0) old.firstChapter = Math.min(old.firstChapter || chapterNo, chapterNo);
      } else {
        w.factions.push({
          id: uid(), name: name, desc: desc,
          firstChapter: chapterNo, sourceChapter: chapterNo
        });
      }
    });

    if (chapterNo > 0) {
      w.chapters = asArray(w.chapters).filter(c => Number(c.no) !== chapterNo && c.id !== chapterId);
      w.chapters.push({ id: chapterId, no: chapterNo, title: normText(chapterTitle), at: Date.now() });
    }
    w.updatedAt = Date.now();
  }

  /* ---------- 设定基线：从作品设定一次性建立世界观底稿 ---------- */
  const SETUP_KEYS = ['title', 'channel', 'genre', 'hook', 'gold', 'hero', 'villain', 'taboos', 'synopsis', 'outline', 'style', 'pov'];

  function setupSignatureOf(p) {
    return SETUP_KEYS.map(k => String(p[k] == null ? '' : p[k]).trim()).join('\u0001');
  }
  function hasSetup(p) {
    return ['hook', 'gold', 'hero', 'villain', 'synopsis', 'outline']
      .some(k => !!String(p[k] || '').trim());
  }
  function setupUserText(p) {
    return [
      '【书名】' + normText(p.title),
      '【频道 / 题材】' + normText(p.channel) + ' / ' + normText(p.genre),
      '【卖点 / 钩子】' + normText(p.hook),
      '【金手指 / 核心设定】' + normText(p.gold),
      '【主角】' + normText(p.hero),
      '【反派】' + normText(p.villain),
      '【风格 / 视角】' + normText(p.style) + ' / ' + normText(p.pov),
      '【禁区 / 禁忌】' + normText(p.taboos),
      '【简介】' + normText(p.synopsis),
      '【大纲】' + String(p.outline || '').slice(0, 12000)
    ].join('\n');
  }
  function clearSetupItems(w) {
    ['characters', 'events', 'relations', 'rules', 'factions'].forEach(k => {
      w[k] = asArray(w[k]).filter(it => it.origin !== 'setup' && Number(it.sourceChapter) !== 0);
    });
  }
  async function buildWorldBaseline(p, quiet) {
    if (!p || !hasSetup(p)) {
      if (!quiet) toast('请先填写金手指、简介或大纲等作品设定', true);
      return false;
    }
    if (!state.settings.apiKey && location.port !== '8787') {
      if (!quiet) toast('请先在 API 设置里填写密钥', true);
      return false;
    }
    if (!quiet) { setBusy(true); showLoading('正在从作品设定生成世界观基线……', true); }
    try {
      const out = await callLLM(SETUP_SYSTEM, setupUserText(p), { maxTokens: 3200, temperature: 0.2 });
      const data = parseJsonObject(out);
      if (!p.worldIndex) p.worldIndex = emptyWorldIndex();
      const w = p.worldIndex;
      clearSetupItems(w);
      mergeWorldIndex(w, data, 0, 'setup', '作品设定');
      ['characters', 'events', 'relations', 'rules', 'factions'].forEach(k => {
        asArray(w[k]).forEach(it => { if (Number(it.sourceChapter) === 0) it.origin = 'setup'; });
      });
      w.baseline = { at: Date.now() };
      w.setupSignature = setupSignatureOf(p);
      w.baselineAt = Date.now();
      saveState();
      if (!quiet) { renderWorld(); toast('世界观基线已生成'); }
      return true;
    } catch (e) {
      if (!quiet) toast('设定基线生成失败：' + e.message, true);
      return false;
    } finally {
      if (!quiet) { setBusy(false); hideLoading(); }
    }
  }
  async function ensureWorldBaseline(p, quiet) {
    if (!p || !hasSetup(p)) return false;
    const w = p.worldIndex || (p.worldIndex = emptyWorldIndex());
    if (w.baseline && w.setupSignature === setupSignatureOf(p)) return false;
    return buildWorldBaseline(p, quiet === undefined ? true : quiet);
  }

  async function autoExtractChapter(p, index, quiet) {
    const c = p.chapters[index];
    if (!c || !c.content.trim()) return false;
    if (!state.settings.apiKey && location.port !== '8787') return false;
    await ensureWorldBaseline(p, true);
    try {
      const out = await callLLM(WORLD_SYSTEM, [
        '【本章章号】第' + (index + 1) + '章',
        '【章节标题】' + normText(c.title),
        '【本章正文】',
        String(c.content).slice(0, 9000)
      ].join('\n'), { maxTokens: 2200, temperature: 0.2 });
      const data = parseJsonObject(out);
      if (!p.worldIndex) p.worldIndex = emptyWorldIndex();
      mergeWorldIndex(p.worldIndex, data, index + 1, c.id, c.title);
      saveState();
      if (!quiet) renderWorld();
      return true;
    } catch (e) {
      if (!quiet) console.warn('世界观抽取失败', e);
      return false;
    }
  }

  let worldRebuildArmed = false;
  async function refreshWorld(scope) {
    if (!assertReady()) return;
    const p = project();
    if (scope === 'chapter') {
      const c = currentChapter(p);
      if (!c || !c.content.trim()) { toast('当前章节还没有正文', true); return; }
      setBusy(true); showLoading('正在抽取本章设定……', true);
      const ok = await autoExtractChapter(p, p.chapters.indexOf(c), false);
      setBusy(false); hideLoading();
      toast(ok ? '本章设定已更新' : '抽取失败，请检查接口或重试', !ok);
      return;
    }
    if (!p.chapters.length) { toast('还没有章节可重建', true); return; }
    setBusy(true);
    let n = 0;
    try {
      for (let i = 0; i < p.chapters.length; i++) {
        showLoading('重建索引 ' + (i + 1) + '/' + p.chapters.length + '……', true);
        if (await autoExtractChapter(p, i, true)) n++;
      }
      renderWorld();
      toast('索引重建完成：' + n + '/' + p.chapters.length + ' 章');
    } catch (e) { toast('重建失败：' + e.message, true); }
    finally { setBusy(false); hideLoading(); }
  }

  function armWorldRebuild() {
    if (!worldRebuildArmed) {
      worldRebuildArmed = true;
      $('btnWorldRebuild').textContent = '确认重建（耗 token）';
      toast('再点一次确认；全书重建会逐章调用接口');
      setTimeout(() => {
        worldRebuildArmed = false;
        if ($('btnWorldRebuild')) $('btnWorldRebuild').textContent = '重建全书索引';
      }, 5000);
      return;
    }
    worldRebuildArmed = false;
    $('btnWorldRebuild').textContent = '重建全书索引';
    refreshWorld('book');
  }

  function worldChapLabel(v, item) {
    if (item && (item.origin === 'setup' || Number(item.sourceChapter) === 0)) return '设定基线';
    const n = Number(v);
    return n > 0 ? '第 ' + n + ' 章' : '未标注';
  }
  function worldItemHtml(kind, item, body) {
    const no = item.chapter || item.firstChapter || item.fromChapter || '';
    return '<div class="world-item"><div>' + body + '</div>' +
      '<div class="ops">' +
      '<button class="btn ghost sm" data-jump="' + esc(no) + '">跳章</button>' +
      '<button class="btn ghost sm" data-del="' + kind + ':' + esc(item.id) + '">移除</button>' +
      '</div></div>';
  }

  const GRAPH_W = 680;
  const GRAPH_GROUPS = [
    { name: '主角阵营', test: /主角|主人公|男主|女主|搭档|伙伴|同伴|盟友|助手|队友|自己|我/ },
    { name: '对立阵营', test: /反派|敌|对手|债主|催账|鬼差|阴差|上司|上级|老板|头目|首领|债|追杀/ },
    { name: '其他人物', test: /.*/ }
  ];

  function factionIndex(n) {
    const role = String(n.role || '');
    for (let i = 0; i < GRAPH_GROUPS.length; i++) {
      if (i === GRAPH_GROUPS.length - 1) return i;
      if (GRAPH_GROUPS[i].test.test(role)) return i;
    }
    return GRAPH_GROUPS.length - 1;
  }

  function prepareWorldGraph(w) {
    const chars = asArray(w.characters).slice();
    const relsRaw = asArray(w.relations).slice();
    const names = {};
    chars.forEach(c => {
      const n = normText(c.name);
      if (n) {
        names[n] = n;
        asArray(c.alias).forEach(a => { const s = cleanName(a); if (s) names[s] = n; });
      }
    });
    const canon = v => names[normText(v)] || names[cleanName(v)] || normText(v);
    relsRaw.forEach(r => { r._a = canon(r.a); r._b = canon(r.b); });
    const degree = {};
    relsRaw.forEach(r => {
      if (!r._a || !r._b) return;
      degree[r._a] = (degree[r._a] || 0) + 1;
      degree[r._b] = (degree[r._b] || 0) + 1;
    });
    const sorted = chars.slice().sort((a, b) =>
      (degree[normText(b.name)] || 0) - (degree[normText(a.name)] || 0));
    const nodes = sorted.slice(0, 16);
    relsRaw.forEach(r => {
      ['_a', '_b'].forEach(k => {
        const n = r[k];
        if (n && !nodes.some(x => normText(x.name) === n)) {
          nodes.push({ name: n, role: '关系提及', firstChapter: r.fromChapter, virtual: true });
        }
      });
    });
    const shown = nodes.slice(0, 20);
    if (!shown.length) return null;
    const rels = relsRaw.filter(r => r._a && r._b && r._a !== r._b &&
      shown.some(n => normText(n.name) === r._a) && shown.some(n => normText(n.name) === r._b)).slice(0, 40);

    const graphPos = (w.graphPos && typeof w.graphPos === 'object') ? w.graphPos : {};
    const groups = [];
    let cursorY = 14;
    GRAPH_GROUPS.forEach((gdef, gi) => {
      const members = shown.filter(n => factionIndex(n) === gi);
      if (!members.length) return;
      const perRow = Math.min(6, members.length);
      const rows = Math.ceil(members.length / perRow);
      const bandH = 30 + rows * 66 + 6;
      const band = { name: gdef.name, y: cursorY, h: bandH, idx: gi, items: [] };
      members.forEach((n, i) => {
        const r = Math.floor(i / perRow), c = i % perRow;
        const step = (GRAPH_W - 40) / perRow;
        band.items.push({ node: n, key: normText(n.name), x: 20 + step * (c + 0.5), y: cursorY + 30 + r * 66 + 30 });
      });
      groups.push(band);
      cursorY += bandH + 10;
    });
    const height = Math.max(230, cursorY + 24);

    const pos = {};
    groups.forEach(b => b.items.forEach(it => {
      const custom = graphPos[it.key];
      const useCustom = custom && Number.isFinite(custom.x) && Number.isFinite(custom.y);
      it.x = useCustom ? Math.max(24, Math.min(GRAPH_W - 24, custom.x)) : it.x;
      it.y = useCustom ? Math.max(40, Math.min(height - 24, custom.y)) : it.y;
      pos[it.key] = { x: it.x, y: it.y };
    }));

    const edgeData = [];
    rels.forEach((r, ri) => {
      const p1 = pos[r._a], p2 = pos[r._b];
      if (!p1 || !p2) return;
      const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len;
      const x1 = p1.x + ux * 24, y1 = p1.y + uy * 24;
      const x2 = p2.x - ux * 26, y2 = p2.y - uy * 26;
      const label = String(r.type || '关联').slice(0, 10);
      edgeData.push({
        a: r._a, b: r._b, ri: ri,
        d: 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ',' + y2.toFixed(1),
        title: esc(r._a + ' — ' + label + ' — ' + r._b + (r.note ? '：' + r.note : ''))
      });
    });
    return { shown: shown, pos: pos, degree: degree, edgeData: edgeData, groups: groups, width: GRAPH_W, height: height };
  }

  function graphBands(g, colors, textColor) {
    let s = '';
    g.groups.forEach((b, i) => {
      s += '<rect x="8" y="' + b.y.toFixed(1) + '" width="' + (GRAPH_W - 16) + '" height="' + b.h.toFixed(1) +
        '" rx="9" fill="' + colors[i % colors.length] + '"/>';
      s += '<text x="20" y="' + (b.y + 19).toFixed(1) + '" font-size="11" font-weight="600" fill="' + textColor + '">' +
        esc(b.name) + ' · ' + b.items.length + ' 人</text>';
    });
    return s;
  }

  let graphDrag = null, suppressJump = false, graphDragBound = false;

  function bindGraphDrag(w) {
    if (graphDragBound) return;
    graphDragBound = true;
    const host = $('worldGraph');
    host.addEventListener('pointerdown', e => {
      const node = e.target.closest('.node[data-node]');
      if (!node) return;
      const svg = host.querySelector('svg');
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const vbW = svg.viewBox.baseVal.width, vbH = svg.viewBox.baseVal.height;
      graphDrag = {
        w: w, name: node.dataset.node,
        sx: e.clientX, sy: e.clientY,
        ox: Number(node.dataset.x) || 0, oy: Number(node.dataset.y) || 0,
        scale: vbW / rect.width, vbW: vbW, vbH: vbH, moved: false
      };
      e.preventDefault();
    });
    document.addEventListener('pointermove', e => {
      if (!graphDrag) return;
      const d = graphDrag;
      const dx = (e.clientX - d.sx) * d.scale, dy = (e.clientY - d.sy) * d.scale;
      if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
      const nx = Math.max(24, Math.min(d.vbW - 24, d.ox + dx));
      const ny = Math.max(40, Math.min(d.vbH - 24, d.oy + dy));
      if (!d.w.graphPos || typeof d.w.graphPos !== 'object') d.w.graphPos = {};
      d.w.graphPos[d.name] = { x: nx, y: ny };
      renderWorldGraph(d.w);
    });
    document.addEventListener('pointerup', () => {
      if (!graphDrag) return;
      if (graphDrag.moved) {
        suppressJump = true;
        setTimeout(() => { suppressJump = false; }, 0);
        saveState();
      }
      graphDrag = null;
    });
  }

  function nodeTitle(n) {
    const name = normText(n.name);
    return esc(name + (n.role ? '（' + n.role + '）' : '') + '，关系 ' + (g_degreeCache[name] || 0) + ' 条' +
      (n.firstChapter ? '，首见第 ' + n.firstChapter + ' 章' : '') + ' · 可拖动，点一下可跳章');
  }
  let g_degreeCache = {};

  function nodeTransform(it) {
    return ' transform="translate(' + it.x.toFixed(1) + ',' + it.y.toFixed(1) + ')"' +
      ' data-x="' + it.x.toFixed(1) + '" data-y="' + it.y.toFixed(1) + '"';
  }

  function drawGraphClassic(g) {
    g_degreeCache = g.degree;
    let svg = '<svg viewBox="0 0 ' + g.width + ' ' + g.height + '" xmlns="http://www.w3.org/2000/svg" data-style="classic">';
    svg += '<defs><marker id="worldArrow" viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7" refY="3" orient="auto">' +
      '<path d="M0,0 L0,6 L8,3 z" fill="#8a6a52"></path></marker></defs>';
    svg += graphBands(g, ['#f4efe6', '#f6e9e5', '#f0f0ea'], '#8a7259');
    g.edgeData.forEach(e => {
      svg += '<path class="edge" d="' + e.d + '" marker-end="url(#worldArrow)"><title>' + e.title + '</title></path>';
    });
    g.groups.forEach(b => b.items.forEach(it => {
      const n = it.node, name = it.key;
      const r = 17 + Math.min(8, (g.degree[name] || 0) * 2);
      svg += '<g class="node' + (n.virtual ? ' virtual' : '') + '" data-node="' + esc(name) + '" data-jump="' + esc(n.firstChapter || '') + '"' + nodeTransform(it) + '>' +
        '<circle r="' + r + '"></circle>' +
        '<text y="-3">' + esc(name.slice(0, 6)) + '</text>' +
        (n.role ? '<text class="role" y="11">' + esc(String(n.role).slice(0, 5)) + '</text>' : '') +
        '<title>' + nodeTitle(n) + '</title></g>';
    }));
    svg += '<text class="graph-hint" x="' + (g.width / 2) + '" y="' + (g.height - 8) + '">经典版 · 悬停连线看关系，拖动人物可调整位置，点人物跳章</text>';
    return svg + '</svg>';
  }

  function drawGraphRealistic(g) {
    g_degreeCache = g.degree;
    let svg = '<svg viewBox="0 0 ' + g.width + ' ' + g.height + '" xmlns="http://www.w3.org/2000/svg" data-style="realistic">';
    svg += '<defs><pattern id="corkBg" width="18" height="18" patternUnits="userSpaceOnUse">' +
      '<rect width="18" height="18" fill="#c8a172"></rect>' +
      '<circle cx="4" cy="5" r="1.4" fill="#a47b4e" opacity=".55"/>' +
      '<circle cx="13" cy="11" r="1.2" fill="#8d653c" opacity=".45"/>' +
      '<circle cx="8" cy="15" r="1" fill="#deb992" opacity=".6"/>' +
      '</pattern></defs>';
    svg += '<rect width="' + g.width + '" height="' + g.height + '" fill="url(#corkBg)"/>';
    svg += '<rect x="8" y="8" width="' + (g.width - 16) + '" height="' + (g.height - 16) + '" fill="none" stroke="#8b6238" stroke-width="2" opacity=".5"/>';
    g.groups.forEach((b, i) => {
      svg += '<rect x="10" y="' + b.y.toFixed(1) + '" width="' + (g.width - 20) + '" height="' + b.h.toFixed(1) +
        '" rx="3" fill="#e8d9bd" opacity=".45" stroke="#b79a72" stroke-width="1"/>';
      svg += '<text x="22" y="' + (b.y + 19).toFixed(1) + '" font-size="11" font-weight="600" fill="#6b4a2f">' +
        esc(b.name) + ' · ' + b.items.length + ' 人</text>';
    });
    g.edgeData.forEach(e => {
      svg += '<path d="' + e.d + '" fill="none" stroke="#5e1f18" stroke-width="3" opacity=".25" transform="translate(1.5,2)"><title>' + e.title + '</title></path>';
      svg += '<path d="' + e.d + '" fill="none" stroke="#b7372b" stroke-width="2" stroke-linecap="round"><title>' + e.title + '</title></path>';
    });
    g.groups.forEach((b, bi) => b.items.forEach((it, i) => {
      const n = it.node, name = it.key;
      const w = Math.max(64, Math.min(100, name.length * 14 + 22));
      const h = 46, rot = ((i % 3) - 1) * 1.6;
      const dash = n.virtual ? ' stroke-dasharray="4 3"' : '';
      svg += '<g class="node clue' + (n.virtual ? ' virtual' : '') + '" data-node="' + esc(name) + '" data-jump="' + esc(n.firstChapter || '') + '"' + nodeTransform(it) + '>' +
        '<rect x="' + (-w / 2).toFixed(1) + '" y="' + (-h / 2).toFixed(1) + '" width="' + w + '" height="' + h +
        '" rx="2" fill="#fffdf3" stroke="#cbb694" stroke-width="1"' + dash + '/>' +
        '<circle cx="0" cy="' + (-h / 2 + 2).toFixed(1) + '" r="4.5" fill="#a92f24" stroke="#7c2018" stroke-width="1"/>' +
        '<text y="-1" text-anchor="middle" font-size="13" font-weight="600" fill="#3b2b21">' + esc(name.slice(0, 6)) + '</text>' +
        (n.role ? '<text y="13" text-anchor="middle" font-size="10" fill="#8a6a52">' + esc(String(n.role).slice(0, 5)) + '</text>' : '') +
        '<title>' + nodeTitle(n) + '</title></g>';
    }));
    svg += '<text x="' + (g.width / 2) + '" y="' + (g.height - 8) + '" text-anchor="middle" font-size="10" fill="#f2e5cd">侦探档案板 · 悬停红线看关系，拖动纸卡可调整位置</text>';
    return svg + '</svg>';
  }

  function drawGraphCartoon(g) {
    g_degreeCache = g.degree;
    const palette = ['#ff8a80', '#82b1ff', '#a5d6a7', '#ffca62', '#ce93d8', '#80deea', '#f48fb1', '#b0bec5'];
    let svg = '<svg viewBox="0 0 ' + g.width + ' ' + g.height + '" xmlns="http://www.w3.org/2000/svg" data-style="cartoon">';
    svg += '<defs><pattern id="dotBg" width="26" height="26" patternUnits="userSpaceOnUse">' +
      '<circle cx="13" cy="13" r="2.2" fill="#ffd9c7" opacity=".75"/></pattern>' +
      '<marker id="cartoonArrow" viewBox="0 0 6 6" markerWidth="5" markerHeight="5" refX="5" refY="3" orient="auto">' +
      '<path d="M0,0 L0,6 L6,3 z" fill="#a08d7e"></path></marker></defs>';
    svg += '<rect width="' + g.width + '" height="' + g.height + '" fill="#fffaf4"/><rect width="' + g.width + '" height="' + g.height + '" fill="url(#dotBg)"/>';
    g.groups.forEach((b, i) => {
      svg += '<rect x="10" y="' + b.y.toFixed(1) + '" width="' + (g.width - 20) + '" height="' + b.h.toFixed(1) +
        '" rx="12" fill="#ffffff" opacity=".7" stroke="' + palette[i % palette.length] + '" stroke-width="1.5"/>';
      svg += '<text x="22" y="' + (b.y + 19).toFixed(1) + '" font-size="11" font-weight="600" fill="#7a6353">' +
        esc(b.name) + ' · ' + b.items.length + ' 人</text>';
    });
    g.edgeData.forEach(e => {
      const c = palette[e.ri % palette.length];
      svg += '<path d="' + e.d + '" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round" marker-end="url(#cartoonArrow)"><title>' + e.title + '</title></path>';
    });
    g.groups.forEach((b, bi) => b.items.forEach((it, i) => {
      const n = it.node, name = it.key;
      const label = name.slice(0, 6);
      const bubbleW = Math.max(54, label.length * 13 + 14);
      const c = palette[(bi * 3 + i) % palette.length];
      svg += '<g class="node cartoon' + (n.virtual ? ' virtual' : '') + '" data-node="' + esc(name) + '" data-jump="' + esc(n.firstChapter || '') + '"' + nodeTransform(it) + '>' +
        '<circle cy="-4" r="21" fill="' + c + '"/>' +
        '<circle cy="2" r="16" fill="#ffe2c2"/>' +
        '<circle cx="-6" cy="1" r="2" fill="#4a3b32"/>' +
        '<circle cx="6" cy="1" r="2" fill="#4a3b32"/>' +
        '<path d="M-4,8 Q0,12 4,8" fill="none" stroke="#4a3b32" stroke-width="1.5" stroke-linecap="round"/>' +
        '<rect x="' + (-bubbleW / 2).toFixed(1) + '" y="23" width="' + bubbleW + '" height="20" rx="10" fill="#fff" stroke="' + c + '" stroke-width="1.5"/>' +
        '<text y="37" text-anchor="middle" font-size="11" font-weight="600" fill="#4a3b32">' + esc(label) + '</text>' +
        '<title>' + nodeTitle(n) + '</title></g>';
    }));
    svg += '<text x="' + (g.width / 2) + '" y="' + (g.height - 8) + '" text-anchor="middle" font-size="10" fill="#b39a88">Q 版头像版 · 悬停彩线看关系，拖动头像可调整位置</text>';
    return svg + '</svg>';
  }

  function drawGraphMinimal(g) {
    g_degreeCache = g.degree;
    let svg = '<svg viewBox="0 0 ' + g.width + ' ' + g.height + '" xmlns="http://www.w3.org/2000/svg" data-style="minimal">';
    svg += '<defs><marker id="worldArrow" viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7" refY="3" orient="auto">' +
      '<path d="M0,0 L0,6 L8,3 z" fill="#a8b0bb"></path></marker></defs>';
    svg += '<rect width="' + g.width + '" height="' + g.height + '" fill="#ffffff"/>';
    svg += graphBands(g, ['#f7f8fa', '#faf7f6', '#f8f8f6'], '#98a0aa');
    g.edgeData.forEach(e => {
      svg += '<path class="edge-min" d="' + e.d + '" marker-end="url(#worldArrow)"><title>' + e.title + '</title></path>';
    });
    g.groups.forEach(b => b.items.forEach(it => {
      const n = it.node, name = it.key;
      svg += '<g class="node mini' + (n.virtual ? ' virtual' : '') + '" data-node="' + esc(name) + '" data-jump="' + esc(n.firstChapter || '') + '"' + nodeTransform(it) + '>' +
        '<rect x="-42" y="-16" width="84" height="32" rx="8"></rect>' +
        '<text y="-1">' + esc(name.slice(0, 6)) + '</text>' +
        (n.role ? '<text class="role" y="11">' + esc(String(n.role).slice(0, 5)) + '</text>' : '') +
        '<title>' + nodeTitle(n) + '</title></g>';
    }));
    svg += '<text class="graph-hint" x="' + (g.width / 2) + '" y="' + (g.height - 8) + '">极简版 · 悬停连线看关系，拖动人物调整位置，点人物跳章</text>';
    return svg + '</svg>';
  }

  function renderWorldGraph(w) {
    const g = prepareWorldGraph(w);
    if (!g) {
      $('worldGraph').innerHTML = '<div class="world-empty">还没有人物与关系。先在「作品设定」填写金手指 / 简介 / 大纲，点「从设定生成基线」，再生成章节即可自动抽取。</div>';
      return;
    }
    const style = (state.settings && state.settings.worldGraphStyle) || 'minimal';
    if (style === 'realistic') $('worldGraph').innerHTML = drawGraphRealistic(g);
    else if (style === 'cartoon') $('worldGraph').innerHTML = drawGraphCartoon(g);
    else if (style === 'classic') $('worldGraph').innerHTML = drawGraphClassic(g);
    else $('worldGraph').innerHTML = drawGraphMinimal(g);
    bindGraphDrag(w);
  }

  function renderWorld() {
    if (!$('worldStatus')) return;
    const gs = (state.settings && state.settings.worldGraphStyle) || 'minimal';
    document.querySelectorAll('.graph-style-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.style === gs));
    const p = project();
    const w = p.worldIndex || emptyWorldIndex();
    const mode = idbReady ? 'IndexedDB' : (idbFailed ? 'localStorage（IndexedDB 不可用）' : 'localStorage（迁移中）');
    $('worldStatus').textContent =
      '已索引 ' + asArray(w.chapters).length + '/' + p.chapters.length + ' 章 · 人物 ' + asArray(w.characters).length +
      ' · 事件 ' + asArray(w.events).length + ' · 关系 ' + asArray(w.relations).length +
      ' · 规则 ' + asArray(w.rules).length + ' · 势力 ' + asArray(w.factions).length +
      ' · 设定基线：' + (w.baseline ? '已生成' : (hasSetup(p) ? '未生成' : '无设定')) +
      ' · 存储：' + mode + (w.updatedAt ? ' · 最近更新 ' + new Date(w.updatedAt).toLocaleString('zh-CN') : '');

    const put = (id, items, fn, empty) => {
      $(id).innerHTML = items.length ? items.map(fn).join('') : '<div class="world-empty">' + empty + '</div>';
    };
    put('worldCharacters', asArray(w.characters), c => worldItemHtml('characters', c,
      '<b>' + esc(c.name) + '</b>' + (c.role ? ' · ' + esc(c.role) : '') +
      (asArray(c.alias).length ? '<div class="meta">别名：' + esc(c.alias.join('、')) + '</div>' : '') +
      (asArray(c.traits).length ? '<div>特征：' + esc(c.traits.join('、')) + '</div>' : '') +
      '<div class="meta">首见 ' + worldChapLabel(c.firstChapter, c) + '</div>'), '还没有人物卡。');

    put('worldTimeline', asArray(w.events).slice().sort((a, b) => (a.chapter || 0) - (b.chapter || 0)), e => worldItemHtml('events', e,
      '<b>' + worldChapLabel(e.chapter, e) + '</b> · ' + esc(e.event) +
      (e.time ? '<div class="meta">时间：' + esc(e.time) + '</div>' : '') +
      (e.location ? '<div class="meta">地点：' + esc(e.location) + '</div>' : '')), '还没有事件时间线。');

    put('worldRelations', asArray(w.relations), r => worldItemHtml('relations', r,
      '<b>' + esc(r.a) + '</b> — ' + esc(r.type) + ' → <b>' + esc(r.b) + '</b>' +
      (r.note ? '<div>' + esc(r.note) + '</div>' : '') +
      '<div class="meta">起点：' + worldChapLabel(r.fromChapter, r) + '</div>'), '还没有人物关系。');

    put('worldRules', asArray(w.rules), r => worldItemHtml('rules', r,
      '<b>' + esc(r.name) + '</b>' + (r.content ? '<div>' + esc(r.content) + '</div>' : '') +
      (r.cost ? '<div class="meta">代价 / 限制：' + esc(r.cost) + '</div>' : '') +
      '<div class="meta">首见 ' + worldChapLabel(r.firstChapter, r) + '</div>'), '还没有世界规则。');

    put('worldFactions', asArray(w.factions), f => worldItemHtml('factions', f,
      '<b>' + esc(f.name) + '</b>' + (f.desc ? '<div>' + esc(f.desc) + '</div>' : '') +
      '<div class="meta">首见 ' + worldChapLabel(f.firstChapter, f) + '</div>'), '还没有组织势力。');

    renderWorldGraph(w);
  }

  function jumpToChapter(no) {
    const n = Number(no);
    if (!n) { toast('该条目没有章号', true); return; }
    const p = project();
    const c = p.chapters[n - 1];
    if (!c) { toast('第 ' + n + ' 章不存在', true); return; }
    p.activeChapterId = c.id;
    saveState(); renderWrite(); switchTab('write');
  }

  function worldMarkdown() {
    const p = project(), w = p.worldIndex || emptyWorldIndex();
    const L = ['# ' + (p.title || '未命名作品') + ' · 世界观设定集', '',
      '> 由番茄 AI 小说工坊自动抽取，已索引 ' + asArray(w.chapters).length + '/' + p.chapters.length +
      ' 章。抽取结果可能有遗漏或误判，请人工核对。', ''];
    const sec = (title, items, fn) => {
      L.push('## ' + title, '');
      if (!items.length) L.push('（暂无）', '');
      else items.forEach(x => { L.push('- ' + fn(x)); });
      L.push('');
    };
    sec('人物卡', asArray(w.characters), c =>
      c.name + (c.role ? '（' + c.role + '）' : '') +
      (asArray(c.alias).length ? '，别名：' + c.alias.join('、') : '') +
      (asArray(c.traits).length ? '，特征：' + c.traits.join('、') : '') +
      '，首见 ' + worldChapLabel(c.firstChapter, c));
    sec('事件时间线', asArray(w.events).slice().sort((a, b) => (a.chapter || 0) - (b.chapter || 0)), e =>
      worldChapLabel(e.chapter, e) + '：' + e.event + (e.time ? '（时间：' + e.time + '）' : '') + (e.location ? '（地点：' + e.location + '）' : ''));
    sec('人物关系', asArray(w.relations), r =>
      r.a + ' — ' + r.type + ' → ' + r.b + (r.note ? '：' + r.note : '') + '（' + worldChapLabel(r.fromChapter, r) + '起）');
    sec('世界规则 / 金手指', asArray(w.rules), r =>
      r.name + (r.content ? '：' + r.content : '') + (r.cost ? '；代价/限制：' + r.cost : '') + '（' + worldChapLabel(r.firstChapter, r) + '）');
    sec('组织势力', asArray(w.factions), f => f.name + (f.desc ? '：' + f.desc : '') + '（' + worldChapLabel(f.firstChapter, f) + '）');
    return L.join('\n');
  }

  function worldHtml() {
    const md = worldMarkdown();
    const body = md.split('\n').map(line => {
      if (line.startsWith('# ')) return '<h1>' + esc(line.slice(2)) + '</h1>';
      if (line.startsWith('## ')) return '<h2>' + esc(line.slice(3)) + '</h2>';
      if (line.startsWith('> ')) return '<blockquote>' + esc(line.slice(2)) + '</blockquote>';
      if (line.startsWith('- ')) return '<li>' + esc(line.slice(2)) + '</li>';
      if (!line.trim()) return '';
      return '<p>' + esc(line) + '</p>';
    }).join('\n');
    return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">' +
      '<title>世界观设定集</title><style>' +
      'body{max-width:860px;margin:40px auto;padding:0 20px;font:15px/1.9 -apple-system,"Microsoft YaHei",sans-serif;color:#2b2723}' +
      'h1{font-size:26px;border-bottom:2px solid #b4553d;padding-bottom:10px}' +
      'h2{font-size:19px;margin-top:30px;color:#8a4b36}' +
      'blockquote{background:#faf6ef;border-left:4px solid #d9b98f;padding:10px 14px;color:#6b6157}' +
      'li{margin:5px 0}</style></head><body>' + body + '</body></html>';
  }

  async function batchGenerate() {
    if (!assertReady()) return;
    const p = project();
    const start = p.chapters.findIndex(c => c.id === p.activeChapterId);
    if (start < 0) { toast('请先生成分章规划', true); return; }
    const n = Math.max(1, Math.min(5, Number($('f-batchCount').value) || 1));
    setBusy(true);
    for (let i = start; i < Math.min(p.chapters.length, start + n); i++) {
      p.activeChapterId = p.chapters[i].id;
      renderWrite();
      const ok = await genChapter(i, false);
      if (!ok) break;
      setBusy(true);
    }
    setBusy(false); hideLoading();
    toast('批量生成结束，请逐章人工改写');
  }

  function setBusy(v) {
    busy = v;
    document.querySelectorAll('.btn, .tab').forEach(b => { b.disabled = v; });
  }

  /* ---------- 渲染 ---------- */
  function currentChapter(p) {
    return p.chapters.find(c => c.id === p.activeChapterId) || p.chapters[0] || null;
  }

  function projectStats(p) {
    return { words: p.chapters.reduce((n, c) => n + countWords(c.content), 0), chapters: p.chapters.length };
  }

  function fmtDate(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleString('zh-CN', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return String(ts); }
  }

  function renderProjects() {
    const box = $('projectList');
    box.innerHTML = state.projects.map(p => {
      const st = projectStats(p);
      return '<div class="project-item' + (p.id === state.activeId ? ' active' : '') + '" data-id="' + p.id + '">' +
        (manageMode ? '<input type="checkbox" class="proj-check" data-id="' + p.id + '">' : '') +
        '<div class="proj-info">' +
          '<div class="pname">' + esc(p.title || '未命名作品') + '</div>' +
          '<div class="pmeta">' + esc(p.channel) + ' · ' + esc(p.genre) + ' · ' + st.words.toLocaleString() + ' 字 / ' + st.chapters + ' 章</div>' +
        '</div>' +
        (manageMode ? '' : '<button class="proj-del" data-id="' + p.id + '" title="删除作品" aria-label="删除作品">×</button>') +
      '</div>';
    }).join('');

    box.querySelectorAll('.project-item').forEach(el => {
      el.addEventListener('click', e => {
        if (busy) return;
        if (e.target.closest('.proj-del, .proj-check')) return;
        if (manageMode) {
          const chk = el.querySelector('.proj-check');
          if (chk) { chk.checked = !chk.checked; syncSelectAll(); }
          return;
        }
        state.activeId = el.dataset.id;
        saveState(); renderAll();
      });
    });
    box.querySelectorAll('.proj-del').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); openDeleteConfirm([btn.dataset.id]); });
    });
    box.querySelectorAll('.proj-check').forEach(chk => chk.addEventListener('change', syncSelectAll));

    const total = state.projects.reduce((n, p) => n + projectStats(p).words, 0);
    $('sideStats').innerHTML = '共 ' + state.projects.length + ' 部作品 · ' + total.toLocaleString() + ' 字';
    $('manageBar').classList.toggle('hidden', !manageMode);
    $('btnManage').textContent = manageMode ? '完成' : '管理';
    if (manageMode) syncSelectAll();
  }

  function syncSelectAll() {
    const all = $('chkAllProjects');
    if (!all) return;
    const checks = [...document.querySelectorAll('.proj-check')];
    all.checked = checks.length > 0 && checks.every(el => el.checked);
  }

  function openDeleteConfirm(ids) {
    if (busy) { toast('请等待当前生成完成', true); return; }
    pendingDeleteIds = (ids || []).filter(id => state.projects.some(p => p.id === id));
    if (!pendingDeleteIds.length) return;
    $('deleteList').innerHTML = pendingDeleteIds.map(id => {
      const p = state.projects.find(x => x.id === id);
      const st = projectStats(p);
      return '<div class="delete-item">' +
        '<div class="di-title">' + esc(p.title || '未命名作品') + (p.id === state.activeId ? '<span class="di-cur">当前作品</span>' : '') + '</div>' +
        '<div class="di-meta">' + esc(p.channel) + ' · ' + esc(p.genre) + ' · ' + st.chapters + ' 章 / ' + st.words.toLocaleString() + ' 字</div>' +
        '<div class="di-time">创建于 ' + fmtDate(p.createdAt) + ' · 最后修改 ' + fmtDate(p.updatedAt) + '</div>' +
      '</div>';
    }).join('');
    $('modalDelete').classList.remove('hidden');
  }

  function closeDeleteConfirm() {
    $('modalDelete').classList.add('hidden');
    pendingDeleteIds = [];
  }

  function confirmDelete() {
    if (!pendingDeleteIds.length) return;
    const ids = new Set(pendingDeleteIds);
    const n = pendingDeleteIds.length;
    state.projects = state.projects.filter(p => !ids.has(p.id));
    let autoCreated = false;
    if (!state.projects.length) {
      const p = newProject();
      state.projects.push(p); state.activeId = p.id; autoCreated = true;
    } else if (ids.has(state.activeId)) {
      state.activeId = state.projects[0].id;
    }
    manageMode = false;
    closeDeleteConfirm();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast('删除后保存失败：' + e.message, true); }
    renderAll();
    toast('已删除 ' + n + ' 部作品' + (autoCreated ? '，已新建一部空白作品' : ''));
  }

  const SETUP_FIELDS = {
    'f-title': 'title', 'f-hook': 'hook', 'f-gold': 'gold', 'f-hero': 'hero',
    'f-villain': 'villain', 'f-taboos': 'taboos', 'f-outline': 'outline',
    'f-channel': 'channel', 'f-genre': 'genre', 'f-style': 'style', 'f-pov': 'pov',
    'f-target': 'targetWords', 'f-chapters': 'planChapters'
  };

  function renderSetup() {
    const p = project();
    Object.keys(SETUP_FIELDS).forEach(id => {
      const el = $(id);
      if (el) el.value = p[SETUP_FIELDS[id]] == null ? '' : p[SETUP_FIELDS[id]];
    });
    fillGenres(p.channel, p.genre);
    renderShortHint();
    $('synopsisCard').hidden = !p.synopsis;
    $('synopsisText').textContent = p.synopsis || '';
    $('titleCard').hidden = !p.titleOptions;
    $('titleText').textContent = p.titleOptions || '';
  }

  function fillGenres(channel, selected) {
    const sel = $('f-genre');
    const list = GENRES[channel] || GENRES['男频长篇'];
    sel.innerHTML = list.map(g => '<option value="' + esc(g) + '">' + esc(g) + '</option>').join('');
    if (list.indexOf(selected) >= 0) sel.value = selected;
  }

  function renderOutline() {
    const p = project();
    $('f-outline').value = p.outline || '';
    $('chapterCount').textContent = '（' + p.chapters.length + ' 章）';
    $('chapterPlan').innerHTML = p.chapters.map((c, i) =>
      '<div class="chapter-row" data-id="' + c.id + '">' +
      '<div class="num">第 ' + (i + 1) + ' 章</div>' +
      '<input type="text" class="c-title" value="' + esc(c.title) + '" placeholder="章节标题">' +
      '<input type="number" class="c-words" value="' + (c.words || 2500) + '" min="1000">' +
      '<textarea class="c-conflict" rows="2" placeholder="核心冲突">' + esc(c.conflict) + '</textarea>' +
      '<textarea class="c-hook" rows="2" placeholder="章末钩子">' + esc(c.hook) + '</textarea>' +
      '<button class="del" title="删除本章">×</button>' +
      '</div>'
    ).join('') || '<div class="notice info">还没有分章。先写故事大纲，再点击「生成分章规划」。</div>';

    $('chapterPlan').querySelectorAll('.chapter-row').forEach(row => {
      const c = p.chapters.find(x => x.id === row.dataset.id);
      const bind = (cls, key) => {
        row.querySelector('.' + cls).addEventListener('input', e => {
          c[key] = cls === 'c-words' ? Number(e.target.value) : e.target.value;
          p.updatedAt = Date.now(); saveState(); renderWrite();
        });
      };
      bind('c-title', 'title'); bind('c-words', 'words'); bind('c-conflict', 'conflict'); bind('c-hook', 'hook');
      row.querySelector('.del').addEventListener('click', () => {
        if (busy) return;
        p.chapters = p.chapters.filter(x => x.id !== c.id);
        if (p.activeChapterId === c.id) p.activeChapterId = p.chapters[0] ? p.chapters[0].id : null;
        saveState(); renderOutline(); renderWrite(); renderExport(); renderProjects();
      });
    });
  }

  function renderWrite() {
    const p = project();
    const sel = $('writeChapterSelect');
    sel.innerHTML = p.chapters.map((c, i) =>
      '<option value="' + c.id + '">' + esc(c.title || ('第' + (i + 1) + '章')) + (c.content ? ' ✓' : '') + '</option>'
    ).join('') || '<option value="">（暂无章节）</option>';
    const c = currentChapter(p);
    if (!c) {
      $('writeMeta').textContent = '请先到「大纲分章」生成章节。';
      $('f-chapterTitle').value = ''; $('f-chapterOutline').value = ''; $('f-content').value = '';
      $('wordCount').textContent = ''; $('checkBar').innerHTML = '';
      sel.value = '';
      return;
    }
    sel.value = c.id;
    $('f-chapterTitle').value = c.title;
    $('f-chapterOutline').value = [c.conflict && ('冲突：' + c.conflict), c.payoff && ('爽点：' + c.payoff), c.hook && ('钩子：' + c.hook)].filter(Boolean).join('\n');
    $('f-content').value = c.content || '';
    $('f-chapterWords').value = c.words || 2500;
    $('writeMeta').textContent = '共 ' + p.chapters.length + ' 章 · 当前第 ' + (p.chapters.indexOf(c) + 1) + ' 章 · ' + esc(p.genre);
    $('wordCount').textContent = '（' + countWords(c.content) + ' 字）';
    renderCheckBar();
  }

  function renderCheckBar() {
    const p = project(); const c = currentChapter(p);
    if (!c) { $('checkBar').innerHTML = ''; return; }
    const n = countWords(c.content);
    const dup = duplicateSentences(c.content);
    const dense = aiDensity(c.content);
    $('checkBar').innerHTML =
      '<span class="tag ' + (n >= 1000 ? 'ok' : 'bad') + '">单章字数 ' + n + '（下限 1000）</span>' +
      '<span class="tag ' + (dup === 0 ? 'ok' : 'bad') + '">重复句 ' + dup + ' 处</span>' +
      '<span class="tag ' + (dense < 4 ? 'ok' : 'bad') + '">AI 高频词 ' + dense + ' 处/千字</span>' +
      '<span class="tag">' + esc(c.hook ? '已设章末钩子' : '未设章末钩子') + '</span>';
  }

  function duplicateSentences(text) {
    const parts = String(text || '').split(/[。！？!?\n]+/).map(s => s.trim()).filter(s => s.length >= 10);
    const seen = {}; let n = 0;
    parts.forEach(s => { seen[s] = (seen[s] || 0) + 1; });
    Object.values(seen).forEach(v => { if (v > 1) n += v - 1; });
    return n;
  }

  function aiDensity(text) {
    const n = countWords(text);
    if (!n) return 0;
    let hits = 0;
    AI_WORDS.forEach(w => { hits += (String(text).split(w).length - 1); });
    return Math.round(hits / n * 1000);
  }

  function infoCard(p) {
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    const path = isShort(p)
      ? '作家专区 → 作品管理 → 短故事 → 新建短故事；或邮件内投 fanqiexiaoshuoduangushi@bytedance.com（3—5 工作日回复）'
      : '作家专区 → 作品管理 → 创建新书（电脑端）/ 番茄作家助手 App → 作品 → 新书';
    const tierLine = isShort(p)
      ? '字数档位：' + shortTierLabel(total) + '（超短 8千—2.49万字 / 中短 2.5万—8万字，按首次投稿字数判定）\n'
      : '';
    return [
      '书名：' + (p.title || '（待定）'),
      '频道 / 分类：' + p.channel + ' / ' + p.genre,
      '一句话卖点：' + (p.hook || '（待定）'),
      '简介：' + (p.synopsis || '（待生成）').replace(/\n+/g, ' / '),
      '当前字数：' + total.toLocaleString() + ' 字（章节 ' + p.chapters.length + '）',
      tierLine + '投稿路径：' + path,
      isShort(p) ? '短故事硬要求：单篇完结、第一句进事件、结尾完整；不要楔子和长铺垫。' : '',
      '合规提醒：AI 初稿必须经你亲自改写；核心创意、人物与文字需原创，禁止批量量产低质内容。'
    ].filter(Boolean).join('\n');
  }

  function renderExportMode() {
    const p = project();
    const el = $('exportMode');
    if (!el) return;
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    if (isShort(p)) {
      el.innerHTML = '<strong>当前作品：短故事</strong> · ' + esc(p.genre) + ' · ' + shortTierLabel(total) +
        '（当前 ' + total.toLocaleString() + ' 字）→ 走「新建短故事 / 编辑邮箱内投」流程；包内是短故事清单与文案。';
    } else {
      el.innerHTML = '<strong>当前作品：长篇小说</strong> · ' + esc(p.channel) + ' / ' + esc(p.genre) +
        '（当前 ' + total.toLocaleString() + ' 字）→ 走「创建新书 / 逐章发布 / 完本签约」流程；包内是长篇清单与文案。';
    }
    const badge = $('packKindBadge');
    if (badge) badge.textContent = isShort(p) ? '短故事投稿包' : '长篇投稿包';
    const desc = $('packDesc');
    if (desc) desc.textContent = isShort(p)
      ? '短故事专用：清单写「新建短故事 + 编辑邮箱内投」，自查按 8千—8万字与单篇完结；正文单篇成稿时直接复制 04_全书正文.txt。'
      : '长篇专用：清单写「创建新书 + 逐章发布 + 完本签约」，含单章 ≥1000 字、标题格式与 15万/30万字门槛自查；不含短故事邮件内投步骤。';
  }

  function renderSubmissionRoutes() {
    const box = $('submissionRoutes');
    if (!box) return;
    const p = project();
    const rows = isShort(p) ? [
      ['电脑端', 'fanqienovel.com → 作家专区 → 作品管理 → 短故事 → 新建短故事'],
      ['手机端', '番茄作家助手 App → 作品 → 短故事 → 新建'],
      ['字数档位', '超短 8千–2.49万字 / 中短 2.5万–8万字（按首次投稿字数判定）'],
      ['成稿形式', '单篇完结；≤1万字单篇成稿，>1万字可分章'],
      ['编辑内投', 'fanqiexiaoshuoduangushi@bytedance.com（3–5 工作日回复）'],
      ['激励', '新媒体分成 10:0；超短 80–500+ / 中短 100–700+ 元每千字（当期公告为准）']
    ] : [
      ['电脑端', 'fanqienovel.com → 作家专区 → 作品管理 → 创建新书'],
      ['手机端', '番茄作家助手 App → 作品 → 新书 → 新建'],
      ['字数门槛', '完本签约 15 万或 30 万字（按主分类）；连载签约 2 万字起'],
      ['成稿形式', '逐章发布，单章正文 ≥ 1000 字，标题用「第X章 标题」'],
      ['新人限制', 'Lv.0/Lv.1 新建作品只能走完本 / 半连载签约'],
      ['变现', '签约后按广告听读分成；打赏扣渠道费后作者 70%；未签约无稿费']
    ];
    box.innerHTML = rows.map(r => '<div class="kv"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
  }

  function renderPackPreview() {
    const el = $('packPreview');
    if (!el) return;
    const p = project();
    if (!p.chapters.length) {
      el.textContent = '还没有章节。生成分章规划后，这里会显示投稿包 00_投稿清单.txt 的完整内容。';
      return;
    }
    el.textContent = submissionManifestText(p);
  }

  function renderDetect() {
    const el = $('detectStats');
    if (!el) return;
    const p = project();
    if (!p.chapters.length) { el.textContent = '还没有章节，生成正文后即可导出检测版。'; return; }
    const d = buildDetectFiles(p);
    const warn = d.total < DETECT_MIN ? '（低于 ' + DETECT_MIN + ' 字，检测效果受限）' : '';
    el.innerHTML = '<strong>' + d.total.toLocaleString() + ' 字</strong> · ' + p.chapters.length +
      ' 章 · 切成 <strong>' + d.chunks.length + ' 段</strong>（每段 ≤ ' + DETECT_MAX + ' 字）' + warn;
    const list = $('detectPreview');
    if (list) list.textContent = d.chunks.map((c, i) =>
      '第' + pad3(i + 1) + '段 · ' + c.len.toLocaleString() + ' 字 · ' + c.chapters.join('、')
    ).join('\n');
  }

  function renderExport() {
    const p = project();
    renderExportMode();
    renderSubmissionRoutes();
    renderPackPreview();
    renderDetect();
    renderDesk();
    $('infoPreview').textContent = infoCard(p);
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    const badChapters = p.chapters.filter(c => countWords(c.content) > 0 && countWords(c.content) < 1000).length;
    const emptyChapters = p.chapters.filter(c => !c.content.trim()).length;
    const checks = [
      { ok: !!p.title, text: '书名已填写' },
      { ok: (p.synopsis || '').length >= 50, text: '简介已准备（50 字以上）' },
      { ok: p.chapters.length > 0, text: '已完成分章规划（' + p.chapters.length + ' 章）' },
      { ok: emptyChapters === 0, text: '所有章节都有正文' + (emptyChapters ? '（还差 ' + emptyChapters + ' 章）' : '') },
      { ok: badChapters === 0, text: '每章正文 ≥ 1000 字' + (badChapters ? '（' + badChapters + ' 章不足）' : '') },
      { ok: p.chapters.every(c => /^第\d+章/.test(c.title)), text: '章节标题符合「第X章 标题」格式' },
      { ok: duplicateSentences(p.chapters.map(c => c.content).join('\n')) === 0, text: '无明显重复段落或机械扩写' },
      { ok: aiDensity(p.chapters.map(c => c.content).join('\n')) < 4, text: 'AI 高频词密度正常（< 4 处/千字）' },
      { status: isShort(p) ? (total >= SHORT_WORD_MIN && total <= SHORT_WORD_MAX ? 'ok' : 'todo') : (total >= 150000 ? 'ok' : 'todo'),
        text: isShort(p)
          ? '短故事字数 8千—8万字：' + shortTierLabel(total) + '（当前 ' + total.toLocaleString() + (total > SHORT_WORD_MAX ? '，超出上限' : '') + '）'
          : '完本签约字数 ≥ 15 万（当前 ' + total.toLocaleString() + '）' }
    ];
    $('selfCheck').innerHTML = checks.map(c => {
      const cls = c.status === 'todo' ? '' : (c.ok ? 'ok' : 'bad');
      return '<div class="check-item ' + cls + '"><span class="dot"></span><span>' + esc(c.text) + '</span></div>';
    }).join('');
  }

  function renderRules() {
    $('rulesContent').innerHTML = [
      '<div class="rule-block"><h3>一、先说清楚：不能自动投稿，也不该纯 AI 量产</h3>',
      '<p>番茄小说<strong>没有公开投稿 API</strong>，本工具只负责生成与导出稿件，发布必须在作家后台或作家助手手动完成。</p>',
      '<p>平台明令禁止「AI 粗制滥造」：滥用 AI 批量生成、拼凑、严重缺乏原创性的内容，会被拒签、减少分发、下架整改，情节严重可<strong>永久封禁账号</strong>。2026 年 10 月单月拒签低质书 11 万本、处置 1.5 万本。</p>',
      '<p>正确用法：把 AI 当灵感与初稿助手 → 你重写核心情节、人物与文字 → 人工通读修改后再投稿。</p></div>',

      '<div class="rule-block"><h3>二、投稿与签约门槛（2026 年末）</h3>',
      '<table class="mini"><tr><th>模式</th><th>谁可新建</th><th>字数门槛</th><th>审核</th></tr>' +
      '<tr><td>连载签约</td><td>Lv.2 及以上</td><td>2 万字起，2/5/8 万字各 1 次机会</td><td>单章审核</td></tr>' +
      '<tr><td>完本签约</td><td>所有等级</td><td>完本且 15 万或 30 万字（按主分类）</td><td>整书一次性审核</td></tr>' +
      '<tr><td>半连载签约</td><td>所有等级</td><td>30 万字</td><td>安全审核 + 质量评估</td></tr></table>',
      '<p>2026-10-12 起，Lv.0 / Lv.1 作者新建作品<strong>只能选完本或半连载</strong>。每部作品 3 次签约机会，质量评估不通过仅 2 次修改重提机会。未签约作品无推荐、无打赏、无稿费。</p>',
      '<p>作者信息一般 24 小时内审核；签约前须在作家助手 App 完成实名认证。单章正文至少 1000 字才能发布。</p></div>',

      '<div class="rule-block"><h3>三、怎么赚钱（现实预期）</h3>',
      '<ul>',
      '<li><strong>广告听读分成</strong>是主要收入：读者免费阅读/听书时看广告，平台按合同比例分成（常见约五五，以合同为准）。没有统一「每千字多少钱」。</li>',
      '<li><strong>打赏</strong>：扣除运营商渠道费后作者拿 70%。</li>',
      '<li><strong>全勤奖</strong>（2026-10 新规）：仅连载签约；当月听读分成 ≥ 500 元 + 月更 15 万/20 万字；第 3 个月起优质全勤要求每日更新、月更 20 万字、分成 ≥ 1500 元，奖金上限 8000 元。</li>',
      '<li><strong>短故事</strong>是新人友好通道：<b>超短 8千—2.49万字</b>、<b>中短 2.5万—8万字</b>（按首次投稿字数判定），单篇完结。官方帮助页另写「短篇小说要求 3 万字以内」，短故事激励活动则按超短/中短划分到 8 万字，投稿时以页面实际提示为准。</li>',
      '<li><strong>短故事激励（当期公告为准）</strong>：「千字万金」新媒体渠道分成 10:0；超短保底 80—500+ 元/千字、中短 100—700+ 元/千字；≥2万字可参与「IP金品共创计划」等中短 IP 活动；优质作品经编辑评估可签保底。收益与保底都不是保证。</li>',
      '<li>稿费每月第二个周四 24 点前发放，满 100 元可提现；2026 年 5 月起提现需人脸识别。</li>',
      '<li>现实预期：多数新人月入几百到一两千元，头部月入过万但占比很低。<strong>不要把本工具当作稳定收入保证。</strong></li>',
      '</ul></div>',

      '<div class="rule-block"><h3>四、质量红线：签约评估会看什么</h3>',
      '<p>不予签约的四类低质：<strong>AI 粗制滥造、格式混乱、结构失常、空洞水文</strong>。具体包括重复堆砌、机械扩写、提纲式写文、句式呆板、词藻堆砌、剧情逻辑混乱、烂尾。</p>',
      '<p>优质内容五维：精彩的故事内容、独特的创新创意、深刻的作品立意、流畅的文字表达、良好的发展潜力。开篇要快速进主线，人物动机明确，三观正向。</p>',
      '<p>发文额度（2026-10-20 起）：Lv.0–Lv.1 每天最多更新 2 部长篇、单部每天少于 2 万字；Lv.2–Lv.3 每天 3 部、单部少于 3 万字。签约作品连续断更超 15 天会失去全部福利。</p></div>',

      '<div class="rule-block"><h3>五、题材风向（2026 年 12 月公开榜单与编辑课堂）</h3>',
      '<h4>男频相对安全方向</h4>',
      '<div><span class="pill hot">都市高武</span><span class="pill hot">都市脑洞</span><span class="pill hot">悬疑脑洞</span><span class="pill hot">历史脑洞</span><span class="pill hot">抗战谍战</span><span class="pill">都市种田</span><span class="pill">都市日常</span><span class="pill">科幻末世</span><span class="pill">动漫衍生</span></div>',
      '<p>升温标签：金手指、穿越、高武、修仙、系统、多女主、开局。职业流（法医、律师、文物修复师、入殓师等）用专业细节做「降维打击」是新增风口。</p>',
      '<h4>女频相对安全方向</h4>',
      '<div><span class="pill hot">无 CP 大女主</span><span class="pill hot">职场婚恋</span><span class="pill hot">古言脑洞</span><span class="pill hot">古风世情</span><span class="pill hot">女频悬疑</span><span class="pill">豪门总裁</span><span class="pill">现言脑洞</span><span class="pill">年代/种田</span><span class="pill">玄幻言情</span></div>',
      '<p>趋势：情绪优先、女性成长、身份反差、马甲+萌宝+先婚后爱。避免流水线真假千金、无脑甜宠。</p>',
      '<h4>新人不建议碰</h4>',
      '<div><span class="pill cold">传统玄幻</span><span class="pill cold">传统灵异</span><span class="pill cold">西方奇幻</span><span class="pill cold">历史古代</span><span class="pill cold">战神赘婿</span><span class="pill cold">纯装逼打脸</span></div>',
      '<h4>短故事重点品类（工坊可选 16 类）</h4>',
      '<div>' + GENRES['短故事'].map(x => '<span class="pill">' + x + '</span>').join('') + '</div>',
      '<p>短故事公式：第一句进事件；高冲突场景切入；章末悬念；及时道德反击；结尾完整。新人建议先用短故事验证题材，再开长篇。</p></div>',

      '<div class="rule-block"><h3>六、官方来源</h3>',
      '<ul>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7695623157880733758" target="_blank">签约模式调整通知（2026-10-12）</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7682324588209913881" target="_blank">完本签约模式上线通知（2026-09-07）</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7682623843273277464" target="_blank">作品签约标准说明</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7639950766869839897" target="_blank">长篇网文发文规则（第二版）</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7681617764179509273" target="_blank">2026 年福利焕新</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7709405659476803608" target="_blank">低质治理公告（10 月）</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7712372609194672190" target="_blank">短故事「千字万金」激励计划</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/help/article?rank1=10006&amp;rank2=10140&amp;rank3=10146" target="_blank">官方帮助：能创建什么样的作品 / 短篇小说要求</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7702014461929865278" target="_blank">短故事「IP金品共创计划」（漫剧改编，≥2万字）</a></li>',
      '<li><a href="https://fanqienovel.com/writer/zone/article/7616327014571573272" target="_blank">编辑说：榜单新风向</a></li>',
      '</ul>',
      '<p style="color:#8c857a;font-size:12px">规则与激励均为当期有效，投稿前请以作家后台最新公告和签约合同为准。本页为信息整理，不构成创作或收益承诺。</p></div>'
    ].join('');
  }

  /* ---------- 全文修订（对话式） ---------- */
  function reviseStamp() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function addReviseMsg(role, text) {
    const p = project();
    if (!Array.isArray(p.reviseChat)) p.reviseChat = [];
    p.reviseChat.push({ role, text, time: reviseStamp() });
    if (p.reviseChat.length > 60) p.reviseChat = p.reviseChat.slice(-60);
  }

  function renderRevise() {
    const p = project();
    const box = $('reviseChat');
    const msgs = p.reviseChat || [];
    box.innerHTML = msgs.length
      ? msgs.map(m =>
          '<div class="msg ' + (m.role === 'user' ? 'user' : 'ai') + '">' +
          '<div class="avatar">' + (m.role === 'user' ? '我' : '改') + '</div>' +
          '<div class="bubble">' + esc(m.text) + '<span class="mtime">' + esc(m.time) + '</span></div>' +
          '</div>'
        ).join('')
      : '<div class="revise-empty">说出你想改的地方，例如「把少爷统一改成公子，反派对话更阴险」。</div>';
    box.scrollTop = box.scrollHeight;

    const scope = $('f-reviseScope').value;
    const all = p.chapters.length;
    const written = p.chapters.filter(c => c.content && c.content.trim()).length;
    const count = scope === 'all' ? all : scope === 'written' ? written : (currentChapter(p) ? 1 : 0);
    $('reviseScopeHint').textContent = '本次将修订 ' + count + ' 章（共 ' + all + ' 章，' + written + ' 章已有正文）';

    const preview = $('revisePreview');
    const b = p.reviseBackup;
    preview.innerHTML = b
      ? '<div class="rv-item"><b>' + esc(b.instruction.slice(0, 46)) + (b.instruction.length > 46 ? '…' : '') + '</b><br>' +
        esc(b.time) + ' · ' + b.items.length + ' 章 · 可撤销</div>' +
        b.items.slice(0, 8).map(it => esc(it.title) + '：' + it.before + ' → ' + it.after + ' 字').join('<br>')
      : '还没有修订记录。';
    $('btnReviseUndo').disabled = !b;
  }

  async function applyRevision() {
    if (!assertReady()) return;
    const p = project();
    const instruction = $('f-reviseInstruction').value.trim();
    if (!instruction) { toast('请先说出要修改的地方', true); $('f-reviseInstruction').focus(); return; }
    const scope = $('f-reviseScope').value;
    let targets;
    if (scope === 'all') targets = p.chapters.slice();
    else if (scope === 'written') targets = p.chapters.filter(c => c.content && c.content.trim());
    else { const c = currentChapter(p); targets = c ? [c] : []; }
    if (!targets.length) { toast('所选范围内没有可修订的章节', true); return; }
    if (targets.length > 60 && !confirm('本次将修订 ' + targets.length + ' 章，会消耗较多额度。确定继续吗？')) return;

    const backup = {
      at: Date.now(),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      instruction: instruction,
      scope: scope,
      items: targets.map(c => ({ id: c.id, title: c.title, before: countWords(c.content), content: c.content }))
    };
    snapshotVersion(p, '全文修订前自动留档（' + instruction.slice(0, 20) + '）', true);

    addReviseMsg('user', instruction + '\n（范围：' + (scope === 'all' ? '全书' : scope === 'written' ? '已写正文章节' : '当前章节') + '，' + targets.length + ' 章）');
    renderRevise(); saveState();

    setBusy(true);
    let ok = 0, fail = 0;
    try {
      for (let i = 0; i < targets.length; i++) {
        const c = targets[i];
        showLoading('正在修订第 ' + (i + 1) + '/' + targets.length + ' 章：' + c.title, true);
        const system = baseSystem(p) + channelGuide(p) +
          '\n你现在的任务：严格按用户的修订要求改写这一章正文。' +
          '\n改写后必须仍是完整章节正文，剧情走向、人物关系、章节功能不得擅自改变。' +
          '\n只输出改写后的正文，不要标题、序号、说明或批注。';
        const user = [
          '【用户的全文修订要求（必须逐条落实）】',
          instruction,
          '',
          '【本章信息】',
          '章节：' + c.title,
          '冲突：' + (c.conflict || '无'),
          '爽点：' + (c.payoff || '无'),
          '钩子：' + (c.hook || '无'),
          '',
          '【本章原正文】',
          c.content || ''
        ].join('\n');
        try {
          const out = await callLLM(system, user, { maxTokens: 8000 });
          const text = String(out || '').trim();
          if (text) {
            c.content = text;
            ok++;
          } else fail++;
        } catch (e) { fail++; }
        backup.items[i].after = countWords(c.content);
      }
      p.reviseBackup = backup;
      addReviseMsg('ai', '修订完成：成功 ' + ok + ' 章' + (fail ? '，失败 ' + fail + ' 章（原文已保留）' : '') + '。\n可点「撤销上次修订」恢复原文，或继续说出新的修改要求。');
      saveState();
      renderWrite(); renderExport(); renderProjects(); renderRevise();
      toast('已修订 ' + ok + ' 章');
    } catch (e) {
      addReviseMsg('ai', '修订中断：' + e.message);
      toast('修订失败：' + e.message, true);
    } finally { setBusy(false); hideLoading(); }
  }

  function undoRevision() {
    const p = project();
    const b = p.reviseBackup;
    if (!b) { toast('没有可撤销的修订', true); return; }
    b.items.forEach(it => {
      const c = p.chapters.find(x => x.id === it.id);
      if (c) c.content = it.content;
    });
    p.reviseBackup = null;
    addReviseMsg('ai', '已撤销上次修订，' + b.items.length + ' 章正文已恢复为修改前的内容。');
    saveState();
    renderWrite(); renderExport(); renderProjects(); renderRevise();
    toast('已撤销，原文已恢复');
  }

  /* ---------- 人工感改写（朱雀标红段落 / 整章） ---------- */
  function humanizeSource() {
    const p = project();
    const c = currentChapter(p);
    const pasted = $('f-humanizeInput').value.trim();
    if (!c) return null;
    return { p: p, c: c, source: pasted || String(c.content || '').trim(), pasted: !!pasted };
  }

  function humanizeSystem(p, c) {
    return baseSystem(p) + channelGuide(p) +
      '\n你现在只做一件事：把这段中文小说正文改写得更像人写的，供 AI 检测复查。' +
      '\n硬要求：' +
      '\n1. 剧情、人物、结局、专有名词、数字、关键设定与台词信息一律不得改动；只换写法。' +
      '\n2. 拆掉整齐的模板句式：不要连续使用“跟……似的”“像……一样”，不要“一，……二，……”式的机械罗列，不要每段都用总结句收尾。' +
      '\n3. 句子长短要参差：穿插短句、口语停顿、人物的小动作和可触摸的细节；对话可以更不规整，有插话和欲言又止。' +
      '\n4. 少用或不用：仿佛、似乎、这一刻、他知道、不由得、空气仿佛凝固、眼神复杂、意味深长。' +
      '\n5. 保留原有场景顺序和段落节奏；总字数与原文相差不超过 15%。' +
      '\n6. 只输出改写后的正文，不要标题、序号、说明或批注；段落之间空一行。';
  }

  function replaceHumanized(content, oldText, newText) {
    if (!oldText) return null;
    if (content.indexOf(oldText) >= 0) return content.replace(oldText, newText);
    try {
      const pattern = Array.from(oldText)
        .map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('\\s*');
      const re = new RegExp(pattern);
      if (re.test(content)) return content.replace(re, newText);
    } catch (e) { /* 忽略非法正则，返回未匹配 */ }
    return null;
  }

  function renderHumanize() {
    const p = project();
    const c = currentChapter(p);
    $('humanizeChapterHint').textContent = c
      ? '当前章节：' + c.title + '（' + countWords(c.content).toLocaleString() + ' 字）'
      : '请先选中一个有正文的章节';
    const b = p.humanizeBackup;
    $('humanizeBackupHint').textContent = b ? ('可撤销：' + b.title + ' · ' + b.time) : '暂无改写记录';
    $('btnHumanizeUndo').disabled = !b;
  }

  async function runHumanize() {
    if (!assertReady()) return;
    const src = humanizeSource();
    if (!src) { toast('请先选中一个有正文的章节', true); return; }
    if (!src.source) { toast('当前章节没有正文可改写', true); return; }
    setBusy(true);
    showLoading('正在做人工感改写，保留原剧情与设定……', true);
    try {
      const user = [
        '【改写对象】' + (src.pasted ? '粘贴的检测标红片段（如能匹配当前章节，将只替换该片段）' : '当前章节全文'),
        '章节：' + src.c.title,
        '冲突：' + (src.c.conflict || '无'),
        '爽点：' + (src.c.payoff || '无'),
        '',
        '【原文】',
        src.source
      ].join('\n');
      const out = await callLLM(humanizeSystem(src.p, src.c), user, { maxTokens: 8000 });
      const text = String(out || '').trim();
      if (!text) { toast('模型没有返回改写结果', true); return; }
      state.humanizeDraft = {
        chapterId: src.c.id,
        source: src.source,
        rewritten: text,
        pasted: src.pasted,
        at: Date.now()
      };
      $('humanizeResult').textContent = text;
      $('humanizeStatus').textContent = '已生成改写版：' + countWords(src.source).toLocaleString() + ' 字 → ' + countWords(text).toLocaleString() + ' 字。请通读后再决定是否替换。';
      $('btnHumanizeApply').disabled = false;
      $('btnHumanizeCopy').disabled = false;
      $('btnHumanizeExport').disabled = false;
      toast('人工感改写完成，请先看对照再替换');
    } catch (e) {
      $('humanizeStatus').textContent = '改写失败：' + e.message;
      toast('改写失败：' + e.message, true);
    } finally { setBusy(false); hideLoading(); }
  }

  function applyHumanize() {
    const d = state.humanizeDraft;
    if (!d) { toast('请先生成改写版', true); return; }
    const p = project();
    const c = p.chapters.find(x => x.id === d.chapterId);
    if (!c) { toast('章节已不存在', true); return; }
    const before = String(c.content || '');
    const after = d.pasted ? replaceHumanized(before, d.source, d.rewritten) : (before.trim() ? d.rewritten : null);
    if (!after) { toast('当前章节里找不到这段原文，请确认粘贴内容与章节正文一致', true); return; }
    p.humanizeBackup = {
      chapterId: c.id,
      title: c.title,
      content: before,
      at: Date.now(),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      pasted: d.pasted
    };
    snapshotVersion(p, '人工感改写前自动留档（' + c.title + '）', true);
    c.content = after;
    c.words = countWords(after);
    saveState();
    renderWrite(); renderExport(); renderProjects(); renderHumanize();
    toast('已替换到章节，可点「撤销本次改写」恢复');
  }

  function undoHumanize() {
    const p = project();
    const b = p.humanizeBackup;
    if (!b) { toast('没有可撤销的人工感改写', true); return; }
    const c = p.chapters.find(x => x.id === b.chapterId);
    if (c) { c.content = b.content; c.words = countWords(b.content); }
    p.humanizeBackup = null;
    saveState();
    renderWrite(); renderExport(); renderHumanize();
    toast('已恢复改写前正文');
  }

  function exportHumanizeCompare() {
    const d = state.humanizeDraft;
    if (!d) { toast('请先生成改写版', true); return; }
    const text = [
      '人工感改写对照',
      '生成时间：' + new Date(d.at).toLocaleString('zh-CN', { hour12: false }),
      '模式：' + (d.pasted ? '粘贴片段' : '整章'),
      '字数：' + countWords(d.source).toLocaleString() + ' → ' + countWords(d.rewritten).toLocaleString(),
      '',
      '===== 改写前 =====',
      d.source,
      '',
      '===== 改写后 =====',
      d.rewritten,
      '',
      '提示：检测结果只是概率参考。请用同一平台复测，并保留这份对照作为创作记录。'
    ].join('\n');
    download('人工感改写对照-' + new Date(d.at).toISOString().slice(0, 10) + '.txt', text);
  }

  /* ---------- ⑦ 复盘迭代：三查 + 伏笔回收表 + 版本快照 ---------- */
  const LOOP_MAX_SNAPSHOTS = 40;

  function bumpVersion(v) { return Math.round((Number(v) || 1) * 10 + 1) / 10; }

  function snapshotVersion(p, note, silent) {
    const snap = {
      id: uid(), ver: p.docVersion, at: Date.now(),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      note: note || '手动存版',
      written: p.chapters.filter(c => c.content && c.content.trim()).length,
      chapters: p.chapters.map(c => ({
        id: c.id, title: c.title, content: c.content || '', words: c.words || countWords(c.content), hook: c.hook || ''
      })),
      foreshadows: JSON.parse(JSON.stringify(p.foreshadows || [])),
      outline: p.outline || '', synopsis: p.synopsis || ''
    };
    p.versionSnapshots = p.versionSnapshots || [];
    p.versionSnapshots.push(snap);
    if (p.versionSnapshots.length > LOOP_MAX_SNAPSHOTS) p.versionSnapshots.splice(0, p.versionSnapshots.length - LOOP_MAX_SNAPSHOTS);
    p.docVersion = bumpVersion(p.docVersion);
    if (!silent) { saveState(); renderReview(); toast('已存 V' + snap.ver.toFixed(1) + ' 版'); }
    return snap;
  }

  function restoreVersion(idx) {
    const p = project();
    const snap = (p.versionSnapshots || [])[idx];
    if (!snap) { toast('版本不存在', true); return; }
    if (!confirm('退回 V' + Number(snap.ver).toFixed(1) + '（' + snap.time + '）？\n当前内容会先自动存成一版，可再退回来。')) return;
    snapshotVersion(p, '退回前自动留档', true);
    p.chapters = snap.chapters.map(c => Object.assign({}, c));
    p.foreshadows = JSON.parse(JSON.stringify(snap.foreshadows || []));
    p.outline = snap.outline || ''; p.synopsis = snap.synopsis || '';
    p.docVersion = bumpVersion(p.docVersion);
    saveState();
    renderAll(); renderReview();
    toast('已退回 V' + Number(snap.ver).toFixed(1));
  }

  function deleteVersion(idx) {
    const p = project();
    if (!p.versionSnapshots[idx]) return;
    if (!confirm('删除这条版本记录？删除后无法退回该版本。')) return;
    p.versionSnapshots.splice(idx, 1);
    saveState(); renderReview(); toast('版本记录已删除');
  }

  function addForeshadow() {
    const p = project();
    const name = $('f-foreName').value.trim();
    if (!name) { toast('请填写伏笔内容', true); $('f-foreName').focus(); return; }
    const plantCh = Math.max(1, Number($('f-forePlant').value) || (p.chapters.length || 1));
    const planPay = Math.max(0, Number($('f-forePay').value) || 0);
    p.foreshadows.push({
      id: uid(), name: name, plantCh: plantCh, planPayCh: planPay,
      status: 'open', payCh: 0, note: '', at: Date.now()
    });
    $('f-foreName').value = ''; $('f-forePay').value = '';
    saveState(); renderForeshadows(); renderReview(); toast('伏笔已加入回收表');
  }

  function updateForeshadow(id, field, value) {
    const p = project();
    const f = (p.foreshadows || []).find(x => x.id === id);
    if (!f) return;
    f[field] = value;
    saveState();
    if (field === 'status') renderForeshadows();
  }

  function removeForeshadow(id) {
    const p = project();
    if (!confirm('从回收表删除这条伏笔？')) return;
    p.foreshadows = (p.foreshadows || []).filter(x => x.id !== id);
    saveState(); renderForeshadows(); renderReview(); toast('伏笔已删除');
  }

  function loopCheck(p) {
    const written = p.chapters.filter(c => c.content && c.content.trim());
    const total = p.chapters.length;
    const noHook = written.filter(c => !c.hook || !c.hook.trim()).length;
    const noConflict = p.chapters.filter(c => !c.conflict || !c.conflict.trim()).length;
    const empty = total - written.length;
    const due = (p.foreshadows || []).filter(f => f.status === 'open' && f.planPayCh > 0 && written.length >= f.planPayCh);
    const done = (p.foreshadows || []).filter(f => f.status === 'done').length;
    const mainRisk = noConflict > Math.max(2, Math.floor(total * 0.2));
    return {
      total: total, written: written.length, empty: empty,
      noHook: noHook, noConflict: noConflict,
      mainRisk: mainRisk, due: due, done: done,
      open: (p.foreshadows || []).filter(f => f.status === 'open').length
    };
  }

  function loopReportText(p) {
    const r = loopCheck(p);
    const lines = [
      '复盘自检（本地统计，不消耗 token）',
      '生成时间：' + new Date().toLocaleString('zh-CN', { hour12: false }),
      '作品：' + (p.title || '未命名作品') + ' · 当前 V' + Number(p.docVersion).toFixed(1),
      '',
      '一、主线有没有跑偏',
      '· 已写 ' + r.written + '/' + r.total + ' 章；缺「核心冲突」的章 ' + r.noConflict + ' 章' + (r.mainRisk ? '（偏多，建议回第③步补章纲）' : '（在正常范围）'),
      '· 空章 ' + r.empty + ' 章' + (r.empty ? '，注意别把空章算进进度' : ''),
      r.mainRisk ? '· 判定：建议回第③步改章纲后继续写，不要在正文上硬凑。' : '· 判定：主线规划完整度尚可。',
      '',
      '二、钩子还有没有效',
      '· 已写章节里缺章末钩子 ' + r.noHook + ' 章' + (r.noHook ? '，建议补钩子或让下一章开头接住上一章结尾' : '，钩子齐备'),
      '',
      '三、到期的伏笔收了几条',
      '· 伏笔共 ' + (r.open + r.done) + ' 条：已回收 ' + r.done + ' 条，待回收 ' + r.open + ' 条',
      '· 已到期未收 ' + r.due.length + ' 条' + (r.due.length ? '：' + r.due.map(f => '[' + f.name + '](第' + f.plantCh + '章埋/计划第' + f.planPayCh + '章收)').join('、') : '，暂无逾期'),
      '',
      '四、下一步',
      '1. 把「判定」里标红的问题带回第③步改章纲，不要从头重写。',
      '2. 每章写完存一版（版本号 +0.1），改坏了退回上一版，别在旧版上叠改。',
      '3. 到期伏笔优先在下一章回收，收完把状态改成「已回收」。'
    ];
    return lines.join('\n');
  }

  async function aiLoopReview() {
    if (!assertReady()) return;
    const p = project();
    const written = p.chapters.filter(c => c.content && c.content.trim());
    if (!written.length) { toast('还没有已写章节', true); return; }
    const sample = written.slice(-6).map(c =>
      '【第' + (p.chapters.indexOf(c) + 1) + '章 ' + (c.title || '') + '】\n章纲冲突：' + (c.conflict || '（无）') +
      '\n章末钩子：' + (c.hook || '（无）') + '\n正文：' + String(c.content).slice(0, 900)
    ).join('\n\n');
    const fore = (p.foreshadows || []).map(f =>
      '· ' + f.name + '（第' + f.plantCh + '章埋，计划第' + f.planPayCh + '章收，' + (f.status === 'done' ? '已回收' : '待回收') + '）'
    ).join('\n') || '（暂无伏笔记录）';
    setBusy(true); showLoading('正在复盘最近章节…');
    try {
      const out = await callLLM(baseSystem(p) +
        '\n你是网文复盘编辑。只做诊断，不要改写正文。', [
        '请基于最近章节与伏笔表，输出三块诊断，每块不超过 200 字：',
        '## 主线跑偏',
        '对照章纲冲突与正文，指出哪一章偏离最多、该怎么在章纲上修。',
        '## 钩子有效性',
        '指出哪些钩子失效、上一章结尾与下一章开头是否接得住。',
        '## 伏笔回收',
        '指出哪些伏笔该收、怎么在下一章自然回收。',
        '最后一行给一句「下一步只改章纲的第几章」。',
        '', '【伏笔表】\n' + fore, '', '【最近章节】\n' + sample
      ].join('\n'), { maxTokens: 1800 });
      p.loopReport = String(out || '').trim();
      $('aiLoopReport').textContent = p.loopReport;
      saveState(); toast('AI 复盘完成');
    } catch (e) {
      toast('复盘失败：' + e.message, true);
    } finally { setBusy(false); hideLoading(); }
  }

  function renderForeshadows() {
    const p = project();
    const box = $('foreList');
    if (!box) return;
    const written = p.chapters.filter(c => c.content && c.content.trim()).length;
    if (!p.foreshadows.length) { box.innerHTML = '<div class="muted">还没有伏笔。写完一章就把后续要回收的东西记进来。</div>'; return; }
    box.innerHTML = p.foreshadows.map((f, i) => {
      const due = f.status === 'open' && f.planPayCh > 0 && written >= f.planPayCh;
      return '<div class="fore-row' + (due ? ' due' : '') + (f.status === 'done' ? ' done' : '') + '" data-id="' + f.id + '">' +
        '<span class="fore-idx">' + (i + 1) + '</span>' +
        '<input class="fore-name" data-id="' + f.id + '" data-field="name" value="' + esc(f.name) + '">' +
        '<span class="fore-ch">第' + f.plantCh + '章埋</span>' +
        '<label class="fore-mini">计划收 <input type="number" min="0" data-id="' + f.id + '" data-field="planPayCh" value="' + (f.planPayCh || 0) + '"></label>' +
        '<label class="fore-mini">实收 <input type="number" min="0" data-id="' + f.id + '" data-field="payCh" value="' + (f.payCh || 0) + '"></label>' +
        '<select class="fore-status" data-id="' + f.id + '" data-field="status">' +
          '<option value="open"' + (f.status === 'open' ? ' selected' : '') + '>待回收</option>' +
          '<option value="done"' + (f.status === 'done' ? ' selected' : '') + '>已回收</option>' +
          '<option value="dropped"' + (f.status === 'dropped' ? ' selected' : '') + '>已放弃</option>' +
        '</select>' +
        (due ? '<span class="tag bad">到期未收</span>' : '') +
        '<button type="button" class="btn ghost sm fore-del" data-id="' + f.id + '">删</button>' +
      '</div>';
    }).join('');
  }

  function renderVersions() {
    const p = project();
    const box = $('versionList');
    if (!box) return;
    const list = (p.versionSnapshots || []).slice().reverse();
    if (!list.length) { box.innerHTML = '<div class="muted">还没有存版。每写完一章点「存一版」，版本号会自动 +0.1。</div>'; return; }
    box.innerHTML = list.map((s, ri) => {
      const idx = list.length - 1 - ri;
      const cur = Number(s.ver).toFixed(1);
      return '<div class="ver-row">' +
        '<span class="ver-tag">V' + cur + '</span>' +
        '<span class="ver-info">' + esc(s.note) + ' · ' + esc(s.time) + ' · 已写 ' + s.written + ' 章</span>' +
        '<button type="button" class="btn ghost sm ver-restore" data-idx="' + idx + '">退回</button>' +
        '<button type="button" class="btn ghost sm ver-del" data-idx="' + idx + '">删</button>' +
      '</div>';
    }).join('');
  }

  function renderReview() {
    const p = project();
    const r = loopCheck(p);
    if ($('loopMeta')) $('loopMeta').textContent =
      '当前 V' + Number(p.docVersion).toFixed(1) + ' · 已写 ' + r.written + '/' + r.total + ' 章 · 已存 ' + (p.versionSnapshots || []).length + ' 版';
    if ($('loopCards')) {
      $('loopCards').innerHTML =
        '<div class="loop-card' + (r.mainRisk ? ' bad' : '') + '"><h4>① 主线跑偏</h4><p>缺核心冲突 ' + r.noConflict + ' 章 · 空章 ' + r.empty + ' 章</p><b>' + (r.mainRisk ? '建议回第③步改章纲' : '主线规划完整度尚可') + '</b></div>' +
        '<div class="loop-card' + (r.noHook ? ' bad' : '') + '"><h4>② 钩子有效性</h4><p>已写章节缺钩子 ' + r.noHook + ' 章</p><b>' + (r.noHook ? '补钩子并让下章接住' : '钩子齐备') + '</b></div>' +
        '<div class="loop-card' + (r.due.length ? ' bad' : '') + '"><h4>③ 伏笔到期</h4><p>到期未收 ' + r.due.length + ' 条 · 已收 ' + r.done + ' 条</p><b>' + (r.due.length ? '下章优先回收' : '暂无逾期') + '</b></div>';
    }
    if ($('loopLocalReport')) $('loopLocalReport').textContent = loopReportText(p);
    if ($('aiLoopReport')) $('aiLoopReport').textContent = p.loopReport || '点「AI 深度复盘」分析最近 6 章（会消耗额度）。';
    renderForeshadows(); renderVersions();
  }

  function exportLoopReport() {
    const p = project();
    const text = loopReportText(p) + '\n\n===== AI 深度复盘 =====\n' + (p.loopReport || '（未生成）');
    download((p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-复盘报告.txt', text);
    toast('复盘报告已导出');
  }

  /* ---------- ⑩ 拆书重组：上传对标文 → 提取节奏/骨架/转折 → 重组章纲 ---------- */
  let deckRawText = ''; // 对标原文只留内存，不写入工程 JSON、不上传

  const DECK_KIND_FOCUS = {
    '爆款爽文': '重点看：困境与金手指出现的位置、爽点密度、打脸与目标兑现的节奏、章末钩子类型。',
    '悬疑灵异': '重点看：悬念如何逐层加压、线索投放的间隔、反转的触发与前置铺垫、真相揭示的时机。',
    '慢热成长': '重点看：人物弧光的阶段变化、积累与爆发的配比、关系推进与情绪落点。',
    '短故事': '重点看：单篇的开端—对抗—反转—结局四段如何在有限字数内完成、反转出现在哪里。'
  };

  const DECK_BATCH_SYSTEM = [
    '你是网文拆书分析师。任务是拆出对标作品的结构与节奏，供另一本原创作品借鉴。',
    '只做结构分析，不复述情节细节、不抄原文句子、不评价好坏。',
    '严格按下面三段输出，每段以独立标记行开头，标记行上下不要加其他文字：',
    '【节奏】',
    '用 5—8 条列出本批文本的节奏：事件大致出现在全书的第几章/第几段、多少字内出困境与转机、爽点与钩子间隔、哪里加速哪里放缓。',
    '【骨架】',
    '用 5—8 条列出本批文本的功能块：铺垫 / 加压 / 反转 / 结算 / 过渡 / 钩子，每块由谁推动、承担什么作用。',
    '【转折】',
    '用 3—6 条列出关键转折：触发条件 → 发生了什么变化 → 带来什么后果。只写结构性描述。',
    '不要输出任何解释性开头或结尾。'
  ].join('\n');

  const DECK_FINAL_SYSTEM = [
    '你是网文拆书分析师。把多批拆书笔记合并成一份完整的拆书报告。',
    '严格按下面四段输出，每段以独立标记行开头：',
    '【节奏曲线】',
    '按开篇 / 前期 / 中期 / 后期 / 结尾分段，说明每段的信息投放间隔、爽点密度与钩子节奏。',
    '【故事骨架】',
    '用 8—12 条列出全书的功能块序列，标出每个块大致出现在全书的什么位置（用百分比或第几章）。',
    '【关键转折】',
    '用 6—10 条列出全书关键转折：触发 → 变化 → 后果，按发生顺序排列。',
    '【可借鉴做法】',
    '用 5—8 条写成可直接执行的指令句，例如「前三章每章末尾留一个未兑现的承诺」。只写结构做法，不要照搬情节、人物与句子。',
    '不要输出任何解释性开头或结尾。'
  ].join('\n');

  const DECK_PLAN_SYSTEM = [
    '你是网文章纲规划师。基于拆书报告的结构做法与作者自己的作品设定，生成一份新的分章规划。',
    '硬性要求：只借鉴拆书报告里的节奏位置、功能块与转折方式；不得照搬对标文的情节、人物、设定和句子。',
    '必须贴合下面的作品设定，尤其是金手指的限制与代价、主角人设与反派冲突。',
    '只输出一个 JSON 数组，不要代码块标记，不要任何解释文字。每个对象格式：',
    '{"title":"第N章 章节名","words":2500,"conflict":"本章核心冲突（30字内）","payoff":"本章爽点","hook":"章末钩子"}',
    '标题编号从「第1章」严格连续递增，不得跳号；每 3 章一个小高潮；最后一章完整收束。'
  ].join('\n');

  function deckSection(text, tag) {
    const re = new RegExp('【' + tag + '】([\\s\\S]*?)(?=【[^】]{2,8}】|$)');
    const m = String(text || '').match(re);
    return m ? m[1].trim() : '';
  }

  function splitDeckBatches(text, maxChars) {
    const raw = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return [];
    const out = [];
    let buf = '';
    raw.split('\n').forEach(line => {
      if (buf && (buf.length + line.length + 1) > maxChars) { out.push(buf.trim()); buf = ''; }
      buf += (buf ? '\n' : '') + line;
    });
    if (buf.trim()) out.push(buf.trim());
    return out.filter(Boolean);
  }

  function updateDeckMeta(p) {
    const meta = $('deckMeta');
    const info = $('deckFileInfo');
    const batch = $('deckBatchInfo');
    const pasted = ($('deckPaste') && $('deckPaste').value || '').trim();
    const src = (pasted || deckRawText).trim();
    const chars = src.length;
    if (!src) {
      meta.innerHTML = '尚未载入对标正文。';
      batch.innerHTML = '';
      return;
    }
    const capped = Math.min(chars, 160000);
    const batches = splitDeckBatches(src.slice(0, capped), 12000);
    meta.innerHTML = '对标正文 <b>' + chars.toLocaleString() + '</b> 字' + (chars > 160000 ? '（超长，只拆前 16 万字）' : '') + '；来源：' + (pasted ? '粘贴文本' : esc(p.deckBook.sourceName || '对标文本'));
    batch.innerHTML = '预计分 <b>' + batches.length + '</b> 批精读' + (batches.length > 12 ? '（建议先截取 3—5 章试跑）' : '');
  }

  function renderDeck(p) {
    if (!$('deckRhythm')) return;
    const d = p.deckBook;
    $('deckRhythm').textContent = d.rhythm || '';
    $('deckSkeleton').textContent = d.skeleton || '';
    $('deckTurns').textContent = d.turns || '';
    $('deckPlanText').textContent = d.plan || '';
    if ($('f-deckKind')) $('f-deckKind').value = d.kind || '爆款爽文';
    if ($('f-deckFocus')) $('f-deckFocus').value = d.focus || '';
    updateDeckMeta(p);
  }

  async function runDeckAnalyze() {
    if (!assertReady()) return;
    const p = project();
    const pasted = ($('deckPaste') && $('deckPaste').value || '').trim();
    const src = (pasted || deckRawText).trim();
    if (!src) { toast('请先上传或粘贴对标正文', true); return; }
    if (src.length < 3000) { toast('对标正文太短（建议至少 3000 字），拆不出可靠结构', true); return; }

    const capped = src.slice(0, 160000);
    const batches = splitDeckBatches(capped, 12000);
    if (!batches.length) { toast('正文切分失败', true); return; }

    p.deckBook.sourceName = pasted ? '粘贴文本' : (p.deckBook.sourceName || '对标文本');
    p.deckBook.chars = src.length;
    p.deckBook.kind = $('f-deckKind').value;
    p.deckBook.focus = $('f-deckFocus').value.trim();

    const kindFocus = DECK_KIND_FOCUS[p.deckBook.kind] || '';
    const focusLine = p.deckBook.focus ? '\n用户特别关注：' + p.deckBook.focus : '';
    const notes = [];

    setBusy(true);
    try {
      for (let i = 0; i < batches.length; i++) {
        showLoading('拆书：第 ' + (i + 1) + ' / ' + batches.length + ' 批……', true);
        const out = await callLLM(DECK_BATCH_SYSTEM + '\n本次对标类型：' + p.deckBook.kind + '。' + kindFocus + focusLine,
          '下面是对标作品的第 ' + (i + 1) + '—' + Math.min(i + 1, batches.length) + ' 批正文（共 ' + batches.length + ' 批），请按三段格式拆出结构：\n\n' + batches[i],
          { maxTokens: 2400, temperature: 0.2 });
        notes.push('===== 第 ' + (i + 1) + ' 批 =====\n' + out.trim());
      }

      showLoading('正在汇总拆书报告……', true);
      const finalOut = await callLLM(DECK_FINAL_SYSTEM + '\n对标类型：' + p.deckBook.kind + '。' + kindFocus + focusLine,
        '下面是分批拆书笔记，请合并成一份完整报告：\n\n' + notes.join('\n\n'),
        { maxTokens: 5000, temperature: 0.2 });

      p.deckBook.rhythm = deckSection(finalOut, '节奏曲线');
      p.deckBook.skeleton = deckSection(finalOut, '故事骨架');
      p.deckBook.turns = deckSection(finalOut, '关键转折');
      const borrow = deckSection(finalOut, '可借鉴做法');
      p.deckBook.report = [
        '拆书报告 · ' + p.deckBook.kind,
        '来源：' + p.deckBook.sourceName + '（' + p.deckBook.chars.toLocaleString() + ' 字）',
        '生成时间：' + new Date().toLocaleString('zh-CN', { hour12: false }),
        p.deckBook.focus ? '关注点：' + p.deckBook.focus : '',
        '',
        '【节奏曲线】\n' + p.deckBook.rhythm,
        '',
        '【故事骨架】\n' + p.deckBook.skeleton,
        '',
        '【关键转折】\n' + p.deckBook.turns,
        '',
        '【可借鉴做法】\n' + borrow,
        '',
        '提示：本报告只提取结构做法，用于重组原创故事；切勿照搬对标文的情节与句子。'
      ].filter(x => x !== '').join('\n');
      p.deckBook.at = Date.now();
      p.deckBook.plan = '';
      saveState();
      renderDeck(p);
      toast('拆书完成，已提取节奏 / 骨架 / 转折');
    } catch (e) {
      toast('拆书失败：' + (e && e.message ? e.message : String(e)), true);
    } finally { setBusy(false); hideLoading(); }
  }

  async function runDeckPlan() {
    if (!assertReady()) return;
    const p = project();
    const d = p.deckBook;
    if (!d.skeleton && !d.rhythm) { toast('请先完成拆书', true); return; }
    const n = Math.max(3, Math.min(1000, Number(p.planChapters) || 30));
    const per = Math.max(1000, Math.min(6000, Math.round((Number(p.targetWords) || n * 2500) / n / 100) * 100));

    setBusy(true);
    try {
      showLoading('正在按拆出的骨架重组 ' + n + ' 章……', true);
      const user = [
        '【我的作品设定】',
        '频道：' + p.channel + '；分类：' + p.genre,
        '书名：' + (p.title || '（待定）'),
        '一句话卖点：' + (p.hook || '（未定）'),
        '核心设定/金手指：' + (p.gold || '（未定）'),
        '主角人设：' + (p.hero || '（未定）'),
        '反派与冲突：' + (p.villain || '（未定）'),
        '文风：' + p.style + '；视角：' + p.pov,
        p.taboos ? '禁忌：' + p.taboos : '',
        '',
        '【拆书报告（只学结构，不抄情节）】',
        '节奏曲线：\n' + d.rhythm,
        '故事骨架：\n' + d.skeleton,
        '关键转折：\n' + d.turns,
        '',
        '请生成第 1 章到第 ' + n + ' 章的分章规划，每章约 ' + per + ' 字。只输出 JSON 数组。'
      ].filter(Boolean).join('\n');

      const out = await callLLM(DECK_PLAN_SYSTEM, user, { maxTokens: 9000 });
      const arr = parseJsonArray(out);
      const lines = [];
      arr.slice(0, n).forEach((c, i) => {
        const no = i + 1;
        lines.push([
          '第' + no + '章 ' + String(c.title || '').replace(/^第\s*\d+\s*章\s*/, '').trim(),
          '  核心冲突：' + String(c.conflict || ''),
          '  爽点：' + String(c.payoff || ''),
          '  章末钩子：' + String(c.hook || ''),
          '  字数：' + (Number(c.words) || per),
          ''
        ].join('\n'));
      });
      d.plan = [
        '重组章纲 · 依据《' + (p.title || '未命名作品') + '》设定与拆书骨架',
        '生成时间：' + new Date().toLocaleString('zh-CN', { hour12: false }),
        '说明：只借鉴结构做法，情节与人物均来自本作品设定。',
        '',
        lines.join('\n')
      ].join('\n');
      d.planJson = JSON.stringify(arr.slice(0, n).map((c, i) => ({
        title: '第' + (i + 1) + '章 ' + String(c.title || '').replace(/^第\s*\d+\s*章\s*/, '').trim(),
        words: Math.max(1000, Number(c.words) || per),
        conflict: String(c.conflict || ''), payoff: String(c.payoff || ''), hook: String(c.hook || '')
      })));
      saveState();
      renderDeck(p);
      toast('已生成 ' + Math.min(arr.length, n) + ' 章重组章纲');
    } catch (e) {
      toast('重组失败：' + (e && e.message ? e.message : String(e)), true);
    } finally { setBusy(false); hideLoading(); }
  }

  function applyDeckPlan() {
    const p = project();
    if (!p.deckBook.planJson) { toast('请先生成重组章纲', true); return; }
    let arr;
    try { arr = JSON.parse(p.deckBook.planJson); } catch (e) { toast('章纲数据损坏，请重新生成', true); return; }
    if (!Array.isArray(arr) || !arr.length) { toast('章纲为空', true); return; }
    const written = p.chapters.filter(c => c.content && c.content.trim()).length;
    const msg = '将用拆书重组章纲覆盖第②页的 ' + p.chapters.length + ' 章规划'
      + (written ? '（其中 ' + written + ' 章已有正文，正文不会被删除，但会与新章纲错位）' : '')
      + '。\n写入前会自动存一版快照，可在第⑨页退回。确定继续？';
    if (!confirm(msg)) return;
    snapshotVersion(p, '拆书重组章纲写入前自动留档', true);
    p.chapters = arr.map(c => ({
      id: uid(), title: c.title || '新章节', words: Number(c.words) || 2500,
      conflict: c.conflict || '', payoff: c.payoff || '', hook: c.hook || '', content: ''
    }));
    p.activeChapterId = p.chapters[0] ? p.chapters[0].id : null;
    p.docVersion = bumpVersion(p.docVersion);
    saveState();
    renderAll(); renderReview();
    toast('已写入 ' + p.chapters.length + ' 章重组章纲（正文未改动，可在第⑨页退回）');
  }

  function deckReportText(p) {
    const d = p.deckBook;
    return [d.report || '（尚未拆书）', '', '===== 重组章纲 =====', '', d.plan || '（尚未生成）'].join('\n');
  }

  function renderAll() {
    renderProjects(); renderSetup(); renderOutline(); renderWrite(); renderExport(); renderRevise(); renderHumanize(); renderStudio(); renderWorld(); renderReview(); renderDeck(project());
  }

  /* ---------- 导出 ---------- */
  function download(filename, text) {
    const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportProject() {
    const p = JSON.parse(JSON.stringify(project()));
    p.reviseBackup = null;
    const name = (p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-工程.json';
    download(name, JSON.stringify(p, null, 2));
    toast('工程 JSON 已导出（不含 API Key，含修订对话记录）');
  }

  function exportBook() {
    const p = project();
    if (!p.chapters.length) { toast('还没有章节可导出', true); return; }
    const head = [
      (p.title || '未命名作品'),
      '简介：' + (p.synopsis || '').replace(/\n+/g, ' '),
      ''
    ].join('\n');
    const body = p.chapters.map(c => c.title + '\n\n' + (c.content || '（未写）')).join('\n\n\n');
    download((p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '.txt', head + body);
    toast('全书 TXT 已导出');
  }

  /* ---------- AI 检测版导出（腾讯朱雀） ---------- */
  // 朱雀官网只说明支持 TXT/DOCX 与「单次不少于 350 字」；各家整理的字数上限口径不一，
  // 这里按最保守的 2000 字切段，保证任何口径下都能逐段上传；同时也给全文纯正文版。
  const DETECT_MAX = 2000;
  const DETECT_MIN = 350;

  function detectPlainText(p) {
    return p.chapters.map((c, i) =>
      (c.title || ('第' + (i + 1) + '章')).trim() + '\n\n' + String(c.content || '').trim()
    ).join('\n\n\n').trim();
  }

  function detectHardCut(text, max) {
    const out = [];
    let acc = '', n = 0;
    for (const ch of String(text)) {
      if (/\s/.test(ch)) { acc += ch; continue; }
      if (n >= max) { out.push(acc.trim()); acc = ''; n = 0; }
      acc += ch; n++;
    }
    if (acc.trim()) out.push(acc.trim());
    return out;
  }

  function detectChunks(p) {
    const chunks = [];
    let cur = { text: '', len: 0, chapters: [] };
    const flush = () => {
      if (cur.text.trim()) chunks.push(cur);
      cur = { text: '', len: 0, chapters: [] };
    };
    p.chapters.forEach((c, i) => {
      const label = (c.title || ('第' + (i + 1) + '章')).trim();
      String(c.content || '').split(/\n\s*\n/).forEach(raw => {
        const para = raw.trim();
        if (!para) return;
        // 超长段落按句切，尽量不把句子截断
        const pieces = countWords(para) > DETECT_MAX
          ? (para.match(/[^。！？!?；;]+[。！？!?；;]?/g) || [para])
          : [para];
        pieces.forEach(piece => {
          const parts = countWords(piece) > DETECT_MAX ? detectHardCut(piece, DETECT_MAX) : [piece];
          parts.forEach(part => {
            const t = part.trim();
            if (!t) return;
            const n = countWords(t);
            if (cur.len && cur.len + n > DETECT_MAX) flush();
            if (cur.chapters.indexOf(label) < 0) cur.chapters.push(label);
            cur.text += (cur.text ? '\n\n' : '') + t;
            cur.len += n;
          });
        });
      });
    });
    flush();
    // 尾段太短会影响检测效果，放得下就并回上一段
    if (chunks.length > 1 && chunks[chunks.length - 1].len < DETECT_MIN) {
      const last = chunks.pop(), prev = chunks[chunks.length - 1];
      if (prev.len + last.len + 2 <= DETECT_MAX) {
        prev.text += '\n\n' + last.text;
        prev.len += last.len + 2;
        last.chapters.forEach(x => { if (prev.chapters.indexOf(x) < 0) prev.chapters.push(x); });
      } else chunks.push(last);
    }
    return chunks;
  }

  function detectManual(p, chunks, total) {
    return [
      '='.repeat(40),
      '腾讯朱雀 AI 检测版 · 使用说明',
      '='.repeat(40),
      '作品：' + (p.title || '未命名作品'),
      '正文总字数：' + total.toLocaleString() + ' 字（' + p.chapters.length + ' 章）',
      '分段数量：' + chunks.length + ' 段，每段 ≤ ' + DETECT_MAX + ' 字',
      '='.repeat(40),
      '【怎么检测】',
      '1. 打开官网：https://matrix.tencent.com/ai-detect/',
      '2. 切到「文本」标签；把内容粘贴进输入框，或上传 TXT / DOCX 文件。',
      '3. 单次建议不少于 ' + DETECT_MIN + ' 字，太短会明显影响检测效果。',
      '4. 本包已按每段 ≤ ' + DETECT_MAX + ' 字切好（01_分段文本/），逐段上传即可；',
      '   若官网当前允许更长文本，也可直接上传 02_全书纯正文.txt 一次检测全书。',
      '5. 每天有检测次数限制，游客较少、登录后更多；以官网当前显示为准。',
      '',
      '【包内文件】',
      '  00_检测说明.txt     本文件',
      '  01_分段文本/        ' + chunks.length + ' 个 TXT，按段落/句子边界切分，不切断正文',
      '  02_全书纯正文.txt   仅含章节标题与正文；无书名、简介、投稿信息',
      '',
      '【结果怎么用】',
      '· 朱雀给的是概率与可疑段落标注，只作自查参考，不是原创性结论，存在误报与漏报。',
      '· 优先改写被标红的段落：补入具体细节、个人判断与不规整句式，再复检。',
      '· 官网声明提交文本仅用于本次检测、不保存、不用于训练；本工具不会上传你的任何数据。',
      '',
      '【分段与章节对照】'
    ].concat(chunks.map((c, i) =>
      '  第' + pad3(i + 1) + '段.txt  ' + c.len.toLocaleString() + ' 字  ' + c.chapters.join('、')
    )).join('\n');
  }

  function buildDetectFiles(p) {
    const plain = detectPlainText(p);
    const chunks = detectChunks(p);
    const total = countWords(plain);
    const root = (p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-朱雀检测版';
    const files = [{ name: root + '/00_检测说明.txt', data: detectManual(p, chunks, total) }];
    chunks.forEach((c, i) => files.push({ name: root + '/01_分段文本/第' + pad3(i + 1) + '段.txt', data: c.text }));
    files.push({ name: root + '/02_全书纯正文.txt', data: plain });
    return { files: files, chunks: chunks, total: total, root: root, plain: plain };
  }

  function exportDetectPack() {
    const p = project();
    if (!p.chapters.length) { toast('还没有章节，无法导出检测版', true); return; }
    if (typeof SimpleZip === 'undefined') { toast('打包组件未加载，请刷新页面', true); return; }
    const d = buildDetectFiles(p);
    const blob = SimpleZip.makeZip(d.files);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = d.root + '.zip';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('朱雀检测版已导出：' + d.chunks.length + ' 段 / ' + d.total.toLocaleString() + ' 字');
  }

  /* ---------- 批量送检台 + DOCX 检测包 ---------- */
  const DESK_KEY = 'fanqie_zhuque_desk_v1';

  function deskSignature(p, chunks) {
    return p.id + '|' + p.chapters.length + '|' + chunks.length + '|' +
      countWords(p.chapters[0] ? p.chapters[0].content : '') + '|' +
      countWords(p.chapters[p.chapters.length - 1] ? p.chapters[p.chapters.length - 1].content : '');
  }
  function loadDesk() { try { return JSON.parse(localStorage.getItem(DESK_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveDesk(o) { try { localStorage.setItem(DESK_KEY, JSON.stringify(o)); } catch (e) {} }

  async function exportDetectDocxPack() {
    const p = project();
    if (!p.chapters.length) { toast('还没有章节，无法导出检测版', true); return; }
    if (!window.FanqieDocx || !window.FanqieDocx.makeDocx) { toast('DOCX 组件未加载，请刷新页面', true); return; }
    if (typeof SimpleZip === 'undefined') { toast('打包组件未加载，请刷新页面', true); return; }
    setBusy(true); showLoading('正在生成 DOCX 检测包……');
    try {
      const d = buildDetectFiles(p);
      const root = d.root + '-DOCX';
      const manual = detectManual(p, d.chunks, d.total) +
        '\n\n【DOCX 版说明】01_逐段DOCX/ 内每段一个 .docx；02_全书纯正文.docx 为合并版。' +
        '\n两份都可直接上传朱雀（支持 TXT/DOCX）或百度文库（支持 DOC/DOCX/PDF，粘贴上限 5000 字）。';
      const files = [{ name: root + '/00_检测说明.txt', data: manual }];
      for (let i = 0; i < d.chunks.length; i++) {
        files.push({
          name: root + '/01_逐段DOCX/第' + pad3(i + 1) + '段.docx',
          data: await window.FanqieDocx.makeDocx(d.chunks[i].text)
        });
      }
      files.push({ name: root + '/02_全书纯正文.docx', data: await window.FanqieDocx.makeDocx(d.plain) });
      const blob = SimpleZip.makeZip(files);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = root + '.zip';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('DOCX 检测包已导出：' + d.chunks.length + ' 段 / ' + d.total.toLocaleString() + ' 字');
    } catch (e) {
      toast('DOCX 打包失败：' + e.message, true);
    } finally {
      setBusy(false); hideLoading();
    }
  }

  function renderDesk() {
    const list = $('deskList');
    if (!list) return;
    const p = project();
    if (!p.chapters.length) {
      list.innerHTML = '<p class="muted">还没有章节，生成正文后即可逐段送检。</p>';
      if ($('deskProgress')) $('deskProgress').textContent = '共 0 段';
      return;
    }
    const chunks = detectChunks(p);
    const done = loadDesk()[deskSignature(p, chunks)] || [];
    if ($('deskProgress')) $('deskProgress').textContent = '已完成 ' + done.length + ' / ' + chunks.length + ' 段';
    list.innerHTML = chunks.map((c, i) => {
      const ok = done.indexOf(i) >= 0;
      return '<div class="desk-item' + (ok ? ' done' : '') + '" data-i="' + i + '">' +
        '<span class="desk-no">' + pad3(i + 1) + '</span>' +
        '<span class="desk-meta">' + c.len.toLocaleString() + ' 字 · ' + esc(c.chapters.join('、')) + '</span>' +
        '<button class="btn tiny" data-act="copyopen">复制并打开</button>' +
        '<button class="btn tiny ghost" data-act="done">' + (ok ? '取消完成' : '标记完成') + '</button>' +
        '<span class="desk-status">' + (ok ? '✓ 已完成' : '未检测') + '</span>' +
        '</div>';
    }).join('');
  }

  function pad3(n) { return String(n).padStart(3, '0'); }

  function pickSynopsis(syn) {
    const m = /【版本二[^】]*】\s*([\s\S]*?)(?=【版本|\s*$)/.exec(syn || '');
    return (m ? m[1].trim() : '') || (syn || '').trim();
  }

  function packTags(p) {
    const male = p.channel !== '女频长篇';
    if (isShort(p)) {
      const t = SHORT_TAG_MAP[p.genre] || SHORT_TAG_MAP['都市日常'];
      return [
        '【阅读标签（读者可见，影响推荐与读完率）】',
        '主分类（选1个）：' + t.main + '（当前题材：' + p.genre + '）',
        '主题（≤2）：' + t.theme,
        '角色（≤2）：' + t.role,
        '情节（≤2）：' + t.plot,
        '',
        '【内容标签（读者不可见，用于匹配征文与扶持活动，宁少勿滥）】',
        '情节（≤4）：' + t.content,
        '人设（≤4）：' + t.role,
        '情感（≤2）：按实际关系选，如无CP / 甜宠 / 虐恋',
        '世界观（≤1）：' + t.world,
        '',
        '注意：两个标签池互相独立；按当前题材「' + p.genre + '」给建议，以作家后台实际显示为准，找不到就选最接近的，不用凑满。'
      ].join('\n');
    }
    return [
      '【阅读标签（读者可见，影响推荐与读完率）】',
      '主分类（选1个）：' + (male ? '悬疑脑洞' : '悬疑脑洞 / 现实情感'),
      '主题（≤2）：悬疑 / 规则怪谈',
      '角色（≤2）：' + (male ? '无女主 / 神探' : '大女主 / 无CP'),
      '情节（≤2）：系统 / 破案（想更爽可把「破案」换成「打脸」）',
      '',
      '【内容标签（读者不可见，用于匹配征文与扶持活动，宁少勿滥）】',
      '情节（≤4）：破案 / 推理 / 捉鬼 / 复仇',
      '人设（≤4）：高智商 / 玄学大佬 / 职工',
      '情感（≤2）：无CP',
      '世界观（≤1）：规则怪谈',
      '',
      '注意：两个标签池互相独立，同名候选在不同字段含义不同。',
      '页面支持按关键词搜索标签。以作家后台实际显示为准，找不到就选最接近的，不用凑满。'
    ].join('\n');
  }

  // 可直接粘贴到作家后台 / 投稿邮件的文案（投稿包 05 文件与「复制投稿文案」共用）
  function submissionPitch(p) {
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    const syn2 = pickSynopsis(p.synopsis) || '（简介待补充）';
    const tags = packTags(p).split('\n').filter(l => l.indexOf('（选1个）') >= 0 || l.indexOf('（≤2）') >= 0).join('\n');
    if (isShort(p)) {
      return [
        '【作家后台 · 新建短故事时粘贴】',
        '书名：' + (p.title || '（待定）'),
        '分类：' + p.genre + '（短故事）',
        '字数：约 ' + total.toLocaleString() + ' 字 · ' + shortTierLabel(total),
        '简介：' + syn2.replace(/\n+/g, ' '),
        '标签建议：',
        tags,
        '正文：见投稿包 03_分章正文 / 04_全书正文，手动复制粘贴，发布前请通读改写。',
        '',
        '【编辑邮箱内投 · 邮件标题】',
        '短故事投稿 + ' + (p.title || '书名待定') + ' + ' + shortTierLabel(total).split('（')[0],
        '',
        '【编辑邮箱内投 · 邮件正文】',
        '编辑您好：',
        '投稿短故事《' + (p.title || '书名待定') + '》，' + p.genre + '，约 ' + total.toLocaleString() + ' 字，' + shortTierLabel(total) + '，原创独家首发，已完结。',
        '简介：' + syn2.replace(/\n+/g, ' '),
        '正文与封面见附件，期待您的反馈，谢谢！',
        '（公共邮箱：fanqiexiaoshuoduangushi@bytedance.com；请勿同时重复投公共邮箱与责编邮箱。）'
      ].join('\n');
    }
    return [
      '【作家后台 · 创建新书时粘贴】',
      '书名：' + (p.title || '（待定）'),
      '频道 / 分类：' + p.channel + ' / ' + p.genre,
      '简介：' + syn2.replace(/\n+/g, ' '),
      '标签建议：',
      tags,
      '正文：见投稿包 03_分章正文 / 04_全书正文，逐章手动复制粘贴，发布前请通读改写。',
      '',
      '【发布提醒】新人 Lv.0/Lv.1 只能走完本/半连载签约；单章正文 ≥ 1000 字。'
    ].join('\n');
  }

  // 长篇 / 短故事各一套投稿步骤，供投稿包与页面预览共用
  function submissionSteps(p) {
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    const commonTail = [
      '',
      '【合规提醒（重要）】',
      '· 番茄没有公开投稿 API，自动批量上传属于平台明令打击的「大规模量产低质内容」，',
      '  可能导致拒签、限流、下架甚至封号。本包只做整理，发布必须你在后台手动完成。',
      '· 本书为 AI 辅助初稿，提交前请通读改写：核心创意、人物与文字需你亲自把关，',
      '  确保原创性，避免被判「AI 粗制滥造」而不予签约。'
    ];
    const shortSteps = [
      '【短故事投稿步骤 · 平台投稿（电脑端）】',
      '1. 打开 fanqienovel.com → 登录 → 进入「作家专区 / 作品中心」',
      '2. 作品管理 → 短故事 → 新建短故事 → 填写书名、分类、简介（用包内 01_简介.txt / 05_投稿文案.txt）',
      '3. 上传封面（用包内封面图，需 <5MB；竖版 2:3 更稳）',
      '4. 勾选阅读标签与内容标签（见 02_标签方案.txt，按当前题材给的建议）',
      '5. 正文：单篇成稿的从 04_全书正文.txt 复制；分章的从 03_分章正文/ 按顺序复制粘贴',
      '6. 通读改写一遍 → 确认结尾完整、无「未完待续」→ 发布完结短故事',
      '7. 当前档位：' + shortTierLabel(total) + '（超短 8千—2.49万字 / 中短 2.5万—8万字，以首次投稿字数判定）',
      '',
      '【备选 · 编辑邮箱内投】',
      '· 公共邮箱：fanqiexiaoshuoduangushi@bytedance.com（3—5 工作日回复）',
      '· 邮件标题、正文、附件清单见 05_投稿文案.txt；请勿同时重复投公共邮箱与责编邮箱',
      '· 部分激励计划要求字数 ≥ 2 万，中短/漫剧方向优先；以当期公告为准',
      '',
      '【手机端】番茄作家助手 App → 作品 → 短故事 → 新建。',
      '',
      '【发布前自查】',
      '[ ] 字数在 8千—8万字内，档位（超短/中短）符合当期活动要求',
      '[ ] 单篇完结，第一句进事件，结尾完整、善恶有报',
      '[ ] 无重复段落、无 AI 高频词堆砌',
      '[ ] 简介只保留一版（推荐版本二·情绪型），删掉「版本一/二/三」字样',
      '[ ] 阅读标签与内容标签分别勾选，宁少勿滥'
    ].concat(commonTail);
    const longSteps = [
      '【长篇投稿步骤（电脑端）】',
      '1. 打开 fanqienovel.com → 登录 → 进入「作家专区 / 作品中心」',
      '2. 作品管理 → 创建新书 → 填写书名、分类、简介（用包内 01_简介.txt / 05_投稿文案.txt）',
      '3. 上传封面（用包内封面图，需 <5MB）',
      '4. 勾选阅读标签与内容标签（见 02_标签方案.txt）',
      '5. 创建作品后进入章节管理 → 逐章新建 → 从 03_分章正文/ 按顺序复制粘贴',
      '   · 文件名已按章号排序，复制时连同章节标题一起贴入',
      '   · 标题格式「第X章 标题」，平台要求单章正文 ≥ 1000 字',
      '6. 全部上传后通读一遍 → 提交完本签约申请',
      '   （新人 Lv.0/Lv.1 只能走完本/半连载签约，15 万或 30 万字整书审核）',
      '7. 签约前核实信息；一旦点了「申请签约」就不能改，要等 21 天状态退回',
      '',
      '【手机端】番茄作家助手 App → 作品 → 新书 → 新建。',
      '',
      '【发布前自查】',
      '[ ] 单章正文 ≥ 1000 字',
      '[ ] 标题格式统一为「第X章 标题」',
      '[ ] 无重复段落、无 AI 高频词堆砌',
      '[ ] 字数达到主分类的签约门槛（完本 15 万或 30 万字）',
      '[ ] 简介只保留一版（推荐版本二·情绪型），删掉「版本一/二/三」字样'
    ].concat(commonTail);
    return (isShort(p) ? shortSteps : longSteps).join('\n');
  }

  // 轻量清单文本：只含步骤与文件说明，不拼正文，页面预览不会卡
  function submissionManifestText(p) {
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    return [
      '='.repeat(40),
      '投稿包类型：' + (isShort(p) ? '短故事投稿包' : '长篇投稿包'),
      '书名：' + (p.title || '（待定）'),
      '频道 / 分类：' + p.channel + ' / ' + p.genre,
      '规模：' + p.chapters.length + ' 章 / ' + total.toLocaleString() + ' 字',
      '一句话卖点：' + (p.hook || '（待定）'),
      '='.repeat(40),
      submissionSteps(p),
      '='.repeat(40),
      '包内文件说明：',
      '  00_投稿清单.txt     本文件',
      '  01_简介.txt         推荐版本（情绪型），可直接复制进后台',
      '  02_标签方案.txt     阅读标签 + 内容标签',
      '  03_分章正文/        ' + p.chapters.length + ' 个 TXT，逐章上传用（按章号排序）',
      '  04_全书正文.txt     全书合并版，供通读/备份' + (isShort(p) && p.chapters.length === 1 ? '（短篇单篇成稿，直接复制这个）' : ''),
      '  05_投稿文案.txt     后台粘贴文案 + 编辑邮箱投稿邮件标题/正文',
      '  封面.jpg / 封面说明.txt',
      '  工程.json           原始工程，可导回工坊继续修改（不含 API Key）'
    ].join('\n');
  }

  function buildSubmissionFiles(p, cover) {
    const total = p.chapters.reduce((n, c) => n + countWords(c.content), 0);
    const syn2 = pickSynopsis(p.synopsis);
    const packKind = isShort(p) ? '短故事投稿包' : '长篇投稿包';
    const root = (p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-' + packKind;
    const files = [];

    const manifest = submissionManifestText(p);

    files.push({ name: root + '/00_投稿清单.txt', data: manifest });
    files.push({ name: root + '/01_简介.txt', data: syn2 + '\n' });
    files.push({ name: root + '/02_标签方案.txt', data: packTags(p) });
    p.chapters.forEach((c, i) => {
      const ct = c.title || ('第' + (i + 1) + '章');
      files.push({ name: root + '/03_分章正文/第' + pad3(i + 1) + '章.txt', data: ct + '\n\n' + (c.content || '') });
    });
    const fullHead = (p.title || '未命名作品') + '\n\n简介：' + syn2.replace(/\n+/g, ' ') + '\n\n';
    const full = fullHead + p.chapters.map(c => (c.title || '') + '\n\n' + (c.content || '')).join('\n\n\n');
    files.push({ name: root + '/04_全书正文.txt', data: full });
    files.push({ name: root + '/05_投稿文案.txt', data: submissionPitch(p) + '\n' });

    if (cover && cover.data) {
      files.push({ name: root + '/封面.' + (cover.ext || 'jpg'), data: cover.data });
    } else {
      files.push({
        name: root + '/封面说明.txt',
        data: '本次未附带封面图。\n\n请在生成投稿包前，点击「封面图」选择一张 JPG/PNG 图片（<5MB），重新生成即可把封面打进包里。\n\n番茄封面要求：竖版、建议 2:3、文件小于 5MB。可用工坊生成的《我在阳间替阴间收账》-封面.jpg（1664×2496，0.79MB）。'
      });
    }

    const proj = JSON.parse(JSON.stringify(p));
    proj.reviseBackup = null;
    files.push({ name: root + '/工程.json', data: JSON.stringify(proj, null, 2) });
    return files;
  }

  function readCover(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve(null);
      const okType = /image\/(jpeg|png)/.test(file.type);
      if (!okType) return reject(new Error('封面只支持 JPG 或 PNG 格式'));
      if (file.size > 5 * 1024 * 1024) return reject(new Error('封面超过 5MB，请压缩后再选'));
      const reader = new FileReader();
      reader.onload = () => resolve({
        data: new Uint8Array(reader.result),
        ext: /png/i.test(file.type) ? 'png' : 'jpg'
      });
      reader.onerror = () => reject(new Error('读取封面失败'));
      reader.readAsArrayBuffer(file);
    });
  }

  async function exportSubmissionPack() {
    if (busy) return;
    const p = project();
    if (!p.chapters.length) { toast('还没有章节，无法打包', true); return; }
    if (typeof SimpleZip === 'undefined') { toast('打包组件未加载，请刷新页面', true); return; }
    setBusy(true); showLoading('正在打包投稿包……');
    try {
      const cover = await readCover($('packCover').files[0]);
      const files = buildSubmissionFiles(p, cover);
      const blob = SimpleZip.makeZip(files);
      const packKind = isShort(p) ? '短故事投稿包' : '长篇投稿包';
      const name = (p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-' + packKind + '.zip';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('投稿包已生成：' + files.length + ' 个文件（约 ' + (blob.size / 1024 / 1024).toFixed(1) + ' MB）');
    } catch (e) {
      toast('打包失败：' + e.message, true);
    } finally {
      setBusy(false); hideLoading();
    }
  }

  // 去掉「第X章」前缀，只留标题正文；兼容阿拉伯/中文数字、空格与常见分隔符
  function chapterTitleOnly(value) {
    return String(value || '').trim()
      .replace(/^第\s*(?:\d+|[零〇一二三四五六七八九十百千两]+)\s*章\s*(?:[：:、.．\-—]\s*)?/, '')
      .trim();
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else fallbackCopy(text, okMsg);
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('复制失败，请手动选择文本', true); }
    document.body.removeChild(ta);
  }

  /* ---------- 设置弹窗 ---------- */
  function openSettings() {
    const s = state.settings;
    $('s-base').value = s.baseUrl; $('s-model').value = s.model; $('s-key').value = s.apiKey;
    $('s-temp').value = s.temperature; $('s-tempVal').textContent = Number(s.temperature).toFixed(2);
    $('s-stream').checked = !!s.stream;
    const match = $('s-preset').querySelectorAll('option');
    let found = false;
    match.forEach(o => { if (o.value !== 'custom' && o.value.split('|')[0] === s.baseUrl && o.value.split('|')[1] === s.model) { $('s-preset').value = o.value; found = true; } });
    if (!found) $('s-preset').value = 'custom';
    $('testResult').textContent = '';
    $('modalSettings').classList.remove('hidden');
  }
  function closeSettings() { $('modalSettings').classList.add('hidden'); }

  async function testConnection() {
    $('testResult').textContent = '正在测试……';
    try {
      const out = await callLLM('你是一个测试助手。', '只回复两个字：正常', { temperature: 0.1 });
      $('testResult').textContent = '连接正常：' + String(out).slice(0, 40);
    } catch (e) {
      $('testResult').textContent = '连接失败：' + e.message.slice(0, 120);
    }
  }

  function switchTab(name) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
    if (name === 'export') renderExport();
    if (name === 'revise') renderRevise();
    if (name === 'rules') renderRules();
    if (name === 'studio') renderStudio();
    if (name === 'world') renderWorld();
    if (name === 'review') renderReview();
    if (name === 'deck') renderDeck(project());
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    $('tabs').addEventListener('click', e => {
      const tab = e.target.closest('.tab');
      if (!tab || busy) return;
      switchTab(tab.dataset.tab);
    });

    $('btnWorldTop').addEventListener('click', () => switchTab('world'));
    $('btnWorldBaseline').addEventListener('click', () => buildWorldBaseline(project(), false));
    $('graphStyleSwitch').addEventListener('click', e => {
      const btn = e.target.closest('.graph-style-btn');
      if (!btn) return;
      state.settings.worldGraphStyle = btn.dataset.style;
      document.querySelectorAll('.graph-style-btn').forEach(b => b.classList.toggle('active', b === btn));
      saveState(); renderWorld(); toast('已切换到' + btn.textContent + '风格');
    });
    $('btnWorldRefresh').addEventListener('click', () => refreshWorld('chapter'));
    $('btnWorldRebuild').addEventListener('click', armWorldRebuild);
    $('btnWorldExportMd').addEventListener('click', () => {
      const name = (project().title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-世界观设定集.md';
      download(name, worldMarkdown()); toast('Markdown 设定集已导出');
    });
    $('btnWorldExportHtml').addEventListener('click', () => {
      const name = (project().title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-世界观设定集.html';
      download(name, worldHtml()); toast('HTML 设定集已导出');
    });
    $('btnGraphReset').addEventListener('click', () => {
      const w = project().worldIndex;
      w.graphPos = {};
      saveState(); renderWorldGraph(w); toast('人物位置已恢复自动排列');
    });

    $('panel-world').addEventListener('click', e => {
      const jump = e.target.closest('[data-jump]');
      if (jump) { if (suppressJump) return; jumpToChapter(jump.dataset.jump); return; }
      const del = e.target.closest('[data-del]');
      if (!del) return;
      const parts = del.dataset.del.split(':');
      const w = project().worldIndex;
      if (!w || !Array.isArray(w[parts[0]])) return;
      w[parts[0]] = w[parts[0]].filter(x => x.id !== parts[1]);
      saveState(); renderWorld(); toast('已从索引移除（正文未改动）');
    });
    $('btnRulesTop').addEventListener('click', () => switchTab('rules'));

    $('btnNew').addEventListener('click', () => {
      if (busy) return;
      const p = newProject();
      state.projects.unshift(p); state.activeId = p.id;
      saveState(); renderAll();
      document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'setup'));
      document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-setup'));
      toast('已新建作品');
    });

    $('btnManage').addEventListener('click', () => {
      if (busy) return;
      manageMode = !manageMode;
      renderProjects();
    });
    $('btnCancelManage').addEventListener('click', () => { manageMode = false; renderProjects(); });
    $('chkAllProjects').addEventListener('change', e => {
      document.querySelectorAll('.proj-check').forEach(chk => { chk.checked = e.target.checked; });
    });
    $('btnDeleteSelected').addEventListener('click', () => {
      const ids = [...document.querySelectorAll('.proj-check:checked')].map(el => el.dataset.id);
      if (!ids.length) { toast('请先勾选要删除的作品', true); return; }
      openDeleteConfirm(ids);
    });
    $('btnConfirmDelete').addEventListener('click', confirmDelete);
    document.querySelectorAll('[data-close-delete]').forEach(el => el.addEventListener('click', closeDeleteConfirm));

    $('btnSave').addEventListener('click', () => {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      toast('已保存到本机浏览器');
    });

    $('btnImport').addEventListener('click', () => $('fileImport').click());
    $('fileImport').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          const arr = Array.isArray(data) ? data : [data];
          arr.forEach(p => {
            if (!p.id) p.id = uid();
            if (!p.chapters) p.chapters = [];
            if (!Array.isArray(p.reviseChat)) p.reviseChat = [];
            if (typeof p.writerPrefs !== 'string') p.writerPrefs = '';
            if (typeof p.reviewReport !== 'string') p.reviewReport = '';
            if (typeof p.humanReport !== 'string') p.humanReport = '';
            if (!p.reviewMemory || typeof p.reviewMemory !== 'object' || Array.isArray(p.reviewMemory)) p.reviewMemory = emptyReviewMemory();
            if (!Array.isArray(p.reviewMemory.items)) p.reviewMemory.items = [];
            if (!Array.isArray(p.reviewMemory.selected)) p.reviewMemory.selected = [];
      if (typeof p.reviewMemory.touched !== 'boolean') p.reviewMemory.touched = false;
            const w = p.worldIndex || emptyWorldIndex();
            ['characters', 'events', 'relations', 'rules', 'factions', 'chapters'].forEach(k => {
              if (!Array.isArray(w[k])) w[k] = [];
            });
            p.worldIndex = w;
          });
          state.projects = arr.concat(state.projects);
          state.activeId = arr[0].id;
          saveState(); renderAll(); toast('导入成功：' + arr.length + ' 部作品');
        } catch (err) { toast('导入失败：不是有效的工程 JSON', true); }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    Object.keys(SETUP_FIELDS).forEach(id => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const p = project();
        let v = el.value;
        if (id === 'f-target' || id === 'f-chapters') v = Number(v) || 0;
        p[SETUP_FIELDS[id]] = v;
        if (id === 'f-channel') {
          applyChannelPreset(p, v);
          renderSetup();
        } else if (id === 'f-target' && isShort(p)) {
          p.planChapters = shortChapterCount(v);
          $('f-chapters').value = p.planChapters;
          renderShortHint();
        } else if (id === 'f-chapters' && isShort(p)) {
          renderShortHint();
        }
        p.updatedAt = Date.now();
        saveState(); renderProjects(); renderExport();
      });
    });

    $('btnGenTitle').addEventListener('click', genTitles);
    $('btnGenSynopsis').addEventListener('click', genSynopsis);
    $('btnGenOutline').addEventListener('click', genOutline);
    $('btnGenChapters').addEventListener('click', genChapters);
    $('btnAddChapter').addEventListener('click', () => {
      const p = project();
      const i = p.chapters.length + 1;
      const c = { id: uid(), title: '第' + i + '章 新章节', words: 2500, conflict: '', payoff: '', hook: '', content: '' };
      p.chapters.push(c); p.activeChapterId = c.id;
      saveState(); renderOutline(); renderWrite(); renderExport(); renderProjects();
    });

    $('btnGenChapter').addEventListener('click', () => {
      const p = project(); const i = p.chapters.findIndex(c => c.id === p.activeChapterId);
      genChapter(i < 0 ? 0 : i, false);
    });
    $('btnBatch').addEventListener('click', batchGenerate);
    $('btnPolish').addEventListener('click', polishChapter);
    $('btnContinue').addEventListener('click', continueChapter);

    $('writeChapterSelect').addEventListener('change', e => {
      const p = project(); p.activeChapterId = e.target.value; saveState(); renderWrite();
    });
    $('btnPrevChapter').addEventListener('click', () => {
      const p = project(); const i = p.chapters.findIndex(c => c.id === p.activeChapterId);
      if (i > 0) { p.activeChapterId = p.chapters[i - 1].id; saveState(); renderWrite(); }
    });
    $('btnNextChapter').addEventListener('click', () => {
      const p = project(); const i = p.chapters.findIndex(c => c.id === p.activeChapterId);
      if (i >= 0 && i < p.chapters.length - 1) { p.activeChapterId = p.chapters[i + 1].id; saveState(); renderWrite(); }
    });

    $('f-chapterTitle').addEventListener('input', e => {
      const p = project(); const c = currentChapter(p);
      if (c) { c.title = e.target.value; saveState(); renderProjects(); }
    });
    $('f-chapterOutline').addEventListener('input', e => {
      const p = project(); const c = currentChapter(p);
      if (!c) return;
      const lines = e.target.value.split('\n');
      lines.forEach(line => {
        if (line.indexOf('冲突：') === 0) c.conflict = line.slice(3);
        else if (line.indexOf('爽点：') === 0) c.payoff = line.slice(3);
        else if (line.indexOf('钩子：') === 0) c.hook = line.slice(3);
      });
      saveState();
    });
    $('f-chapterWords').addEventListener('input', e => {
      const p = project(); const c = currentChapter(p);
      if (c) { c.words = Number(e.target.value) || 2500; saveState(); }
    });
    $('f-content').addEventListener('input', e => {
      const p = project(); const c = currentChapter(p);
      if (c) { c.content = e.target.value; saveState(); renderCheckBar(); renderExport(); renderProjects(); }
    });

    $('btnExportProject').addEventListener('click', exportProject);
    $('btnExportBook').addEventListener('click', exportBook);
    $('btnExportDetect').addEventListener('click', exportDetectPack);
    $('btnExportDetect2').addEventListener('click', exportDetectPack);
    $('btnExportDetectDocx').addEventListener('click', exportDetectDocxPack);
    $('btnDeskReset').addEventListener('click', () => {
      const p = project();
      if (!p.chapters.length) { toast('还没有章节', true); return; }
      const desk = loadDesk();
      delete desk[deskSignature(p, detectChunks(p))];
      saveDesk(desk); renderDesk(); toast('本作品送检进度已重置');
    });
    $('deskList').addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const item = btn.closest('.desk-item');
      if (!item) return;
      const i = Number(item.getAttribute('data-i'));
      const p = project();
      const chunks = detectChunks(p);
      const c = chunks[i];
      if (!c) return;
      if (btn.getAttribute('data-act') === 'copyopen') {
        copyText(c.text, '第' + pad3(i + 1) + '段已复制，正在打开朱雀检测页');
        window.open('https://matrix.tencent.com/ai-detect/', '_blank');
      } else {
        const sig = deskSignature(p, chunks);
        const desk = loadDesk();
        const done = Array.isArray(desk[sig]) ? desk[sig] : [];
        const at = done.indexOf(i);
        if (at >= 0) done.splice(at, 1); else done.push(i);
        desk[sig] = done; saveDesk(desk); renderDesk();
      }
    });
    $('btnCopyDetect').addEventListener('click', () => {
      const p = project();
      if (!p.chapters.length) { toast('还没有章节，无法复制', true); return; }
      copyText(detectPlainText(p), '检测版全文已复制，可直接粘贴到朱雀检测页');
    });
    $('btnOpenDetect').addEventListener('click', () => window.open('https://matrix.tencent.com/ai-detect/', '_blank'));
    $('btnExportPack').addEventListener('click', exportSubmissionPack);
    $('btnExportPack2').addEventListener('click', exportSubmissionPack);
    $('packCover').addEventListener('change', e => {
      const f = e.target.files[0];
      $('packCoverHint').textContent = f
        ? '已选：' + f.name + '（' + (f.size / 1024 / 1024).toFixed(2) + ' MB）'
        : '未选封面时，包内会放「封面说明.txt」提示你手动制作/上传';
    });
    $('btnReviseSend').addEventListener('click', applyRevision);
    $('btnReviseUndo').addEventListener('click', undoRevision);
    $('btnHumanizeRun').addEventListener('click', runHumanize);
    $('btnHumanizeApply').addEventListener('click', applyHumanize);
    $('btnHumanizeCopy').addEventListener('click', () => {
      const d = state.humanizeDraft;
      if (!d) { toast('请先生成改写版', true); return; }
      copyText(d.rewritten, '改写版已复制');
    });
    $('btnHumanizeExport').addEventListener('click', exportHumanizeCompare);
    $('btnHumanizeUndo').addEventListener('click', undoHumanize);
    $('f-reviseInstruction').addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') applyRevision();
    });
    $('f-reviseScope').addEventListener('change', renderRevise);
    $('reviseQuick').addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $('f-reviseInstruction').value = chip.dataset.cmd;
      $('f-reviseInstruction').focus();
    });
    $('btnCopyChapter').addEventListener('click', () => {
      const p = project(); const c = currentChapter(p);
      if (!c || !c.content) { toast('当前章节没有正文', true); return; }
      copyText(c.title + '\n\n' + c.content, '本章已复制（含标题）');
    });
    $('btnCopyBody').addEventListener('click', () => {
      const body = $('f-content').value;
      if (!body.trim()) { toast('当前章节没有正文可复制', true); return; }
      copyText(body, '本章正文已复制（不含标题，可直接粘贴到番茄正文框）');
    });
    $('btnCopyTitle').addEventListener('click', () => {
      const title = chapterTitleOnly($('f-chapterTitle').value);
      if (!title) { toast('当前章节只有章号，没有标题可复制', true); return; }
      copyText(title, '已复制标题（不含章号），可直接粘贴到番茄标题框');
    });
    $('btnSavePrefs').addEventListener('click', savePrefs);
    $('btnClearPrefs').addEventListener('click', () => { $('f-writerPrefs').value = ''; savePrefs(); });
    $('btnReviewChapter').addEventListener('click', () => runReview('chapter'));
    $('btnReviewBook').addEventListener('click', () => runReview('book'));
    $('btnReviewRange').addEventListener('click', () => runReview('range'));
    if ($('f-reviewFrom')) $('f-reviewFrom').addEventListener('change', () => renderReviewMemory(project()));
    if ($('f-reviewTo')) $('f-reviewTo').addEventListener('change', () => renderReviewMemory(project()));
    if ($('btnImportReviewMemory')) $('btnImportReviewMemory').addEventListener('click', () => {
      const p = project();
      const from = parseInt(window.prompt('这段旧报告覆盖的起始章号：', '1'), 10);
      if (!Number.isFinite(from) || from < 1) return;
      const to = parseInt(window.prompt('结束章号：', String(Math.min(p.chapters.length, from + 99))), 10);
      if (!Number.isFinite(to) || to < from || to > p.chapters.length) { toast('章号无效', true); return; }
      const text = window.prompt('粘贴该次完整审稿报告（可只粘贴报告正文）：');
      if (!text || !text.trim()) return;
      saveReviewMemory(p, from, to, text.trim(), p.chapters.slice(from - 1, to));
      renderReviewMemory(p); saveState();
      toast('已导入第 ' + from + '—' + to + ' 章历史报告，可勾选承接');
    });
    if ($('btnClearReviewMemory')) $('btnClearReviewMemory').addEventListener('click', () => {
      if (!window.confirm('清空本项目的全部看稿记忆？报告正文不会被删除。')) return;
      const p = project();
      p.reviewMemory = emptyReviewMemory();
      saveState(); renderReviewMemory(p); toast('看稿记忆已清空');
    });
    $('btnHumanCheck').addEventListener('click', humanCheck);
    $('btnCopyReport').addEventListener('click', () => {
      const text = $('reviewReport').textContent.trim();
      if (!text || text.indexOf('还没有看稿报告') === 0) { toast('还没有可复制的报告', true); return; }
      copyText(text, '看稿报告已复制');
    });
    $('btnExportInfo').addEventListener('click', () => copyText(infoCard(project()), '投稿信息卡已复制'));
    $('btnCopyPitch').addEventListener('click', () => copyText(submissionPitch(project()), '投稿文案已复制，可直接粘贴到后台或邮件'));

    // ⑨ 复盘迭代
    $('btnLoopSave').addEventListener('click', () => snapshotVersion(project(), $('f-verNote').value.trim() || '手动存版', false));
    $('btnLoopAI').addEventListener('click', aiLoopReview);
    $('btnLoopExport').addEventListener('click', exportLoopReport);
    $('btnLoopCopy').addEventListener('click', () => copyText(loopReportText(project()), '复盘报告已复制'));

    // ⑩ 拆书重组
    $('btnDeckPick').addEventListener('click', () => $('deckFile').click());
    $('deckFile').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) { toast('TXT 文件超过 8MB，请先截取需要拆的部分', true); e.target.value = ''; return; }
      const reader = new FileReader();
      reader.onload = () => {
        deckRawText = String(reader.result || '');
        const p = project();
        p.deckBook.sourceName = file.name;
        p.deckBook.chars = deckRawText.length;
        saveState();
        updateDeckMeta(p);
        toast('已载入《' + file.name + '》，可点「AI 拆书」');
      };
      reader.onerror = () => toast('文件读取失败', true);
      reader.readAsText(file, 'utf-8');
    });
    $('deckPaste').addEventListener('input', () => updateDeckMeta(project()));
    $('f-deckKind').addEventListener('change', e => { project().deckBook.kind = e.target.value; saveState(); });
    $('btnDeckAnalyze').addEventListener('click', runDeckAnalyze);
    $('btnDeckPlan').addEventListener('click', runDeckPlan);
    $('btnDeckPlanApply').addEventListener('click', applyDeckPlan);
    $('btnDeckPlanCopy').addEventListener('click', () => copyText(project().deckBook.plan || '（尚未生成重组章纲）', '重组章纲已复制'));
    $('btnDeckCopy').addEventListener('click', () => copyText(deckReportText(project()), '拆书报告已复制'));
    $('btnDeckExport').addEventListener('click', () => {
      const p = project();
      download((p.title || '未命名作品').replace(/[\\/:*?"<>|]/g, '') + '-拆书报告.txt', deckReportText(p));
      toast('拆书报告已导出');
    });
    $('btnDeckReset').addEventListener('click', () => {
      if (!confirm('清空拆书结果与重组章纲？已写入第②页的章纲不会被删除。')) return;
      const p = project();
      p.deckBook = emptyDeckBook();
      deckRawText = '';
      $('deckPaste').value = '';
      $('deckFile').value = '';
      saveState(); renderDeck(p);
      toast('拆书数据已清空');
    });
    $('btnForeAdd').addEventListener('click', addForeshadow);
    $('f-foreName').addEventListener('keydown', e => { if (e.key === 'Enter') addForeshadow(); });
    $('foreList').addEventListener('input', e => {
      const el = e.target.closest('[data-id][data-field]');
      if (!el) return;
      let v = el.value;
      if (el.dataset.field === 'planPayCh' || el.dataset.field === 'payCh') v = Math.max(0, Number(v) || 0);
      updateForeshadow(el.dataset.id, el.dataset.field, v);
    });
    $('foreList').addEventListener('change', e => {
      const el = e.target.closest('[data-id][data-field="status"]');
      if (!el) return;
      updateForeshadow(el.dataset.id, 'status', el.value);
      renderReview();
    });
    $('foreList').addEventListener('click', e => {
      const btn = e.target.closest('.fore-del');
      if (btn) removeForeshadow(btn.dataset.id);
    });
    $('versionList').addEventListener('click', e => {
      const r = e.target.closest('.ver-restore'); const d = e.target.closest('.ver-del');
      if (r) restoreVersion(Number(r.dataset.idx));
      else if (d) deleteVersion(Number(d.dataset.idx));
    });
    $('copySynopsis').addEventListener('click', () => copyText($('synopsisText').textContent, '简介已复制'));
    $('copyTitles').addEventListener('click', () => copyText($('titleText').textContent, '书名候选已复制'));

    $('btnSettings').addEventListener('click', openSettings);
    document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeSettings));
    $('s-preset').addEventListener('change', e => {
      if (e.target.value === 'custom') return;
      const parts = e.target.value.split('|');
      $('s-base').value = parts[0]; $('s-model').value = parts[1];
    });
    $('s-temp').addEventListener('input', e => { $('s-tempVal').textContent = Number(e.target.value).toFixed(2); });
    $('btnTest').addEventListener('click', testConnection);
    $('btnSaveSettings').addEventListener('click', () => {
      state.settings = Object.assign({}, state.settings, {
        baseUrl: $('s-base').value.trim() || defaultSettings.baseUrl,
        model: $('s-model').value.trim() || defaultSettings.model,
        apiKey: $('s-key').value.trim(),
        temperature: Number($('s-temp').value),
        stream: $('s-stream').checked
      });
      saveState();
      closeSettings(); toast('API 设置已保存');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeSettings(); closeDeleteConfirm(); }
    });
  }

  // 供浏览器控制台与本地自检使用，不改动原有流程
  window.FanqieShort = {
    isShort: isShort, shortTierLabel: shortTierLabel, shortChapterCount: shortChapterCount,
    shortWritingMode: shortWritingMode, applyChannelPreset: applyChannelPreset,
    packTags: packTags, submissionPitch: submissionPitch, submissionSteps: submissionSteps,
    submissionManifestText: submissionManifestText, buildSubmissionFiles: buildSubmissionFiles,
    infoCard: infoCard, SHORT_WORD_MIN: SHORT_WORD_MIN, SHORT_ULTRA_MAX: SHORT_ULTRA_MAX,
    SHORT_WORD_MAX: SHORT_WORD_MAX, SHORT_SINGLE_MAX: SHORT_SINGLE_MAX,
    detectPlainText: detectPlainText, detectChunks: detectChunks, buildDetectFiles: buildDetectFiles,
    exportDetectPack: exportDetectPack, DETECT_MAX: DETECT_MAX, DETECT_MIN: DETECT_MIN,
    exportDetectDocxPack: exportDetectDocxPack, deskSignature: deskSignature,
    loadDesk: loadDesk, DESK_KEY: DESK_KEY,
    runHumanize: runHumanize, applyHumanize: applyHumanize, undoHumanize: undoHumanize,
    replaceHumanized: replaceHumanized, renderHumanize: renderHumanize,
    loopCheck: loopCheck, loopReportText: loopReportText, snapshotVersion: snapshotVersion,
    restoreVersion: restoreVersion, renderReview: renderReview, addForeshadow: addForeshadow,
    setHumanizeDraft: function (source, rewritten, pasted, chapterId) {
      const c = currentChapter(project());
      state.humanizeDraft = { chapterId: chapterId || (c && c.id), source: source, rewritten: rewritten, pasted: !!pasted, at: Date.now() };
      $('humanizeResult').textContent = rewritten;
      $('btnHumanizeApply').disabled = false;
      $('btnHumanizeCopy').disabled = false;
      $('btnHumanizeExport').disabled = false;
    }
  };

  bind();
  renderAll();
  renderRules();
  initStorage();
})();
