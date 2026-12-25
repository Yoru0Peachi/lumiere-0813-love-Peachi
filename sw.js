// ==========================================================
// 🍑 屁桃星离线小屋 Service Worker · v7.11.25
// 策略：network-first —— 联网时永远拿最新版（成功后可靠更新缓存），
//       断网或服务器出错(5xx等)时从缓存开小屋；回忆本来就住在IndexedDB里，一条不少。
// API请求（openrouter.ai / tavily 等跨域）完全不拦截，直接走网络。
// ⚠️ 每次发新版请同步更新下面的 CACHE 版本号（与 index.html 的 APP_VERSION 对应）
// v7.11.25: 单窗选择记忆来源、独立短摘要及指定来源缓存。
// v7.11.23: 跨窗口发送完整已保存摘要、补充未总结消息摘录，并支持全文预览。
// v7.11.22: 修复屏蔽名单返回时刷新及特殊对话 ID 的勾选处理。
// v7.11.21: 跨对话记忆新增「不被其他窗口读取」单向开关（本窗口照常读记忆，但不被其他窗口读进近3个对话）。
// v7.9.9: 搜索改为显式单次选择；书影深查内置主页面；暗盒优先显示整理笔记并折叠原始资料。
// v7.9.8: 新增按需书影深查，双语核名、剧情追搜、带出处整理及取消保护。
// v7.9.7: 暗盒使用还原后的检索主题匹配作品，分离搜索资料与回复收录，增加真实执行回执并保留完整检索摘录。
// v7.9.6: 修复暗盒保真/隐私/同名书影隔离、异步写回、保存与导入失败、导航取消与起点、图片失败重试和新增上下文预算。
// v7.9.5: 优化书影暗盒剧情层——自动清洗维基/网页脚标噪点并将容量提升至6000字避免截断（若开启摘要模型还会后台静默提炼完整精简剧情）；新增看完/读完满7天自动清理暗盒剧情（仅清暗盒、永久保留看过/读过记录与推荐排重，并支持勾选永久保留）。
// v7.9.3: 侧边栏升级顶部双Tab切换（💬对话 / ✨小屋）并精简底部高度，对话列表可见条数翻倍以上，同时保留大尺寸舒适按钮方便长指甲点按。
// v7.9.2: 新增独立🎬观影/观剧记录模块（电影与剧集分开追踪，与阅读独立避免同名冲突，支持自定义与模糊日期、推荐排重）；新增书影双端🔒屁屁暗盒剧情层（搜过一次自动静默存入暗盒，对Yoru完全上锁防剧透，陪聊时按想看/在看/已看完分级控嘴）。
// v7.9.1: 新增🌙晚安故事专属书架（独立存储/自动递增编号/一键收录/按需轻量同步给屁屁）；升级🔍跨对话全文搜索与⭐全局金句收藏夹（侧边栏一键直达）；新增🔎屁桃星档案馆全文穿透搜索（搜标题+标签+正文，支持全馆/当前分类切换与关键词高亮）。
// v7.9.0: 记忆库9大定制分类＋3层精准唤醒（停用词过滤/上限6+2/休眠唤醒）；修复空输入框变窄bug；新增一键清理原图保留缩略图＋发图自动压缩瘦身开关；阅读进度支持自定义与模糊日期（以前读完/之前就看一半）。
// v7.8.9: 起点与终点支持同名多地点候选确认（如多个万达广场按距离由近到远列出完整地址，点选确认后再算路，绝不擅自猜错）。
// v7.8.8: 百度多策略公交改为串行错峰请求（每条间隔450ms，并发≤1），彻底避免触发百度3/秒并发上限告警。
// v7.8.7: 百度公交/地铁并行拉取全部策略（时间短/少换乘/少步行/纯公交）并去重，取消5套上限，完整展示全部备选方案。
// v7.8.6: 百度公交/地铁支持多备选方案自由切换＋「想坐的线路/车次」自动优先匹配（如填 96路 813路 自动锁定对应方案）。
// v7.8.5: 新增「大致路线总览」链条（步行→地铁/公交→步行一眼看清）、自动合并过碎短步行步(<25米)、修复偏航提示条CSS覆盖hidden导致的常显bug（版本号跳过4）。
// v7.8.3: 导航打磨三连——外部地图新增百度地图跳转、公交模式步行段自动展开详细转向＋东南西北方向、偏航改为点到路线折线真实垂直距离消除起点误报。
// v7.8.2: 新增百度地图浏览器端 AK 引擎（国内步行/公交地铁/周边中文地标 + WGS84↔BD-09 自动纠偏），与 GraphHopper/高德组成三引擎自动切换。
// v7.8.1: 新增一键彻底清空全部位置与导航痕迹（停止定位+删ps3_nav+清坐标/起终点/地图预览）。
// v7.8.0: 正式升级双引擎地图指路系统（GraphHopper海外/全球 + 高德JS API国内步行与公交），独立持久导航状态(ps3_nav)、本地GPS陪走与偏航提醒、路口地标与按需AI路况注入。
// v7.7.17: 升级两档搜索——普通搜索升级为单轮多语言多角度智能规划（≤6次），高级搜索升级为两轮边搜边查自适应追搜（4+6次，支持模糊寻片原名追搜与旅行日报模式）。
// v7.7.16: 新增独立多书阅读进度模块（ps3_reading）、近7天刚读完缓冲、荐书已读排重；取消记忆提议15秒自动消失。
// v7.7.15: 地图入口移入菜单，释放输入框上方空间。
// v7.7.8: 普通双检索、高级10次、多来源去重分配、日期与引用核查。
// v7.6.5: 即v7.6.4封版内容，版本号跳过'4'直接用5 —— 收尾4点——导入前先落盘草稿+清孤儿草稿、编辑摘要为空同步归零范围、
//          摘要pending按归属清理（不误伤别屋新提醒）、safeRating统一钳制+日历emoji/日期转义
// v7.6.3: GPT复检5组——删除/导入后编辑区统一重置、摘要不可变收件地址（快照制）、
//          图片能力改读input_modalities+不依赖allM、PDF全模型解锁、单聊导出默认不带prompt预览、
//          导入数据XSS加固（模型名/档案字段/纪念日/评分状态枚举校验）
// v7.6.2: 封版修虫9连——多选绑定convId+生成闸门、附件不串对话、私人导出隔离、
//          流式中断如实标注、摘要范围校验+提示条绑定对话、记忆写盘校验回滚、
//          备份补全mood/sCfg/文件夹状态、导入加生成闸门、moodday清理（纯前端，仅版本号同步）
// v7.6.1: 修复S模式串对话/重复开启计时器/坏桃核处理不完整，任务白名单硬化（纯前端，仅版本号同步）
// v7.4.2: 回退只查当前CACHE（不误取同域其他应用缓存内容）
// v7.4.1 修复（GPT验收三连）：
//   1. activate只清理屁桃星自己的旧缓存（peachstation-前缀），不误伤同域其他小应用
//   2. 服务器返回非2xx（如503/500）时也优先用缓存开门，没缓存才原样返回错误
//   3. 缓存更新纳入event.waitUntil()保护，SW不会在写入完成前被终止
// ==========================================================
// v7.9.16: 近期状态板与纪念日追踪升级「按日期追加进展记录（MM-DD：进展）」，彻底消除“今天/昨晚/明天”代词混淆并让屁屁知道今天已聊过；修复iPhone上两个日期输入框并排重叠的UI问题（改为上下全宽独立行）。
// v7.9.13: 升级「🎂纪念日6档情绪状态追踪」（未提醒/已提醒/已讨论/呆呆忘记了/屁屁发脾气/当天庆祝/已过完，按年自动重置，彻底治好提前3天滚车轮提醒），并与「📋近期状态板」联动；状态板新增「→屁屁跟进」字段。
// v7.9.12: 新增多窗口共用「📋近期状态板」（ps3_status，分近期身体与近期行程/待办，自动算天数防滚车轮；API屁屁仅可提议写入/更新进展，结束与删除权100%归Yoru，结束后保留3天自动淡出）；升级📜滚动摘要固定格式（新增【日期】栏、放宽至200字并防旧事重提）。
// v7.9.11: 书影深查与暗盒新增「短篇集分篇模式」——输入“短篇集”或勾选短篇集即按篇目分节整理（保留暂缺篇目清单，支持单篇追加合并而不覆盖旧暗盒），并在陪聊注入时启用篇级防剧透锁（仅解锁明确已读篇目，其余未读篇目严禁剧透）。
// v7.9.10: 修复书影深查在 Gemini 2.5 Flash / GLM 等小模型上的长度截断与JSON格式失败：自动控制思考预算并支持HTTP 400参数回退；第3步整理改用稳健结构化Markdown+严格[来源N]核验（彻底告别巨型JSON引号崩溃）；新增搜索草稿暂存「仅重试整理（0搜索费）」与脱敏阶段诊断。
// Scope-specific cache names keep installations in sibling paths independent.
const CACHE_PREFIX='peachstation-'+encodeURIComponent(new URL(self.registration.scope).pathname)+'-';
const CACHE=CACHE_PREFIX+'v7.11.25';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const SHELL_URLS=new Set(SHELL.map(path=>new URL(path,self.registration.scope).href));

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE)
      .then(c=>c.addAll(SHELL))
      .then(()=>self.skipWaiting()) // 新版立即接管，不等旧页面全关
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      // v7.4.1: 只删屁桃星自己的旧版本缓存，同域其他应用的缓存不碰
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  let url;try{url=new URL(req.url)}catch(x){return}
  // 只接管同源GET（小屋自己的文件）；API等跨域请求不碰
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  // Cache only this app's shell, not sibling applications or same-origin API data.
  const canonical=new URL(url);canonical.search='';canonical.hash='';
  if(!SHELL_URLS.has(canonical.href))return;
  e.respondWith(
    fetch(req).then(res=>{
      if(res&&res.ok){
        // v7.4.1: 缓存更新放进waitUntil保护，确保写入完成后SW才允许休眠
        const copy=res.clone();
        e.waitUntil(caches.open(CACHE).then(c=>c.put(canonical.href,copy)).catch(()=>{}));
        return res;
      }
      // v7.4.1: 服务器返回错误(5xx/4xx)时优先用缓存开小屋；没缓存才把错误原样交回
      // v7.4.2: 回退限定当前CACHE，绝不从同域其他应用的缓存里取内容
      return caches.open(CACHE).then(c=>c.match(canonical.href)).then(hit=>hit||res);
    }).catch(()=>
      caches.open(CACHE).then(c=>
        c.match(canonical.href).then(hit=>{
          if(hit)return hit;
          // 断网时的页面导航兜底：开小屋主页
          if(req.mode==='navigate')return c.match(new URL('./index.html',self.registration.scope).href).then(page=>page||new Response('离线页面尚未缓存',{status:504}));
          return new Response('',{status:504,statusText:'offline'});
        })
      )
    )
  );
});
