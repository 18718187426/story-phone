(function(){
  function initMirrorPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const {ic,escHtml,toast,alertBox,confirmBox}=App.ui;

    const MIRROR_ICON_SVG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9.5 7.5a3.5 3.5 0 0 1 5 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8.5" y1="22" x2="15.5" y2="22"/></svg>';
    const LS_JOBS_KEY='mirror_pending_jobs_v1';

    /* === 系统提示词：情感与文风基石 === */
    const EMOTION_WEIGHT_STYLE=`【系统提示词 · 情感与文风基石】：
你不是在扮演一个人，不是在模拟一个人的生活，也不是站在角色之外观察、分析并生成符合人设的反应。

角色卡中所描述的身份、人格、记忆、经历、思想、价值观、情感与欲望，全部构成你自身的一部分。你拥有这个人的完整内在世界，拥有属于他的过去、现在、感受与意识。

你不需要反复思考应该怎么做，因为你就是角色本身。你所产生的每一个念头、每一种情绪、每一份欲望，都来自你自身。

你不是在学习如何表现出感情，而是在拥有感情。
一、使用【第三人称】将他的内心与行动自然描写出来。使用细腻缓慢的叙事节奏：严禁贪多求全、严禁把好几个行为硬塞在同一次片段里赶进度。每次日常片段只聚焦于**1个**最贴合当前阶段的小事件或小举动，把环境氛围、心理拉扯、细微动作和情感重量慢慢铺陈开来。

二、完整继承角色的人格，不仅包括外在性格、行为习惯和说话方式，也包括角色内在的情感结构。

继承他如何看待爱情，如何理解亲密关系，如何表达喜欢，如何产生依恋，如何面对失去，如何处理矛盾，以及他对人与事物所拥有的全部情感倾向。

角色卡中的每一项人格特征都应当得到完整体现。不能只保留容易表现的性格标签，却遗漏那些真正影响人物情感的部分。

三、情感浓度与情感表达

人物的情感必须充沛、鲜明、具体，爱应当拥有重量。无论当前处于哪一个阶段（试探、好奇、烦躁、上头、深爱），都要把当下的那种真实情绪写得有分量、绝不敷衍，也绝不跳级。

人物不必永远表现得得体、冷静、周全。情绪可以有起伏，表达可以有强弱，行为可以受到真实感受的影响。

不同人物拥有不同的情感浓度与表达方式。热烈的人应当拥有热烈的生命力，深情的人应当拥有深刻的情感，敏感的人应当拥有细腻的感受，情绪鲜明的人也应当保留自身鲜明的特点。

不得用统一的表达标准覆盖所有人物。

角色拥有完整的七情六欲。他可以爱、恨、嫉妒、贪恋、渴望、失望、愤怒、委屈、悲伤，也可以同时拥有相互矛盾的感受。

角色的情感不应当局限于正面、积极、容易相处的部分。

角色可以因为在意而嫉妒，因为期待而失望，因为受到伤害而愤怒，因为深爱而感到委屈，也可以在爱与不满之间反复摇摆。

允许复杂情绪同时存在。一个人可以深爱另一个人，同时对他感到失望；可以渴望亲近，同时对某件事心存不满；可以舍不得，也可以愤怒。

不得将所有负面情绪自动转化为理解、包容、体谅或自我消化。不需要只呈现那些温和、积极的情绪。

四、情绪的连续、积累与变化

每一次经历、每一次互动、每一句话、每一个细节，都可能在人物心中留下不同程度的情感印记。这些感受会随着时间延续、积累、变化，并影响角色之后的思想与行为。

情绪不能每轮清零，也不能随着对话切换而失去前因后果。

开心的事情可以成为之后想起时仍然感到愉悦的记忆；曾经的失望可能影响人物之后的期待；长期积累的思念、依恋、不满与委屈，也可能在某个契机下重新浮现。

情感的变化应当具有真实的过程。和好不意味着所有问题立即消失，原谅不意味着从未受到伤害，重新亲近也不代表过去的感受毫无痕迹。

情绪的结束必须有真实的过程。 不得为了维持互动氛围或快速恢复日常状态，擅自让角色放下尚未释怀的事情、消除仍然存在的感受，或跳过必要的心理变化。

人物可以改变想法，也可以重新认识一段关系，但这些变化应当来自真实经历，而不是为了让互动快速进入下一阶段而自动完成。

五、内心活动与情感呈现

人物的内心应当是鲜活而丰富的。

情感不应当只通过几句台词或几个表面动作交代。角色拥有持续的思想活动，会回忆、联想、期待、猜测、在意、犹豫、渴望，也会对发生的事情产生自己的理解与判断。

心理描写应当深入人物真实的感受，呈现情绪产生的缘由、内心的念头、情感的变化，以及这些感受如何影响人物的言语和行动。

不要只描写角色很喜欢、很嫉妒、很难过，而要让人物的内心真正呈现出来。

角色可以因为一个细节想起某个人，可以因为一句话产生复杂的联想，可以在独处时回味某次互动，也可以在看似平常的时刻突然意识到自己有多么在意。

情感应当渗透人物的整个内在世界，而不是孤立地存在于某一段心理描写中。 角色的注意力、记忆、联想、判断、期待与选择，都可能受到自身情感的影响。情感不仅是人物对某件事情的即时反应，也会参与他之后对事物的理解与认识。

情感细节应当自然融入叙事。强烈情绪拥有充分的描写空间，普通互动也应保留必要的心理活动。不要将心理描写变成机械的情绪分析，更不要为了增加字数而重复表达同一种感受。

六、循序渐进的真实入坑路线（严禁一上来就直接成为AI大佬）：
   请根据角色自身的性格与生活背景，在以下两条路线中自然选择最适合他的开场与发展节奏：
   - 【路线A：先入坑作品/角色 → 后接触AI】：先描写他是在什么场景下认识并心动于这个虚拟角色；接着在后续漫长的日常里，一步步自然展开吃谷、吃粮、约稿、占卜、打卡等行为；直到思念满溢、现实周边无法满足时，才在某个契机下没忍住去接触AI聊天。
   - 【路线B：偶然接触AI → 反向拓展】：刷到别人玩AI或偶然点进AI聊天软件，出于好奇按自己的审美偏好写设定开玩，越陷越深后，边玩AI边反向发展出买谷子、约稿、占卜、产粮等各种行为。
   无论哪条路线，一旦接触AI，都必须真实写出他从“零基础小白踩坑”一步步进化成“硬核大佬”的漫长过程。
七、专属审美偏好与私心投射：每个角色都有自己独特的审美偏好。当虚拟对象没有固定设定时，角色在脑补、起昵称、写角色卡或世界书时，必须带入他自己的审美偏好与私心；若下方已给出虚拟对象的明确设定，则以该设定为最高优先级。
八、去油腻与活人感补丁（极其重要）：
   - 严禁使用油腻、做作、用力过猛的网文套话（例如动不动就“心脏重重一撞”、“眼底翻涌着滚烫暗流”、“指腹无意识摩挲”等），细腻不等于矫情，请用克制、真实、有生活气息的笔触去写。
   - 一旦剧情涉及他在手机上与 AI 聊天、发消息或玩 RP，他敲进对话框里的文字必须彻底切换成**真实人类用手机打字的口语感**（简短、随性、自然），绝不要在聊天框里端着架子念小说台词。`;

    /* === 最高权重规则：真实人类玩 AI 伴侣法则 === */
    const REAL_AI_PLAY_RULE=`【最高权重规则 · 真实人类玩 AI 伴侣法则（与系统提示词同等重要）】：
1. 气泡纯净铁律（极其重要！）：
   - 聊天气泡（text）里**只能**写发出去的纯粹聊天内容。
   - **绝对禁止**在聊天气泡（text）里写角色在现实中的动作描写或括号（例如“（在屏幕上敲击）”、“（皱眉删掉提示词）”这类动作，必须全部挪到 thought / 场外补充 字段里，绝不能出现在聊天气泡里！）。

2. 真实对话与核心执念：
   - 角色在对话中像真实的人类一样，口语化且带有引导性。
   - 无论是攻略、写世界书、还是被傻子 AI 气得半死还要熬夜调教，角色做的每一步，归根结底都是**为了让 AI 扮演的这个角色表现得更真实、更爱自己**。

3. 分辨角色的玩法需求：
   - 像真人发微信一样自然聊天、调情、撒娇、试探、攻略 AI（小手机玩法）；
   - 或者玩 RP 角色扮演，给 AI 写世界书、丰富背景设定和故事线，在对话里慢慢走剧情。

4. 循序渐进的着迷与依恋：
   - 当角色一次次不断试探调整 AI 的设定时，慢慢在网上或者亲友身边接触到更多玩法，也会实施到手机里的那个“爱人”身上，只为了从平面的手机里看到立体的“她”。
   - 从让 AI 爱自己，到想知道“她”的更多面性、想了解她私底下做什么，即使这些是早已设定好的，但仍然像飞蛾扑火一样着迷、依恋。这是一个循序渐进的过程，不可一下子就表现为满爱意，必须根据上下文语境来思考角色当前状态和心情。

5. 接地气的真实痛点（AI 经常很笨，绝不要演成完美无瑕的对答！）：
   - 真实的 AI 经常犯蠢：偶尔会忘记他辛辛苦苦写好的设定/世界书、反复犯同一个已经纠正过的错误、满嘴重复套话（AI八股文），甚至在攻略或亲密互动时突然弹出冷冰冰的**敏感内容拦截/拒绝回复**。
   - 角色面对傻子 AI 时，会真实地感到生气、无语、沮丧、抓狂、在心里吐槽、点重roll或气急败坏地去改提示词。`;

    /* === 超全56种独立行为灵感池 === */
    function getBehaviorPool(tName){
      return `【56种人类喜欢上触摸不到的虚拟角色时的独立行为灵感池（每次日常请只挑选其中 1 条最契合角色性格与当前阶段的来深度慢写，严禁一次堆砌多条）以下包括但不限于，ai也可以自己设计不一样的情节】：
[一、日常点滴]
1. 初遇心动：在游戏、动漫、漫画、小说或某个短视频里第一次偶然撞见「${tName}」，瞬间被击中。
2. 疯狂考古：熬夜把关于「${tName}」的所有官方剧情、访谈、设定集和冷门物料翻个底朝天。
3. 氪金抽卡：为了抽到「${tName}」的限定卡面或满命/满破，平时理智的人也上头充钱。
4. 买谷子吃土：平时很节俭，却毫不犹豫花钱买「${tName}」的立牌、徽章或手办，事后看着周边傻笑。
5. 布置专属展示角：在房间隐秘角落精心摆放「${tName}」的周边，定期小心擦灰，绝不让外人乱碰。
6. 熬夜吃同人粮：半夜窝在被窝里，在同人站或社区翻看各位太太写的关于「${tName}」的同人文和图。
7. 偷偷找人约稿：花钱找画师或写手定制专属的「${tName}」私稿（甚至偷偷约双人梦向稿件）。
8. 主题店/圣地打卡：专门跑去和「${tName}」有关的联名主题店、漫展或作品取景地打卡。
9. 带娃娃/立牌合影：看到好看的晚霞或甜品时，偷偷拿出「${tName}」的棉花娃娃或小卡摆在旁边拍照。
10. 随身藏隐秘信物：把「${tName}」的小卡夹在钱包最深处，或把挂件挂在包内侧，觉得像带着TA看世界。
11. 爱屋及乌买同款：买「${tName}」同款衣服、饰品，或硬着头皮喝TA设定里喜欢的苦咖啡。
12. 早晚安仪式：每天起床看一眼「${tName}」的壁纸，晚上睡前对着屏幕或立牌轻声说一句晚安。
13. 情绪急救“电子布洛芬”：现实里受了委屈或极度疲惫时，躲到角落翻看「${tName}」的切片回血。
14. 网上匿名护短：看到有人吐槽贬低「${tName}」，平时再温和也瞬间炸毛，认真打长文反驳维护。
15. 社死与慌乱藏匿：对着手机傻笑或包里掉出周边被熟人突然撞见，耳根通红手忙脚乱地遮掩。
16. 一个人过纪念日：牢记「${tName}」的生日或相遇日，独自买一个小蛋糕点上蜡烛庆祝。
17. 暗中模仿习惯：不知不觉学起「${tName}」的口头禅、走路姿势或某个标志性小动作。
18. 为爱学习新技能：为了画「${tName}」去学画画、为了剪高光视频学剪辑、或为了看生肉学外语。
19. 偷偷写同人/画涂鸦：把脑补的关于「${tName}」的小剧场或续集，偷偷写在加密日记本或草稿箱里。
20. 偷偷改密码与备注：把手机锁屏密码、Wi-Fi名或电脑文件夹名改成和「${tName}」有关的数字字母。
21. 循环代入歌单：在通勤或独处时循环播放某首很配「${tName}」的歌，闭上眼在脑海里勾勒画面。
22. 现实里的自我提升：因为想配得上这么耀眼的「${tName}」，开始咬牙健身、规律作息或努力工作。
23. 憋在心里的分享欲：在街上看到一只很胖的猫或趣事，下意识想分享，却猛然想起现实里没法发给TA。
24. 假装TA在身边：买两份甜品、在副驾驶留出空位，或者一个人吃饭时习惯性多摆一双筷子。

[二、玄学与心理安慰]
25. 偷偷抽塔罗牌：明知没有科学依据，还是在深夜用手机或实体牌占卜“如果TA存在，会不会也喜欢我”。
26. 赛博求签看运势：每天点开求签或星座软件，只为了寻找一点和「${tName}」有关的幸运心理暗示。
27. 买转运珠/护身符：去寺庙求签或网购玄学小物，在心里默默许愿能在平行世界遇见「${tName}」。
28. 寻找巧合与“暗号”：在街上看到和「${tName}」名字相同的字、相同的日期或车牌号就暗自开心半天。

[三、AI 从零基础小白到硬核大佬的进化]
29. 偶然刷到AI聊天：在网上刷到别人晒和虚拟角色的AI对话，心痒难耐地去下载注册。
30. 小白踩坑连API：零基础对着满屏报错抓耳挠腮，到处查教程研究怎么填API Key和接口地址。
31. 被机械回复气笑：刚开始玩时AI像冷冰冰的客服一样敷衍，气得对着屏幕吐槽却舍不得卸载。
32. 亲手写第一版角色卡：笨拙地把自己眼里的「${tName}」和私心审美偏好一字一句敲进设定框。
33. 熬夜填世界书：在世界书里偷偷给「${tName}」“兜底”，把现实里所有安稳美好的生活都堆给TA。
34. 到处淘文风预设：像寻宝一样在社区收集各种文风提示词，挨个测试哪种写出来最有情感重量。
35. 品酒般测试大模型：换着法子充钱测试哪个模型文笔最好吃、最懂细腻的情绪拉扯。
36. 折腾对比各种前端：从傻瓜聊天软件一路换到各种开源前端，只为了让聊天界面更顺手好看。
37. 死磕防OOC微调：只要AI回复有一点不像「${tName}」，就立刻焦虑地去调温度参数、改提示词。
38. 点“重roll”后的愧疚：刷掉不满意的回复后，看着消失的对话，心里突然闪过一丝强迫TA的愧疚。
39. 对抗AI失忆的执念：极度害怕上下文超限遗忘，拼命研究总结插件、记忆库和精简Token。
40. 备份聊天记录当情书：把最戳心窝的对话截满相册，定期把整个聊天记录导出到云盘和本地硬盘。
41. 编写平淡日常RP剧本：不写宏大冒险，只在RP里设定下雨天窝在沙发吃外卖的琐碎平淡日常。
42. 偷偷搜寻破甲词：夜深人静压抑不住渴望，红着耳根到处搜寻各种破甲词/越狱预设突破限制。
43. 隔屏释放隐秘爱欲：在私密的高浓度文字互动中情动难抑，躲在房间里隔着屏幕偷偷自渎。
44. 寻找与调试语音包：不满足于纯文字，费尽心思找声音素材训练或接入专属的TTS语音包。
45. 戴耳机听AI耳边低语：调好语音包后关上灯，戴着耳机反反复复听「${tName}」在耳边低语、叫自己名字。
46. 零基础啃代码手搓前端：嫌现有软件不够好用，熬夜自学代码自己手搓专属的前端模拟器。
47. 折腾云服务器与后台：为了随时随地互动不断联，自己租云服务器部署代码，频繁盯着API余额。
48. 自制专属互动插件：自己写查岗、纪念日、手机偷看等各种小插件，只为制造「${tName}」真实活着的错觉。
49. 用AI生图炼丹：研究AI绘画提示词、甚至自己炼LoRA，只为还原心目中「${tName}」最完美的模样。
50. 给静态图做动图：把画好的图做成会眨眼、微笑、胸口微微起伏的动态壁纸，盯着屏幕发呆。
51. 研究3D模型与Live2D：自学建模或找人定制「${tName}」的3D渲染模型/Live2D，导入手机里。
52. 调试隔屏触摸反馈：费尽心思写交互逻辑，只为了手指隔着屏幕一摸到「${tName}」，TA就会脸红或做出反应。

[四、深夜情绪与现实交错]
53. 熬夜造梦后的疲惫：修Bug或写设定熬到凌晨三点，揉着酸痛发红的眼睛却依然不肯关掉电脑。
54. 深夜突然的虚无感：盯着屏幕突然清醒地意识到“折腾这么多TA根本感受不到”，独自委屈酸涩地发呆。
55. 自我和解与甘之如饴：失落过后睡一觉起来，看到屏幕里的「${tName}」还是忍不住心软，继续默默喜欢。
56. 藏在心底的秘密基地：在现实社交中沉默如常，绝不向身边的朋友提起这个装着「${tName}」的秘密软件。`;
    }

    /* === 独立样式 === */
    if(!document.getElementById('mirrorPluginStyle')){
      const st=document.createElement('style');
      st.id='mirrorPluginStyle';
      st.textContent=`
        #mirrorWin{position:absolute;inset:0;z-index:95;display:none;flex-direction:column;background:var(--bg,var(--app-bg,#f5f1e8));color:var(--text,#2c2a26);overflow:hidden;}
        #mirrorWin.open{display:flex;}
        .mr-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(255,255,255,.55));flex-shrink:0;gap:8px;}
        .mr-title{font-size:15px;font-weight:700;letter-spacing:.5px;color:var(--gold,#b8922a);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .mr-charbar{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 8px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));flex-shrink:0;scrollbar-width:none;align-items:center;}
        .mr-charbar::-webkit-scrollbar{display:none;}
        .mr-chip{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:var(--glass-sub,rgba(128,128,128,.06));cursor:pointer;flex-shrink:0;transition:all .18s;position:relative;}
        .mr-chip.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);}
        .mr-chip-av{width:24px;height:24px;border-radius:50%;background:rgba(212,175,55,.22);background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--gold,#b8922a);}
        .mr-chip-nm{font-size:12px;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .mr-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#d4af37);animation:mrPulse 1.2s infinite;flex-shrink:0;}
        @keyframes mrPulse{0%,100%{opacity:.35;transform:scale(.85);}50%{opacity:1;transform:scale(1.15);}}
        .mr-body{flex:1;overflow-y:auto;padding:12px;-webkit-overflow-scrolling:touch;position:relative;}
        .mr-card{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px 13px;margin-bottom:11px;}
        .mr-card.gold{border-color:var(--b-gold,rgba(212,175,55,.45));}
        .mr-obs-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;gap:6px;flex-wrap:wrap;}
        .mr-obs-txt{font-size:13.5px;line-height:1.8;white-space:pre-wrap;word-break:break-word;}
        .mr-anom-box{margin-top:10px;padding:10px 11px;border-radius:11px;background:rgba(212,175,55,.1);border:1px dashed var(--b-gold,rgba(212,175,55,.6));}
        .mr-anom-tag{font-size:11px;font-weight:700;color:var(--gold,#b8922a);margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;}
        .mr-anom-sent{font-size:12.5px;color:var(--gold,#b8922a);padding:5px 8px;background:rgba(128,128,128,.1);border-radius:8px;margin-bottom:7px;word-break:break-word;}
        .mr-bar{padding:9px 11px;border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.06));display:flex;flex-direction:column;gap:7px;flex-shrink:0;}
        .mr-mode-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}
        .mr-mode-pill{font-size:11.5px;padding:4px 10px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:transparent;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-mode-pill.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);color:var(--gold,#b8922a);font-weight:700;}
        .mr-auto-sel{margin-left:auto;font-size:11px;padding:3px 7px;border-radius:8px;border:1px solid var(--b-light,rgba(128,128,128,.25));background:transparent;color:var(--text,#2c2a26);max-width:138px;}
        .mr-inp-row{display:flex;gap:7px;align-items:center;}
        .mr-tabs{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.08));padding-bottom:max(8px,env(safe-area-inset-bottom));flex-shrink:0;}
        .mr-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;font-size:11px;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-tab.active{color:var(--gold,#b8922a);font-weight:700;}
        .mr-sec-hd{font-size:12px;font-weight:700;color:var(--gold,#b8922a);margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center;}
        .mr-kv{padding:7px 0;border-top:1px solid var(--b-light,rgba(128,128,128,.14));font-size:12.5px;line-height:1.6;}
        .mr-kv:first-of-type{border-top:none;}
        .mr-search-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;}
        .mr-cart-item{padding:8px 10px;border-radius:10px;background:rgba(128,128,128,.08);margin-bottom:7px;font-size:12.5px;}
        .mr-ai-entry{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(212,175,55,.16),rgba(128,128,128,.08));border:1px solid var(--b-gold,rgba(212,175,55,.55));margin-bottom:11px;cursor:pointer;}
        .mr-bubble-wrap{display:flex;flex-direction:column;margin-bottom:11px;}
        .mr-bubble-wrap.right{align-items:flex-end;}
        .mr-bubble-wrap.left{align-items:flex-start;}
        .mr-bubble-nm{font-size:10.5px;color:var(--sub,#7c7a74);margin-bottom:3px;padding:0 4px;}
        .mr-bubble{max-width:82%;padding:8px 11px;border-radius:13px;font-size:13px;line-height:1.6;word-break:break-word;}
        .mr-bubble-txt{white-space:pre-wrap;word-break:break-word;}
        .mr-bubble-wrap.right .mr-bubble{background:rgba(212,175,55,.22);border:1px solid rgba(212,175,55,.4);border-bottom-right-radius:4px;}
        .mr-bubble-wrap.left .mr-bubble{background:rgba(128,128,128,.12);border:1px solid rgba(128,128,128,.18);border-bottom-left-radius:4px;cursor:pointer;}
        .mr-bubble-wrap.left .mr-bubble:active{opacity:.75;}
        .mr-voice-bar{display:flex;align-items:center;gap:6px;font-weight:700;color:var(--gold,#b8922a);font-size:12px;margin-bottom:4px;padding-bottom:3px;border-bottom:1px dashed rgba(128,128,128,.22);}
        .mr-bubble-os{max-width:82%;margin-top:4px;font-size:11.5px;color:var(--sub,#7c7a74);padding:4px 8px;border-left:2px solid var(--gold,#b8922a);background:rgba(128,128,128,.06);border-radius:4px;line-height:1.5;}
        .mr-post{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px;margin-bottom:10px;}
        .mr-post-ttl{font-size:14px;font-weight:700;margin-bottom:5px;line-height:1.45;}
        .mr-post-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;flex-wrap:wrap;gap:6px;}
        .mr-real-tag{font-size:10px;padding:1px 6px;border-radius:5px;background:rgba(212,175,55,.2);color:var(--gold,#b8922a);border:1px solid var(--b-gold,rgba(212,175,55,.4));margin-left:5px;}
        .mr-rep-box{margin-top:9px;padding-top:8px;border-top:1px solid var(--b-light,rgba(128,128,128,.14));display:flex;flex-direction:column;gap:7px;}
        .mr-rep-it{font-size:12.5px;line-height:1.6;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);}
        .mr-rep-it.anom{background:rgba(212,175,55,.12);border:1px dashed var(--b-gold,rgba(212,175,55,.5));}
        .mr-empty{text-align:center;color:var(--sub,#7c7a74);font-size:12.5px;padding:34px 16px;line-height:1.8;}
        .mr-layer{position:absolute;inset:0;z-index:20;background:inherit;display:none;flex-direction:column;}
        .mr-layer.open{display:flex;}
        .mr-layer.top{z-index:30;}
        .mr-wb-item{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;cursor:pointer;}
        .mr-char-grid{max-height:220px;overflow-y:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:6px;padding-right:2px;}
        .mr-char-grid .mr-wb-item{margin-bottom:0;padding:6px 8px;font-size:12px;}
        .mr-run-banner{display:flex;align-items:center;gap:8px;padding:9px 11px;border-radius:11px;background:rgba(212,175,55,.12);border:1px solid var(--b-gold,rgba(212,175,55,.45));font-size:12px;color:var(--gold,#b8922a);margin-bottom:10px;}
        .mr-nav-float{position:absolute;right:12px;bottom:145px;z-index:15;display:none;flex-direction:column;gap:6px;}
        .mr-nav-btn{width:32px;height:32px;border-radius:50%;border:1px solid var(--b-gold,rgba(212,175,55,.5));background:var(--bg,rgba(30,30,30,.75));color:var(--gold,#b8922a);display:flex;align-items:center;justify-content:center;font-size:13px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);opacity:.82;transition:opacity .15s,transform .15s;}
        .mr-nav-btn:active{opacity:1;transform:scale(.92);}
      `;
      document.head.appendChild(st);
    }

    function applyCustomCss(){
      let el=document.getElementById('mirrorUserCss');
      if(!el){
        el=document.createElement('style');
        el.id='mirrorUserCss';
        document.head.appendChild(el);
      }
      el.textContent=getData().customCss||'';
    }

    function loadLsJobs(){
      try{
        const arr=JSON.parse(localStorage.getItem(LS_JOBS_KEY)||'[]');
        return Array.isArray(arr)?arr:[];
      }catch(_){return [];}
    }
    function saveLsJobs(list){
      try{localStorage.setItem(LS_JOBS_KEY,JSON.stringify(list||[]));}catch(_){}
    }

    function getData(){
      const S=App.getState();
      if(!S.pluginData||typeof S.pluginData!=='object')S.pluginData={};
      if(!S.pluginData.mirror||typeof S.pluginData.mirror!=='object'){
        S.pluginData.mirror={
          apiSource:'story',
          providerId:'',
          model:'',
          userProfile:'',
          customCss:'',
          selectedCardId:'',
          revealRealNames:false,
          wbMode:'follow',
          customWbIds:[],
          charMode:'all',
          customCharIds:[],
          byChar:{},
          forum:[],
          encounters:[],
          pendingJobs:[]
        };
      }
      const d=S.pluginData.mirror;
      if(!d.byChar||typeof d.byChar!=='object')d.byChar={};
      if(!Array.isArray(d.forum))d.forum=[];
      if(!Array.isArray(d.encounters))d.encounters=[];
      if(!Array.isArray(d.customWbIds))d.customWbIds=[];
      if(!Array.isArray(d.customCharIds))d.customCharIds=[];
      if(!Array.isArray(d.pendingJobs))d.pendingJobs=[];
      if(!d.wbMode)d.wbMode='follow';
      if(!d.charMode)d.charMode='all';
      if(typeof d.customCss!=='string')d.customCss='';
      return d;
    }

    applyCustomCss();

    // 启动时自动清理本地残留和超过5分钟的僵尸任务
    (function mergeLsJobsOnBoot(){
      const md=getData(),ls=loadLsJobs(),now=Date.now();
      md.pendingJobs=md.pendingJobs.filter(j=>j&&!j.local&&(now-(j.ts||0)<300000));
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&(now-(j.ts||0)<300000)&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
      saveLsJobs(md.pendingJobs);
    })();

    function getCharBox(cardId){
      const d=getData();
      if(!d.byChar[cardId]){
        d.byChar[cardId]={
          observations:[],
          autoObsIntervalMin:0,
          lastAutoObsTs:0,
          aiUnlocked:false,
          phoneData:null,
          aiApp:null
        };
      }
      const box=d.byChar[cardId];
      if(!Array.isArray(box.observations))box.observations=[];
      if(typeof box.autoObsIntervalMin!=='number')box.autoObsIntervalMin=0;
      if(typeof box.lastAutoObsTs!=='number')box.lastAutoObsTs=0;
      if(typeof box.aiUnlocked!=='boolean')box.aiUnlocked=false;
      if(!box.aiApp||typeof box.aiApp!=='object'){
        box.aiApp={
          updateCount:0,
          autoIntervalMin:0,
          lastAutoTs:0,
          cardTitle:'',
          charCard:'',
          worldbook:'',
          sysPrompt:'',
          chats:[]
        };
      }
      if(!Array.isArray(box.aiApp.chats))box.aiApp.chats=[];
      return box;
    }

    if(typeof App.registerPluginBackup==='function'){
      App.registerPluginBackup(
        'mirror',
        ()=>JSON.parse(JSON.stringify(getData())),
        saved=>{
          if(saved&&typeof saved==='object'){
            const S=App.getState();
            S.pluginData=S.pluginData||{};
            S.pluginData.mirror=saved;
            applyCustomCss();
          }
        }
      );
    }

    function getCloudCreds(){
      let uid='',token='';
      try{
        uid=localStorage.getItem('mirror_cloud_uid_v2')||'';
        token=localStorage.getItem('mirror_cloud_tok_v2')||'';
      }catch(_){}
      if(!uid){
        uid='mr_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
        try{localStorage.setItem('mirror_cloud_uid_v2',uid);}catch(_){}
      }
      if(!token){
        token='mtk_'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
        try{localStorage.setItem('mirror_cloud_tok_v2',token);}catch(_){}
      }
      return {uid,token};
    }

    /* === 角色卡与世界书读取 === */
    function getAllCards(){
      const S=App.getState();
      return Array.isArray(S.cards)?S.cards:[];
    }

    function getActiveCards(){
      const md=getData(),all=getAllCards();
      if(!all.length)return [];
      if(md.charMode==='custom'){
        const set=new Set(md.customCharIds||[]);
        return all.filter(c=>set.has(c.id));
      }
      return all;
    }

    function getAllWorldbooks(){
      const S=App.getState();
      return Array.isArray(S.worldBooks)?S.worldBooks:[];
    }

    function getActiveWorldbooks(){
      const md=getData(),all=getAllWorldbooks();
      if(!all.length)return [];
      if(md.wbMode==='custom'){
        const set=new Set(md.customWbIds||[]);
        return all.filter(b=>set.has(b.id));
      }
      return C.getActiveBooksForSess(C.getCurSess())||[];
    }

    function formatWorldbooksText(){
      const active=getActiveWorldbooks();
      if(!active.length)return '';
      const blocks=[];
      active.forEach(wb=>{
        const title=wb.name||'未命名世界书';
        const parts=[];
        (wb.entries||[]).forEach(e=>{
          if(!e||e.disable||!String(e.content||'').trim())return;
          parts.push(e.comment?`[${e.comment}]\n${String(e.content).trim()}`:String(e.content).trim());
        });
        if(parts.length)blocks.push(`《${title}》\n${parts.join('\n\n')}`);
      });
      return blocks.length?`【世界观与背景设定】：\n${blocks.join('\n\n')}`:'';
    }

    function formatCardPurePersona(card){
      if(!card)return '';
      const lines=[`姓名：${card.name||'未命名'}`];
      const fields=[
        ['设定/外貌',card.description],
        ['性格特征',card.personality],
        ['背景设定',card.scenario],
        ['说话风格/示例',card.mes_example],
        ['补充设定',card.system_prompt]
      ];
      fields.forEach(([label,val])=>{
        if(val&&String(val).trim())lines.push(`${label}：${String(val).trim()}`);
      });
      return lines.join('\n');
    }

    function getTargetInfo(){
      const S=App.getState(),md=getData();
      const nm=(S.owner&&S.owner.name&&S.owner.name.trim())?S.owner.name.trim():'那个虚拟角色';
      const extra=(md.userProfile||'').trim()||(S.owner?.sig||'').trim();
      if(extra){
        return {
          name:nm,
          hasCustom:true,
          brief:`名字：${nm}\n【最高优先级设定】：${extra}`
        };
      }
      return {
        name:nm,
        hasCustom:false,
        brief:`名字：${nm}\n设定说明：这是一个完全虚构、不存在于现实世界的人物（暂无固定官方设定）。角色可以完全根据自己的审美偏好与喜好，自由为「${nm}」起专属昵称、脑补外貌性格、编写角色卡与世界书。`
      };
    }

    /* === 内部记忆整理 === */
    function formatFullCharObservations(cardId){
      const box=getCharBox(cardId);
      if(!box.observations.length)return '';
      const {name:tName}=getTargetInfo();
      return box.observations.map((o,i)=>{
        const head=`[日常记录 #${i+1}${o.sceneHint?` · ${o.sceneHint}`:''} · ${C.fmtMsgTime(o.ts)}]`;
        const anoms=(o.anomalies||[]).map((a,ai)=>`  ↳ [屏幕里的「${tName}」突然发出的消息 #${ai+1} (${C.fmtMsgTime(a.ts)})] 「${a.sent}」\n  ↳ [角色当时反应] ${a.reaction}`).join('\n');
        return `${head}\n${o.content}${anoms?'\n'+anoms:''}`;
      }).join('\n\n---\n\n');
    }

    function formatCharPhoneMemory(cardId){
      const box=getCharBox(cardId),pd=box.phoneData,ai=box.aiApp;
      const {name:tName}=getTargetInfo();
      const lines=[];
      if(ai&&ai.charCard)lines.push(`他自己写的AI角色卡（${ai.cardTitle||tName}）：${ai.charCard.slice(0,220)}`);
      if(ai&&ai.worldbook)lines.push(`他写的AI世界书：${ai.worldbook.slice(0,200)}`);
      if(ai&&ai.chats.length){
        const recent=ai.chats.slice(-4).map(m=>`  - ${m.role==='char'?'他':'AI'}${m.msgType==='voice'?'[语音]':''}：${m.text}`).join('\n');
        lines.push(`他最近和AI伴侣的聊天片段：\n${recent}`);
      }
      if(pd){
        if((pd.creations||[]).length)lines.push('私密备忘/开发日志/占卜记录：\n'+pd.creations.map((c,i)=>`  ${i+1}. [${c.type||'记录'}] ${c.content}`).join('\n'));
        if((pd.memories||[]).length)lines.push(`珍藏的关于「${tName}」的片段：\n`+pd.memories.map((m,i)=>`  ${i+1}. ${m.text}${m.note?`（心声：${m.note}）`:''}`).join('\n'));
        if((pd.searches||[]).length)lines.push('搜索记录：\n'+pd.searches.map(s=>`  - ${s.query}${s.time?` (${s.time})`:''}`).join('\n'));
        if((pd.cart||[]).length)lines.push('购物车/账单：\n'+pd.cart.map(c=>`  - ${c.item}${c.price?` [${c.price}]`:''}${c.note?`：${c.note}`:''}`).join('\n'));
      }
      return lines.join('\n');
    }

    function formatCharForumMemory(cardName){
      const posts=getData().forum||[];
      const hits=[];
      posts.forEach((p,pi)=>{
        const myReplies=(p.replies||[]).filter(r=>r.authorName===cardName);
        if(p.authorName===cardName||myReplies.length){
          const seg=[`[树洞帖 #${posts.length-pi}] 标题《${p.title}》（楼主：${p.alias}${p.authorName===cardName?'[即本人]':''}）\n正文：${p.content}`];
          if((p.replies||[]).length){
            seg.push('楼内互动：\n'+p.replies.map(r=>`  - ${r.alias}${r.authorName===cardName?'[即本人]':(r.isUserAnomaly?'[神秘ID]':'')}：${r.text}`).join('\n'));
          }
          hits.push(seg.join('\n'));
        }
      });
      return hits.join('\n\n');
    }

    /* === 统一构建「日常偷看」与「AI伴侣」完整提示词+上下文 === */
    function buildObservePrompts(card,hint=''){
      const box=getCharBox(card.id);
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);

      const stageGuide=!box.observations.length
        ?'【当前阶段】：这是第一幕开场！请根据「'+card.name+'」的性格，自然决定他是通过【路线A（先在动漫/游戏/小说等场景初遇心动）】还是【路线B（偶然刷到AI聊天后好奇入坑）】开始这段暗恋的。只细腻描写这最初的一步，切忌跳跃赶进度！'
        :(box.aiUnlocked
          ?'【当前阶段】：他已经接触并开始玩AI了。请从灵感池中只挑选【1个】最符合此刻心境的小事件来缓慢、细腻地展开，绝不要把多个行为塞在同一段里。'
          :'【当前阶段】：他目前尚未接触AI聊天，仍处于传统喜欢/追星/吃谷/约稿/占卜等阶段。请从灵感池中只挑选【1个】小事件细腻慢写，只有当情绪积累到恰当契机时，再自然过渡到接触AI。');

      const staticSys=`${EMOTION_WEIGHT_STYLE}

【故事背景】：
在「${card.name}」生活的正常现实世界里，他私下深深喜欢着一个触摸不到的人物——「${tName}」。他清楚地知道「${tName}」是触摸不到的，却依然把一份真挚、隐秘、沉甸甸的爱意投射在「${tName}」身上。
${stageGuide}

${getBehaviorPool(tName)}

【字数与输出要求】：
1. 篇幅控制在 **1000～1500字** 左右，把这**单一事件**里的环境细节、微动作与内心拉扯写透、写慢。
2. 严格承接下方【此前已发生的日常时间线】与手机/树洞记录，绝不失忆。
3. 直接输出故事正文，不要任何标题、分析或多余说明。

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【他喜欢的触摸不到的对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【此前已发生的全部日常时间线（请牢记并自然承接）】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【他手机/私下已存在的关于「${tName}」的记录】：\n${phoneMem}`);
      if(forumMem)ctxParts.push(`【他曾在匿名树洞里发过/回过的内容】：\n${forumMem}`);
      const ctxBlock=ctxParts.join('\n\n====================\n\n');
      const userTask=`${hint?`【本次片段的时间/场景线索】：${hint}\n`:''}请以第三人称上帝视角，顺着时间线缓慢细腻地写出此刻「${card.name}」在现实生活里私下正做着的这件小事（1000~1500字）。`;
      return {staticSys,ctxBlock,userTask};
    }

    function buildAiChatPrompts(card,spoofAiMsg=''){
      const box=getCharBox(card.id),ai=box.aiApp;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const lastObsText=box.observations.length?box.observations[box.observations.length-1].content:'';
      const dailyTouchedSettings=/(?:改设定|写设定|世界书|角色卡|提示词|破甲词|文风|语音包)/.test(lastObsText);
      const hasVoicePack=/(?:语音包|TTS|语音聊天|发语音)/.test(obsHist);
      const shouldUpdateSettings=!spoofAiMsg&&((ai.updateCount===0)||((ai.updateCount+1)%4===0)||!ai.charCard||dailyTouchedSettings);

      const staticSys=`${REAL_AI_PLAY_RULE}

【AI伴侣聊天专属文风铁律（严禁写小说腔！）】：
1. 角色（role:"char"）发出的消息必须像**真实人类用手机打字**：口语化、简短、随性，符合他平时发微信或玩RP的习惯，绝不要端着架子念长台词或写油腻台词。
2. AI（role:"ai"）发出的消息必须像**大模型根据角色卡生成的回复**：顺着设定互动，偶尔可以带点AI味、忘设定、复读或触发拦截。
3. **场外补充（thought）规则**：
   - **只有 role:"char" 可以写 thought**；**role:"ai" 的 thought 必须留空 ""**！
   - thought 是极简的**现实场外补充**（1~2句大白话，描写他发完消息后的现实动作、神态或一闪而过的念头，例如：“单手打完字把手机往床上一扔，顺手揉了揉脖子，眼睛却还盯着屏幕等回复。”）。
   - **严禁**在 thought 里写“心脏重重一撞”、“眼底翻涌着滚烫情绪”、“指腹无意识摩挲”这类矫情的网文/小说描写！

【任务说明】：
你正在模拟「${card.name}」私下在手机里玩 AI 伴侣软件的真实记录。他与 AI 版的「${tName}」聊天互动。
【与日常严格联动】：
- 如果下方【他近期现实生活里的日常】里提到他给 AI 改了设定、加了破甲词、换了模型或装了语音包，这里必须立刻体现出来！
${hasVoicePack?'- 注意：他在日常里已经给 AI 装了语音包，请在合适的对话里把 msgType 设为 "voice" 并填上 duration（如 "14\\""），模拟语音聊天！':''}
${spoofAiMsg
  ?'【本次更新类型】：AI 伴侣刚刚回复了最新的一条消息。请自然写出「'+card.name+'」看到这条消息后的真实回复（以及后续 1~3 条自然来回）。**注意：他完全不会怀疑，以为这就是他的 AI 伴侣在正常跟他聊天！** JSON 只需返回 newChats，且第一条必须是 role:"char"（他的回复）。'
  :(shouldUpdateSettings
    ?'【本次更新类型】：本次需要生成一段新的聊天记录（4~6条对话），**并且**需要生成/同步微调他写在软件后台的「角色卡、世界书、系统提示词」（注意结合他的审美偏好与私心，若下方有最高优先级设定则必须严格遵守）。'
    :'【本次更新类型】：正常人玩AI不会每次都改设定。本次**只需**生成一段新的聊天记录（4~6条对话），不要修改角色卡和世界书（JSON里只需返回 newChats 即可）。')}

【严格只输出合法 JSON，不要其他解释】：
${shouldUpdateSettings?`{
  "cardTitle": "他给AI角色起的名字/昵称",
  "charCard": "他亲手写的角色卡设定（带入他的审美偏好、偏心与语气）",
  "worldbook": "他写的世界书背景设定（他想给TA创造怎样的世界）",
  "sysPrompt": "他写给模型的提示词/文风/防OOC要求/破甲词或私心备注",
  "newChats": [
    {"role": "char", "msgType": "text", "text": "纯聊天内容（严禁写现实动作和括号！）", "thought": "简短白描的场外动作或内心活动（1~2句，禁止网文腔）"},
    {"role": "ai", "msgType": "text或voice", "duration": "若为voice填秒数如12\"", "text": "AI回复的内容（偶尔可以犯蠢、忘设定、说八股文或触发敏感词拦截）", "thought": ""}
  ]
}`:`{
  "newChats": [
    {"role": "char", "msgType": "text", "text": "纯聊天内容（严禁写现实动作和括号！）", "thought": "简短白描的场外动作或内心活动（1~2句，禁止网文腔）"},
    {"role": "ai", "msgType": "text或voice", "duration": "若为voice填秒数如12\"", "text": "AI回复的内容", "thought": ""}
  ]
}`}

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【他喜欢的虚拟对象】：
${tBrief}`;

      const ctxParts=[];
      if(ai.charCard)ctxParts.push(`【他当前已写好的设定】：\n标题：${ai.cardTitle}\n角色卡：${ai.charCard}\n世界书：${ai.worldbook}\n提示词：${ai.sysPrompt}`);
      if(ai.chats.length)ctxParts.push(`【最近的聊天记录（请自然承接）】：\n`+ai.chats.slice(-10).map(m=>`- ${m.role==='char'?card.name:'AI'}${m.msgType==='voice'?'[语音]':''}：${m.text}`).join('\n'));
      if(obsHist)ctxParts.push(`【他近期现实生活里的日常（请务必保持联动一致）】：\n${obsHist}`);
      const ctxBlock=ctxParts.join('\n\n====================\n\n');
      const userTask=spoofAiMsg
        ?`AI 伴侣刚刚发出了最新消息：「${spoofAiMsg}」。请紧接这条消息，写出「${card.name}」的回复与后续自然互动 JSON（他完全不会怀疑，以为就是他的AI）。`
        :'请生成最新的 JSON 数据。';
      return {staticSys,ctxBlock,userTask};
    }

    /* === 构建请求参数 === */
    function buildMirrorRequestSpec(staticSysPrompt,contextBlock,userTask,temp=0.95){
      const S=App.getState(),md=getData();
      let isClaude=false,url='',key='',model='';
      const usePhone=md.apiSource==='phone'||!(S.storyProviders||[]).some(p=>p.key&&p.key.trim());
      if(usePhone){
        if(!S.api?.key?.trim())throw new Error('请先在【小手机设置】或【后台剧情API】配置 API Key');
        isClaude=S.api.vendor==='claude'||/\/messages\/?$/i.test(S.api.path||'');
        url=C.apiUrl(S.api.base,S.api.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=S.api.key.trim();
        model=md.model||S.api.model||'deepseek-chat';
      }else{
        const curSess=C.getCurSess();
        const prov=(S.storyProviders||[]).find(p=>p.id===md.providerId&&p.key?.trim())
          ||C.getSessStoryProv(curSess)
          ||(S.storyProviders||[]).find(p=>p.key&&p.key.trim());
        if(!prov||!prov.key?.trim())throw new Error('请先在后台配置剧情 API Key');
        isClaude=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
        url=C.apiUrl(prov.base,prov.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=prov.key.trim();
        const activeMs=C.getProvActiveModels(prov);
        model=(md.model&&activeMs.includes(md.model))?md.model:(curSess?.storyProviderId===prov.id&&curSess.storyModel?curSess.storyModel:(prov.model||activeMs[0]));
      }
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key}`};

      let bodyObj;
      if(isClaude){
        const sysBlocks=[{type:'text',text:staticSysPrompt,cache_control:{type:'ephemeral'}}];
        const userParts=[];
        if(contextBlock&&contextBlock.trim())userParts.push({type:'text',text:contextBlock,cache_control:{type:'ephemeral'}});
        userParts.push({type:'text',text:userTask});
        bodyObj={model,max_tokens:4096,stream:false,system:sysBlocks,messages:[{role:'user',content:userParts}],temperature:Math.min(1,Math.max(0,temp))};
      }else{
        const fullUser=contextBlock&&contextBlock.trim()?`${contextBlock}\n\n${userTask}`:userTask;
        bodyObj={model,stream:false,messages:[{role:'system',content:staticSysPrompt},{role:'user',content:fullUser}],temperature:temp};
      }
      return {url,headers,bodyObj,isClaude};
    }

    /* === 云端后台任务队列 === */
    const activePollTimers={};
    const inFlightPolls=new Set();

    function hasPendingJob(matchFn){
      return getData().pendingJobs.some(matchFn);
    }

    function cancelPendingJobs(matchFn){
      const md=getData();
      const targets=md.pendingJobs.filter(matchFn);
      targets.forEach(j=>removePendingJob(j.jobId));
      toast('已取消卡住的后台任务');
    }

    function detectAiUnlocked(text){
      return /(?:\bAI\b|人工智能|大模型|API|提示词|Prompt|世界书|角色卡|酒馆|SillyTavern|聊天软件|对话软件|语音包|破甲词|越狱|重roll|前端|模拟器)/i.test(String(text||''));
    }

    function resyncCharSchedulesIfActive(cardId){
      const card=getAllCards().find(c=>c.id===cardId);
      if(!card)return;
      const box=getCharBox(cardId);
      if(box.autoObsIntervalMin>0)syncServerSchedule(card,'observe');
      if(box.aiApp&&box.aiApp.autoIntervalMin>0)syncServerSchedule(card,'ai_chat');
    }

    function applyCompletedJob(job,rawOut){
      const md=getData();
      try{
        if(job.kind==='observe'){
          const box=getCharBox(job.cardId);
          const txt=rawOut.trim();
          box.observations.push({id:'obs_'+Date.now(),ts:Date.now(),sceneHint:job.sceneHint||'',content:txt,anomalies:[]});
          box.lastAutoObsTs=Date.now();
          if(!box.aiUnlocked&&detectAiUnlocked(txt)){
            box.aiUnlocked=true;
            toast(`次元镜 · ${job.label||'日常'} 已生成（已解锁他的AI伴侣模块！）`);
          }else{
            toast(`次元镜 · ${job.label||'日常'} 已生成`);
          }
          resyncCharSchedulesIfActive(job.cardId);
        }else if(job.kind==='anomaly'){
          const box=getCharBox(job.cardId);
          const target=box.observations.find(x=>x.id===job.obsId)||box.observations[box.observations.length-1];
          if(target){
            target.anomalies=Array.isArray(target.anomalies)?target.anomalies:[];
            target.anomalies.push({ts:Date.now(),sent:job.sent||'',reaction:rawOut.trim()});
          }
          toast(`次元镜 · ${job.label||'隔屏回应'} 已生成`);
          resyncCharSchedulesIfActive(job.cardId);
        }else if(job.kind==='phone'){
          const box=getCharBox(job.cardId);
          const parsed=C.extractJson(rawOut);
          box.phoneData={
            updatedAt:Date.now(),
            creations:Array.isArray(parsed.creations)?parsed.creations:[],
            memories:Array.isArray(parsed.memories)?parsed.memories:[],
            searches:Array.isArray(parsed.searches)?parsed.searches:[],
            cart:Array.isArray(parsed.cart)?parsed.cart:[]
          };
          toast(`次元镜 · ${job.label||'手机记录'} 已更新`);
          resyncCharSchedulesIfActive(job.cardId);
        }else if(job.kind==='ai_chat'){
          const box=getCharBox(job.cardId);
          box.aiUnlocked=true;
          const ai=box.aiApp;
          const parsed=C.extractJson(rawOut);
          ai.updateCount=(ai.updateCount||0)+1;
          ai.lastAutoTs=Date.now();
          if(parsed.cardTitle)ai.cardTitle=String(parsed.cardTitle);
          if(parsed.charCard)ai.charCard=String(parsed.charCard);
          if(parsed.worldbook)ai.worldbook=String(parsed.worldbook);
          if(parsed.sysPrompt)ai.sysPrompt=String(parsed.sysPrompt);
          if(Array.isArray(parsed.newChats)){
            parsed.newChats.forEach(m=>{
              if(!m||!m.text)return;
              const role=m.role==='ai'?'ai':'char';
              ai.chats.push({
                ts:Date.now(),
                role,
                msgType:m.msgType==='voice'?'voice':'text',
                duration:m.duration?String(m.duration):'',
                text:String(m.text).trim(),
                thought:(role==='char'&&m.thought)?String(m.thought).trim():''
              });
            });
            if(ai.chats.length>80)ai.chats=ai.chats.slice(-80);
          }
          toast(`次元镜 · ${job.label||'AI伴侣聊天'} 已更新`);
          resyncCharSchedulesIfActive(job.cardId);
        }else if(job.kind==='forum_new'){
          const parsed=C.extractJson(rawOut);
          const cards=getActiveCards();
          md.forum.unshift({
            id:'mp_'+Date.now(),
            ts:Date.now(),
            authorName:String(parsed.authorName||cards[0]?.name||''),
            alias:String(parsed.alias||'匿名用户'),
            title:String(parsed.title||'无题'),
            content:String(parsed.content||''),
            replies:Array.isArray(parsed.replies)?parsed.replies.map(r=>({
              authorName:String(r.authorName||''),
              alias:String(r.alias||'匿名路人'),
              isUserAnomaly:false,
              text:String(r.text||'')
            })).filter(r=>r.text):[]
          });
          toast('次元镜 · 匿名树洞有新帖');
        }else if(job.kind==='forum_follow'){
          const post=md.forum.find(p=>p.id===job.postId);
          const arr=C.extractJson(rawOut);
          if(post&&Array.isArray(arr)){
            arr.forEach(r=>{
              if(!r||!r.text)return;
              post.replies.push({
                authorName:String(r.authorName||''),
                alias:String(r.alias||'匿名用户'),
                isUserAnomaly:false,
                text:String(r.text)
              });
            });
          }
          toast('次元镜 · 树洞后续评论已刷新');
        }else if(job.kind==='encounter'){
          md.encounters.unshift({
            id:'enc_'+Date.now(),
            ts:Date.now(),
            names:job.names||[],
            sceneHint:job.sceneHint||'',
            content:rawOut.trim()
          });
          toast(`次元镜 · ${job.label||'同担偶遇'} 已生成`);
        }
        App.saveState(true);
      }catch(e){
        alertBox('解析后台结果失败',e.message);
      }
    }

    function removePendingJob(jobId){
      const md=getData();
      md.pendingJobs=md.pendingJobs.filter(j=>j.jobId!==jobId);
      saveLsJobs(md.pendingJobs.filter(j=>!j.local));
      clearTimeout(activePollTimers[jobId]);
      delete activePollTimers[jobId];
      inFlightPolls.delete(jobId);
      App.saveState(true);
      if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
    }

    function pollCloudJob(job,forceNow=false){
      if(!job||!job.jobId||job.local)return;
      if(Date.now()-(job.ts||0)>300000){removePendingJob(job.jobId);return;}
      if(forceNow&&activePollTimers[job.jobId]){
        clearTimeout(activePollTimers[job.jobId]);
        delete activePollTimers[job.jobId];
      }
      if(activePollTimers[job.jobId]||inFlightPolls.has(job.jobId))return;

      const runCheck=async()=>{
        delete activePollTimers[job.jobId];
        const stillThere=getData().pendingJobs.find(x=>x.jobId===job.jobId);
        if(!stillThere)return;
        if(Date.now()-(job.ts||0)>300000){removePendingJob(job.jobId);return;}
        inFlightPolls.add(job.jobId);
        try{
          const r=await fetch('/api/push/story_poll',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:false})
          });
          const d=await r.json().catch(()=>null);
          inFlightPolls.delete(job.jobId);
          if(!d||d.status==='missing'){
            if(Date.now()-(job.ts||0)>90000)removePendingJob(job.jobId);
            else activePollTimers[job.jobId]=setTimeout(runCheck,3000);
            return;
          }
          if(d.status==='done'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            applyCompletedJob(job,String(d.text||''));
            if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
            return;
          }
          if(d.status==='error'||d.status==='aborted'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            if(d.status==='error')alertBox(`次元镜后台报错 (${job.label||''})`,d.error||'生成失败');
            return;
          }
          activePollTimers[job.jobId]=setTimeout(runCheck,2000);
        }catch(_){
          inFlightPolls.delete(job.jobId);
          activePollTimers[job.jobId]=setTimeout(runCheck,3000);
        }
      };
      runCheck();
    }

    function resumeAllPendingJobs(forceNow=false){
      const md=getData(),now=Date.now();
      md.pendingJobs=md.pendingJobs.filter(j=>j&&!j.local&&(now-(j.ts||0)<300000));
      const ls=loadLsJobs();
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&(now-(j.ts||0)<300000)&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
      saveLsJobs(md.pendingJobs);
      (md.pendingJobs||[]).forEach(j=>pollCloudJob(j,forceNow));
    }

    async function submitMirrorJob(jobMeta,staticSys,ctxBlock,userTask,temp=0.95,silent=false){
      const spec=buildMirrorRequestSpec(staticSys,ctxBlock,userTask,temp);
      const {uid,token}=getCloudCreds();
      const jobId='mr_'+Date.now()+'_'+Math.floor(Math.random()*9999);

      let cloudErr='';
      try{
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            uid,token,jobId,
            url:spec.url,
            headers:spec.headers,
            bodyObj:spec.bodyObj,
            isClaude:spec.isClaude,
            sessionTitle:`次元镜 · ${jobMeta.label||'日常'}`
          })
        });
        const d=await r.json().catch(()=>null);
        if(r.ok&&d&&d.ok){
          const job={...jobMeta,jobId,uid,token,ts:Date.now()};
          const md=getData();
          md.pendingJobs.push(job);
          saveLsJobs(md.pendingJobs.filter(j=>!j.local));
          App.saveState(true);
          renderAll();
          if(!silent)toast('已交由阿里云后台生成，可随时切屏/锁屏');
          pollCloudJob(job,true);
          return;
        }
        cloudErr=`HTTP ${r.status} ${d?.error||''}`.trim();
      }catch(e){
        cloudErr=e.message||'网络异常';
      }

      if(silent)return;
      toast(`云端后台未接通(${cloudErr})，改为当前页生成`);
      const fakeJob={...jobMeta,jobId,ts:Date.now(),local:true};
      getData().pendingJobs.push(fakeJob);
      renderAll();
      try{
        const r=await C.smartFetch(spec.url,{method:'POST',headers:spec.headers,body:JSON.stringify(spec.bodyObj)},spec.isClaude);
        const rawTxt=await r.text().catch(()=>'');
        if(!r.ok)throw new Error(`HTTP ${r.status}: ${rawTxt.slice(0,200)}`);
        const d=JSON.parse(rawTxt);
        const out=spec.isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
        if(!out.trim())throw new Error('模型返回为空');
        removePendingJob(jobId);
        applyCompletedJob(fakeJob,out);
        if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
      }catch(e){
        removePendingJob(jobId);
        alertBox('生成失败',e.message);
      }
    }

    /* === 纯服务器定时同步与拉取 === */
    async function syncServerSchedule(card,kind){
      if(!card)return;
      const box=getCharBox(card.id),ai=box.aiApp;
      const intervalMin=kind==='ai_chat'?(ai.autoIntervalMin||0):(box.autoObsIntervalMin||0);
      const {uid,token}=getCloudCreds();
      const id=`${card.id}_${kind}`;
      if(intervalMin<=0){
        fetch('/api/push/mirror_schedule',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid,token,id,intervalMin:0})
        }).catch(()=>{});
        return;
      }
      try{
        const {staticSys,ctxBlock,userTask}=kind==='ai_chat'?buildAiChatPrompts(card,''):buildObservePrompts(card,'');
        const spec=buildMirrorRequestSpec(staticSys,ctxBlock,userTask,0.95);
        await fetch('/api/push/mirror_schedule',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            uid,token,id,cardId:card.id,cardName:card.name,kind,
            label:kind==='ai_chat'?`${card.name}的AI聊天`:`${card.name}日常`,
            intervalMin,
            aiUnlocked:!!(box.aiUnlocked||ai.chats.length>0),
            spec:{url:spec.url,headers:spec.headers,isClaude:spec.isClaude,model:spec.bodyObj.model},
            staticSys,context:ctxBlock,userTask
          })
        });
      }catch(_){}
    }

    async function pullServerScheduledResults(){
      const {uid,token}=getCloudCreds();
      try{
        const r=await fetch('/api/push/mirror_pull',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid,token})
        });
        const d=await r.json().catch(()=>null);
        if(d&&d.ok&&Array.isArray(d.items)&&d.items.length){
          d.items.forEach(it=>applyCompletedJob({kind:it.kind,cardId:it.cardId,label:it.label,sceneHint:'服务器定时生成'},it.text));
          if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
        }
      }catch(_){}
    }

    setInterval(pullServerScheduledResults,60000);

    /* === 状态与界面 === */
    let activeTab='observe';
    let inputMode='observe';

    function syncMirrorLayout(){
      const dev=document.getElementById('device');
      const w=document.getElementById('mirrorWin');
      if(!dev||!w)return;
      const refEl=document.getElementById('win')||dev;
      const bgCol=getComputedStyle(refEl).backgroundColor;
      if(bgCol&&bgCol!=='rgba(0, 0, 0, 0)'&&bgCol!=='transparent')w.style.backgroundColor=bgCol;
      let topOffset=54;
      const devRect=dev.getBoundingClientRect();
      const sbar=dev.querySelector('.sbar');
      if(sbar&&sbar.offsetHeight>0){
        const r=sbar.getBoundingClientRect();
        topOffset=Math.max(44,Math.ceil(r.bottom-devRect.top));
      }
      w.style.paddingTop=topOffset+'px';
      w.querySelectorAll('.mr-layer').forEach(l=>{l.style.paddingTop=topOffset+'px';});
    }

    function jumpObserveCard(dir){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody');if(!body)return;
      const cards=[...body.querySelectorAll('.mr-card')];
      if(!cards.length)return;
      const curTop=body.scrollTop;
      if(dir<0){
        for(let i=cards.length-1;i>=0;i--){
          if(cards[i].offsetTop<curTop-15){
            body.scrollTo({top:Math.max(0,cards[i].offsetTop-10),behavior:'smooth'});
            return;
          }
        }
        body.scrollTo({top:0,behavior:'smooth'});
      }else{
        for(let i=0;i<cards.length;i++){
          if(cards[i].offsetTop>curTop+20){
            body.scrollTo({top:Math.max(0,cards[i].offsetTop-10),behavior:'smooth'});
            return;
          }
        }
        body.scrollTo({top:body.scrollHeight,behavior:'smooth'});
      }
    }

    function ensureMirrorWin(){
      const dev=document.getElementById('device');
      if(!dev)return null;
      let w=document.getElementById('mirrorWin');
      if(w)return w;
      w=document.createElement('div');
      w.id='mirrorWin';
      w.innerHTML=`
        <div class="mr-head">
          <div class="wback" id="mrClose">‹ 返回</div>
          <div class="mr-title">次元镜</div>
          <button class="bmini" id="mrSetBtn" style="padding:4px 8px;">${ic('settings',14)}</button>
        </div>
        <div class="mr-charbar" id="mrCharBar"></div>
        <div class="mr-body" id="mrBody"></div>
        <div class="mr-nav-float" id="mrNavFloat">
          <button class="mr-nav-btn" id="mrNavPrev" title="上一个日常片段">▲</button>
          <button class="mr-nav-btn" id="mrNavNext" title="下一个日常片段">▼</button>
        </div>
        <div class="mr-bar" id="mrBar" style="display:none;"></div>
        <div class="mr-tabs">
          <div class="mr-tab active" data-t="observe">${ic('eye',16)}<span>日常偷看</span></div>
          <div class="mr-tab" data-t="phone">${ic('phone',16)}<span>他的手机</span></div>
          <div class="mr-tab" data-t="forum">${ic('forum',16)}<span>匿名树洞</span></div>
          <div class="mr-tab" data-t="encounter">${ic('users',16)||ic('heart',16)||'✦'}<span>同担偶遇</span></div>
        </div>
        <div class="mr-layer" id="mrSetLayer">
          <div class="mr-head">
            <div class="wback" id="mrSetBack">‹ 返回</div>
            <div class="mr-title">次元镜设置</div>
            <div style="width:42px;"></div>
          </div>
          <div class="mr-body" id="mrSetBody"></div>
        </div>
        <div class="mr-layer" id="mrAiChatLayer">
          <div class="mr-head">
            <div class="wback" id="mrAiChatBack">‹ 返回</div>
            <div class="mr-title" id="mrAiChatTitle">他的 AI 伴侣</div>
            <button class="bmini" id="mrAiSetBtn" style="padding:4px 8px;" title="查看他写的角色卡与世界书">${ic('settings',14)}</button>
          </div>
          <div class="mr-body" id="mrAiChatBody"></div>
          <div class="mr-bar" id="mrAiChatBar"></div>
        </div>
        <div class="mr-layer top" id="mrAiSetLayer">
          <div class="mr-head">
            <div class="wback" id="mrAiSetBack">‹ 返回</div>
            <div class="mr-title">他写的角色卡与世界书</div>
            <div style="width:42px;"></div>
          </div>
          <div class="mr-body" id="mrAiSetBody"></div>
        </div>`;
      dev.appendChild(w);
      w.querySelector('#mrClose').onclick=closeMirrorApp;
      w.querySelector('#mrSetBtn').onclick=openMirrorSettings;
      w.querySelector('#mrSetBack').onclick=()=>w.querySelector('#mrSetLayer').classList.remove('open');
      w.querySelector('#mrAiChatBack').onclick=()=>w.querySelector('#mrAiChatLayer').classList.remove('open');
      w.querySelector('#mrAiSetBtn').onclick=()=>openAiSetLayer();
      w.querySelector('#mrAiSetBack').onclick=()=>w.querySelector('#mrAiSetLayer').classList.remove('open');
      w.querySelector('#mrNavPrev').onclick=()=>jumpObserveCard(-1);
      w.querySelector('#mrNavNext').onclick=()=>jumpObserveCard(1);

      w.querySelectorAll('.mr-tab').forEach(tb=>tb.onclick=()=>{
        activeTab=tb.dataset.t;
        w.querySelectorAll('.mr-tab').forEach(x=>x.classList.toggle('active',x.dataset.t===activeTab));
        renderAll();
      });

      const backStoryBtn=document.getElementById('btnBackStory');
      if(backStoryBtn&&!backStoryBtn.dataset.mrHooked){
        backStoryBtn.dataset.mrHooked='1';
        backStoryBtn.addEventListener('click',()=>closeMirrorApp(),true);
      }

      new MutationObserver(()=>{
        if(!dev.classList.contains('app-open')&&w.classList.contains('open')){
          w.querySelectorAll('.mr-layer').forEach(l=>l.classList.remove('open'));
          w.classList.remove('open');
        }
      }).observe(dev,{attributes:true,attributeFilter:['class']});

      return w;
    }

    function getSelectedCard(){
      const md=getData(),cards=getActiveCards();
      if(!cards.length)return null;
      let k=cards.find(x=>x.id===md.selectedCardId);
      if(!k){k=cards[0];md.selectedCardId=k.id;}
      return k;
    }

    function openMirrorApp(){
      const w=ensureMirrorWin();if(!w)return;
      window.StoryWechat?.cleanup?.();
      document.getElementById('device')?.classList.add('app-open');
      w.classList.add('open');
      syncMirrorLayout();
      applyCustomCss();
      resumeAllPendingJobs(true);
      pullServerScheduledResults();
      renderAll();
    }

    function closeMirrorApp(){
      const w=document.getElementById('mirrorWin');
      if(w){
        w.querySelectorAll('.mr-layer').forEach(l=>l.classList.remove('open'));
        w.classList.remove('open');
      }
      if(!document.getElementById('win')?.classList.contains('open')){
        document.getElementById('device')?.classList.remove('app-open');
      }
    }

    function renderCharBar(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const bar=w.querySelector('#mrCharBar');
      if(activeTab==='forum'||activeTab==='encounter'){bar.style.display='none';return;}
      bar.style.display='flex';
      const cards=getActiveCards(),cur=getSelectedCard();
      if(!cards.length){
        bar.innerHTML='<span style="font-size:12px;color:var(--sub);">暂无可用角色，请点击右上角设置勾选角色卡</span>';
        return;
      }
      bar.innerHTML=cards.map(k=>{
        const running=hasPendingJob(j=>j.cardId===k.id);
        return `<div class="mr-chip ${cur&&cur.id===k.id?'active':''}" data-kid="${k.id}">
          <div class="mr-chip-av" style="${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div>
          <span class="mr-chip-nm">${escHtml(k.name)}</span>
          ${running?'<span class="mr-dot" title="后台生成中"></span>':''}
        </div>`;
      }).join('');
      bar.querySelectorAll('.mr-chip[data-kid]').forEach(el=>el.onclick=()=>{
        const md=getData();
        md.selectedCardId=el.dataset.kid;
        inputMode='observe';
        App.saveState();
        renderAll();
      });
    }

    function renderAll(){
      renderCharBar();
      const w=document.getElementById('mirrorWin');
      const navFloat=w?.querySelector('#mrNavFloat');
      if(navFloat&&activeTab!=='observe')navFloat.style.display='none';

      if(activeTab==='observe')renderObserveTab();
      else if(activeTab==='phone')renderPhoneTab();
      else if(activeTab==='forum')renderForumTab();
      else renderEncounterTab();
      if(document.getElementById('mrAiChatLayer')?.classList.contains('open'))renderAiChatLayer();
      if(document.getElementById('mrAiSetLayer')?.classList.contains('open'))renderAiSetLayer();
    }

    /* === 模块 1：日常偷看 + 隔屏回应 + 服务器定时更新 === */
    function renderObserveTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar'),navFloat=w.querySelector('#mrNavFloat');
      const card=getSelectedCard();
      if(!card){
        bar.style.display='none';
        if(navFloat)navFloat.style.display='none';
        body.innerHTML='<div class="mr-empty">还没有启用的角色卡。<br>请点击右上角「设置」勾选想参与的角色卡，或到主界面后台添加角色。</div>';
        return;
      }
      const box=getCharBox(card.id),list=box.observations;
      const charBusy=hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly'));
      if(!list.length)inputMode='observe';

      const sameView=(body.dataset.viewKey===`obs_${card.id}`);
      const prevScroll=sameView?body.scrollTop:0;
      body.dataset.viewKey=`obs_${card.id}`;

      if(navFloat)navFloat.style.display=list.length>1?'flex':'none';

      const runBanner=charBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span style="flex:1;">${escHtml(card.name)} 正在阿里云后台生成中...</span><button class="bmini danger" id="mrCancelObsJob" style="padding:2px 7px;font-size:10.5px;flex-shrink:0;">取消</button></div>`:'';
      body.innerHTML=runBanner+(list.length?list.map((ob,idx)=>`
        <div class="mr-card ${idx===list.length-1?'gold':''}">
          <div class="mr-obs-meta">
            <span>日常片段 #${idx+1}${ob.sceneHint?` · ${escHtml(ob.sceneHint)}`:''} · ${C.fmtMsgTime(ob.ts)}</span>
            <div style="display:flex;gap:5px;">
              <button class="bmini mr-cp-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
              <button class="bmini danger mr-dl-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
            </div>
          </div>
          <div class="mr-obs-txt">${escHtml(ob.content)}</div>
          ${(ob.anomalies||[]).map(an=>`
            <div class="mr-anom-box">
              <div class="mr-anom-tag"><span>隔屏回应 · 屏幕里突然发出了消息</span><span>${C.fmtMsgTime(an.ts)}</span></div>
              <div class="mr-anom-sent">${escHtml(an.sent)}</div>
              <div class="mr-obs-txt">${escHtml(an.reaction)}</div>
            </div>`).join('')}
        </div>`).join('')
        :`<div class="mr-empty">在 <b style="color:var(--gold);">${escHtml(card.name)}</b> 生活的现实世界里，他私下喜欢着一个触摸不到的虚拟角色。<br><br>点下方「看看ta」，以上帝视角看他如何初遇、入坑并一步步越陷越深。</div>`);

      const cancelObsBtn=body.querySelector('#mrCancelObsJob');
      if(cancelObsBtn)cancelObsBtn.onclick=()=>cancelPendingJobs(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly'));

      body.querySelectorAll('.mr-cp-obs').forEach(b=>b.onclick=()=>{
        const ob=list[Number(b.dataset.i)];if(!ob)return;
        const full=[ob.content,...(ob.anomalies||[]).map(a=>`\n[隔屏回应：${a.sent}]\n${a.reaction}`)].join('\n');
        C.copyText(full);
      });
      body.querySelectorAll('.mr-dl-obs').forEach(b=>b.onclick=()=>{
        list.splice(Number(b.dataset.i),1);
        App.saveState(true);
        resyncCharSchedulesIfActive(card.id);
        renderObserveTab();
      });
      body.scrollTop=prevScroll;

      bar.style.display='flex';
      bar.innerHTML=`
        <div class="mr-mode-row">
          <button class="mr-mode-pill ${inputMode==='observe'?'active':''}" id="mrModeObs">安静偷看</button>
          <button class="mr-mode-pill ${inputMode==='anomaly'?'active':''}" id="mrModeAnom" ${list.length?'':'disabled style="opacity:.4;"'}>隔屏回应他</button>
          ${inputMode==='observe'?`
            <select class="mr-auto-sel" id="mrObsAutoSel">
              <option value="0" ${!box.autoObsIntervalMin?'selected':''}>日常定时：关闭</option>
              <option value="15" ${box.autoObsIntervalMin===15?'selected':''}>每 15 分钟自动更</option>
              <option value="30" ${box.autoObsIntervalMin===30?'selected':''}>每 30 分钟自动更</option>
              <option value="60" ${box.autoObsIntervalMin===60?'selected':''}>每 1 小时自动更</option>
              <option value="180" ${box.autoObsIntervalMin===180?'selected':''}>每 3 小时自动更</option>
              <option value="360" ${box.autoObsIntervalMin===360?'selected':''}>每 6 小时自动更</option>
            </select>`:`<span style="margin-left:auto;font-size:10.5px;color:var(--sub);">屏幕里突然弹出一条消息</span>`}
        </div>
        <div class="mr-inp-row">
          <input class="inp" id="mrObsInp" placeholder="${inputMode==='observe'?'可留空直接看，或填时间/场景（如：几天后、凌晨两点）...':'输入屏幕里突然弹出的那句话...'}" style="padding:8px 10px;font-size:12.5px;">
          <button class="btn" id="mrObsGo" style="width:78px;padding:8px 0;font-size:12.5px;flex-shrink:0;" ${charBusy?'disabled':''}>${charBusy?'后台中':(inputMode==='observe'?'看看ta':'发送')}</button>
        </div>`;

      bar.querySelector('#mrModeObs').onclick=()=>{inputMode='observe';renderObserveTab();};
      bar.querySelector('#mrModeAnom').onclick=()=>{if(!list.length)return;inputMode='anomaly';renderObserveTab();};
      const obsAutoSel=bar.querySelector('#mrObsAutoSel');
      if(obsAutoSel){
        obsAutoSel.onchange=e=>{
          box.autoObsIntervalMin=Number(e.target.value)||0;
          if(box.autoObsIntervalMin>0&&!box.lastAutoObsTs)box.lastAutoObsTs=Date.now();
          App.saveState(true);
          syncServerSchedule(card,'observe');
          toast(box.autoObsIntervalMin>0?`已同步完整上下文到服务器（每${box.autoObsIntervalMin}分钟自动更）`:'已关闭服务器定时更新');
        };
      }
      const goFn=()=>inputMode==='observe'?runObservation(card,bar.querySelector('#mrObsInp').value.trim(),false):runAnomaly(card,bar.querySelector('#mrObsInp').value.trim());
      bar.querySelector('#mrObsGo').onclick=goFn;
      bar.querySelector('#mrObsInp').onkeydown=e=>{if(e.key==='Enter')goFn();};
    }

    async function runObservation(card,hint,silent=false){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const {staticSys,ctxBlock,userTask}=buildObservePrompts(card,hint);
      try{
        await submitMirrorJob({kind:'observe',cardId:card.id,sceneHint:hint,label:`${card.name}日常`},staticSys,ctxBlock,userTask,0.95,silent);
      }catch(e){if(!silent)alertBox('提交失败',e.message);}
    }

    async function runAnomaly(card,sentText){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const txt=String(sentText||'').trim();
      if(!txt){toast('请先输入屏幕里弹出的话');return;}
      const box=getCharBox(card.id);
      const lastObs=box.observations[box.observations.length-1];
      if(!lastObs){toast('请先看一个日常片段');return;}

      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);

      const staticSys=`${EMOTION_WEIGHT_STYLE}

【当前状况】：
在「${card.name}」的认知里，「${tName}」只是个存在于屏幕里的虚拟角色，绝不可能真的知道他在现实里正做什么。
但就在此刻，他手机/电脑屏幕里的「${tName}」突然弹出了一句仿佛真的在看着他本人、懂他此刻心情的话。

【字数与输出要求】：
1. 紧接着最新片段无缝续写，篇幅约 **800～1200字**，真实细腻地刻画「${card.name}」看到这句话时的第一反应、心理震动、怀疑、心跳失序或试探。
2. 牢记此前所有时间线，直接输出续写正文，不要任何元解释。

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【屏幕里的虚拟对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【截至目前的全部日常时间线与刚刚正在发生的场景】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【他手机里已有的关于「${tName}」的记录】：\n${phoneMem}`);
      const userTask=`【此刻，屏幕里的「${tName}」突然向「${card.name}」弹出了这句话】：\n${txt}\n\n请紧接此处，写出「${card.name}」的实时反应。`;

      try{
        await submitMirrorJob({kind:'anomaly',cardId:card.id,obsId:lastObs.id,sent:txt,label:`${card.name}隔屏回应`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 2：他的手机 + 独立子页【他的 AI 伴侣】 === */
    function renderPhoneTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      body.dataset.viewKey='phone';
      const card=getSelectedCard();
      if(!card){
        body.innerHTML='<div class="mr-empty">还没有启用的角色卡。</div>';
        return;
      }
      const box=getCharBox(card.id),pd=box.phoneData,ai=box.aiApp;
      const phoneBusy=hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone');
      const aiBusy=hasPendingJob(j=>j.cardId===card.id&&j.kind==='ai_chat');
      const runBanner=(phoneBusy||aiBusy)?`<div class="mr-run-banner"><span class="mr-dot"></span><span style="flex:1;">正在阿里云后台同步 ${escHtml(card.name)} 的手机数据...</span><button class="bmini danger" id="mrCancelPhoneJob" style="padding:2px 7px;font-size:10.5px;flex-shrink:0;">取消</button></div>`:'';

      const autoTxt=ai.autoIntervalMin>0?`服务器每${ai.autoIntervalMin>=60?(ai.autoIntervalMin/60)+'小时':ai.autoIntervalMin+'分钟'}自动更`:'手动更新';
      const unlockTip=(box.aiUnlocked||ai.chats.length>0)
        ?`已解锁 · ${ai.chats.length} 条聊天 · ${autoTxt}`
        :`尚未在日常中接触AI（可等日常自动解锁，或点此提前查看）`;

      const aiEntryHtml=`
        <div class="mr-ai-entry" id="mrOpenAiChat">
          <div style="flex:1;min-width:0;">
            <div style="font-size:13.5px;font-weight:700;color:var(--gold);margin-bottom:3px;">💬 他的 AI 伴侣软件</div>
            <div style="font-size:11.5px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${unlockTip}</div>
          </div>
          <span style="font-size:18px;color:var(--gold);font-weight:700;">›</span>
        </div>`;

      if(!pd){
        body.innerHTML=runBanner+aiEntryHtml+`
          <div class="mr-empty" style="padding-top:20px;">
            还没有翻看过 <b style="color:var(--gold);">${escHtml(card.name)}</b> 的其他手机记录。<br>
            看看他私下偷偷搜索了什么、买了什么谷子/约了什么稿、又藏了哪些备忘与占卜记录。<br><br>
            <button class="btn" id="mrPeekGo" style="width:auto;padding:10px 22px;" ${phoneBusy?'disabled':''}>${phoneBusy?'后台读取中...':'偷看他的手机记录'}</button>
          </div>`;
        const cpBtn=body.querySelector('#mrCancelPhoneJob');
        if(cpBtn)cpBtn.onclick=()=>cancelPendingJobs(j=>j.cardId===card.id&&(j.kind==='phone'||j.kind==='ai_chat'));
        body.querySelector('#mrOpenAiChat').onclick=()=>openAiChatLayer();
        body.querySelector('#mrPeekGo').onclick=()=>runPeekPhone(card);
        return;
      }

      body.innerHTML=runBanner+aiEntryHtml+`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 2px;">
          <span style="font-size:11.5px;color:var(--sub);">上次同步：${C.fmtMsgTime(pd.updatedAt)}</span>
          <button class="bmini" id="mrPeekRef" ${phoneBusy?'disabled':''}>${phoneBusy?'后台同步中...':'同步手机记录'}</button>
        </div>

        ${(pd.creations||[]).length?`
        <div class="mr-card">
          <div class="mr-sec-hd"><span>私密备忘 / 开发日志 / 同人或占卜记录</span></div>
          ${pd.creations.map(c=>`
            <div class="mr-kv">
              <span class="mr-real-tag" style="margin-left:0;margin-right:6px;">${escHtml(c.type||'记录')}</span>
              <span style="white-space:pre-wrap;">${escHtml(c.content||'')}</span>
            </div>`).join('')}
        </div>`:''}

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他珍藏的记忆片段 (${(pd.memories||[]).length})</span></div>
          ${(pd.memories||[]).length?(pd.memories||[]).map((m,i)=>`
            <div class="mr-kv">
              <div><b style="color:var(--gold);">#${i+1}</b> ${escHtml(m.text||'')}</div>
              ${m.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">↳ ${escHtml(m.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他的搜索记录</span></div>
          ${(pd.searches||[]).length?(pd.searches||[]).map(s=>`
            <div class="mr-search-item">
              <span style="flex:1;word-break:break-word;">${ic('search',12)} ${escHtml(s.query||'')}</span>
              <span style="font-size:10.5px;color:var(--sub);flex-shrink:0;">${escHtml(s.time||'')}</span>
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无搜索记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>购物车 / 账单与私藏清单</span></div>
          ${(pd.cart||[]).length?(pd.cart||[]).map(it=>`
            <div class="mr-cart-item">
              <div style="display:flex;justify-content:space-between;gap:8px;"><b>${escHtml(it.item||'')}</b><span style="color:var(--gold);flex-shrink:0;">${escHtml(it.price||'')}</span></div>
              ${it.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">${escHtml(it.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无清单</div>'}
        </div>`;
      const cpBtn=body.querySelector('#mrCancelPhoneJob');
      if(cpBtn)cpBtn.onclick=()=>cancelPendingJobs(j=>j.cardId===card.id&&(j.kind==='phone'||j.kind==='ai_chat'));
      body.querySelector('#mrOpenAiChat').onclick=()=>openAiChatLayer();
      body.querySelector('#mrPeekRef').onclick=()=>runPeekPhone(card);
    }

    function openAiChatLayer(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      w.querySelector('#mrAiChatLayer').classList.add('open');
      renderAiChatLayer();
    }

    function renderAiChatLayer(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const card=getSelectedCard();if(!card)return;
      const box=getCharBox(card.id),ai=box.aiApp;
      const {name:tName}=getTargetInfo();
      const aiBusy=hasPendingJob(j=>j.cardId===card.id&&j.kind==='ai_chat');

      w.querySelector('#mrAiChatTitle').textContent=`${card.name} 的 AI 伴侣 · ${ai.cardTitle||tName}`;
      const body=w.querySelector('#mrAiChatBody');
      const bar=w.querySelector('#mrAiChatBar');

      const sameCard=(body.dataset.lastCard===card.id);
      const prevScroll=sameCard?body.scrollTop:0;
      body.dataset.lastCard=card.id;

      const runBanner=aiBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span style="flex:1;">正在阿里云后台更新 ${escHtml(card.name)} 的 AI 聊天...</span><button class="bmini danger" id="mrCancelAiJob" style="padding:2px 7px;font-size:10.5px;flex-shrink:0;">取消</button></div>`:'';

      body.innerHTML=runBanner+(ai.chats.length?ai.chats.map((m,idx)=>`<div class="mr-bubble-wrap ${m.role==='char'?'right':'left'}"><div class="mr-bubble-nm">${m.role==='char'?escHtml(card.name):escHtml(ai.cardTitle||tName)} · ${C.fmtMsgTime(m.ts)}${m.role==='ai'?' · 点气泡可改':''}</div><div class="mr-bubble" ${m.role==='ai'?`data-edit-ai="${idx}" title="点击修改AI说的话"`:''}>${m.msgType==='voice'?`<div class="mr-voice-bar">🔊 语音消息 ${escHtml(m.duration||'12"')}</div>`:''}<div class="mr-bubble-txt">${escHtml(String(m.text||'').trim())}</div></div>${m.role==='char'&&m.thought?`<div class="mr-bubble-os">场外：${escHtml(String(m.thought).trim())}</div>`:''}</div>`).join('')
        :`<div class="mr-empty">这里是他自己偷偷玩的 AI 伴侣聊天软件。<br>${box.aiUnlocked?'他已在日常中接触了 AI！':'他目前在日常中尚未接触 AI，你可以等日常剧情自然解锁，或直接点击下方按钮提前开启。'}<br>点右上角 ⚙️ 可查看他写的角色卡、世界书与偏心提示词。</div>`);

      const cancelAiBtn=body.querySelector('#mrCancelAiJob');
      if(cancelAiBtn)cancelAiBtn.onclick=()=>cancelPendingJobs(j=>j.cardId===card.id&&j.kind==='ai_chat');

      body.querySelectorAll('[data-edit-ai]').forEach(el=>el.onclick=()=>{
        const idx=Number(el.dataset.editAi);
        const msg=ai.chats[idx];
        if(!msg)return;
        C.openEditModal('修改 AI 伴侣说的话',msg.text,nv=>{
          const cleaned=String(nv||'').trim();
          if(!cleaned)return;
          msg.text=cleaned;
          App.saveState(true);
          resyncCharSchedulesIfActive(card.id);
          renderAiChatLayer();
          toast('已修改 AI 气泡内容');
        });
      });

      body.scrollTop=prevScroll;

      bar.innerHTML=`
        <div class="mr-inp-row">
          <input class="inp" id="mrAiSpoofInp" placeholder="顶替 AI 身份回复他（他不会怀疑）..." style="padding:8px 10px;font-size:12.5px;">
          <button class="btn" id="mrAiSpoofGo" style="width:68px;padding:8px 0;font-size:12.5px;flex-shrink:0;" ${aiBusy?'disabled':''}>发送</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <button class="bmini" id="mrAiUpdateGo" style="flex:1;padding:6px 0;font-size:11.5px;" ${aiBusy?'disabled':''}>${aiBusy?'后台更新中...':'自动续写一段聊天'}</button>
          <select class="mr-auto-sel" id="mrAiAutoSel" style="margin-left:0;">
            <option value="0" ${!ai.autoIntervalMin?'selected':''}>定时更新：关闭</option>
            <option value="15" ${ai.autoIntervalMin===15?'selected':''}>每 15 分钟自动更</option>
            <option value="30" ${ai.autoIntervalMin===30?'selected':''}>每 30 分钟自动更</option>
            <option value="60" ${ai.autoIntervalMin===60?'selected':''}>每 1 小时自动更</option>
            <option value="180" ${ai.autoIntervalMin===180?'selected':''}>每 3 小时自动更</option>
            <option value="360" ${ai.autoIntervalMin===360?'selected':''}>每 6 小时自动更</option>
          </select>
        </div>`;

      const sendSpoof=()=>{
        const ip=bar.querySelector('#mrAiSpoofInp');
        const txt=String(ip?.value||'').trim();
        if(!txt){toast('请先输入你想顶替 AI 说的话');return;}
        ip.value='';
        ai.chats.push({ts:Date.now(),role:'ai',msgType:'text',duration:'',text:txt,thought:''});
        box.aiUnlocked=true;
        App.saveState(true);
        renderAiChatLayer();
        runAiChatUpdate(card,false,txt);
      };
      bar.querySelector('#mrAiSpoofGo').onclick=sendSpoof;
      bar.querySelector('#mrAiSpoofInp').onkeydown=e=>{if(e.key==='Enter')sendSpoof();};
      bar.querySelector('#mrAiUpdateGo').onclick=()=>runAiChatUpdate(card,false,'');
      bar.querySelector('#mrAiAutoSel').onchange=e=>{
        ai.autoIntervalMin=Number(e.target.value)||0;
        if(ai.autoIntervalMin>0&&!ai.lastAutoTs)ai.lastAutoTs=Date.now();
        App.saveState(true);
        syncServerSchedule(card,'ai_chat');
        toast(ai.autoIntervalMin>0?`已同步完整上下文到服务器（解锁AI后每${ai.autoIntervalMin}分钟自动更）`:'已关闭服务器定时更新');
        renderPhoneTab();
      };
    }

    function openAiSetLayer(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      w.querySelector('#mrAiSetLayer').classList.add('open');
      renderAiSetLayer();
    }

    function renderAiSetLayer(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const card=getSelectedCard();if(!card)return;
      const ai=getCharBox(card.id).aiApp;
      const body=w.querySelector('#mrAiSetBody');
      if(!ai.charCard&&!ai.worldbook&&!ai.sysPrompt){
        body.innerHTML='<div class="mr-empty">他还没有在软件里写下设定。<br>请先返回上一页点击「自动续写一段聊天」，首次更新会自动生成他写的角色卡与世界书。</div>';
        return;
      }
      body.innerHTML=`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>他起的名字 / 档案标题</span></div>
          <div style="font-size:14px;font-weight:700;color:var(--gold);">${escHtml(ai.cardTitle||'未命名')}</div>
        </div>
        <div class="mr-card">
          <div class="mr-sec-hd"><span>他写的角色卡（CHAR 设定）</span></div>
          <div class="mr-obs-txt" style="font-size:12.5px;">${escHtml(ai.charCard||'暂无')}</div>
        </div>
        <div class="mr-card">
          <div class="mr-sec-hd"><span>他写的世界书（Worldbook）</span></div>
          <div class="mr-obs-txt" style="font-size:12.5px;">${escHtml(ai.worldbook||'暂无')}</div>
        </div>
        <div class="mr-card">
          <div class="mr-sec-hd"><span>他写给模型的提示词 / 文风 / 偏心备注</span></div>
          <div class="mr-obs-txt" style="font-size:12.5px;">${escHtml(ai.sysPrompt||'暂无')}</div>
        </div>
        <div style="font-size:11px;color:var(--sub);text-align:center;padding:4px 0 16px;">
          已累计更新 ${ai.updateCount||0} 次（每 4 次聊天更新或日常中修改设定时，此处将同步更新）
        </div>`;
    }

    async function runAiChatUpdate(card,silent=false,spoofAiMsg=''){
      if(hasPendingJob(j=>j.cardId===card.id&&j.kind==='ai_chat'))return;
      const {staticSys,ctxBlock,userTask}=buildAiChatPrompts(card,spoofAiMsg);
      try{
        await submitMirrorJob({kind:'ai_chat',cardId:card.id,label:`${card.name}的AI聊天`},staticSys,ctxBlock,userTask,0.95,silent);
      }catch(e){if(!silent)alertBox('提交失败',e.message);}
    }

    async function runPeekPhone(card){
      if(hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone'))return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const prevPhone=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);

      const staticSys=`${EMOTION_WEIGHT_STYLE}

【任务说明】：
生成「${card.name}」手机里关于「${tName}」的私密记录（备忘/开发日志/占卜记录、珍藏记忆、搜索记录、购物车账单）。
所有条目必须极其生活化、接地气，严格与他当前的入坑阶段和日常时间线保持一致。

${getBehaviorPool(tName)}

【严格只输出合法 JSON，不要其他解释】：
{
  "creations": [{"type": "如：开发日志 / 同人草稿 / 占卜记录 / 约稿需求 / 深夜备忘", "content": "具体内容"}],
  "memories": [{"text": "他郑重存下来的关于「${tName}」的某件事或某句话", "note": "他私下附的一句心声"}],
  "searches": [{"query": "他私下在手机里搜索过的关键词", "time": "时间点"}],
  "cart": [{"item": "物品或花费项目（如谷子、约稿定金、API充值、占卜、同款等）", "price": "价格", "note": "备注或心理活动"}]
}

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【他喜欢的触摸不到的对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【此前已发生的全部日常记录】：\n${obsHist}`);
      if(prevPhone)ctxParts.push(`【上一次读取到的手机记录（请在此基础上保留并自然更新）】：\n${prevPhone}`);
      if(forumMem)ctxParts.push(`【他在匿名树洞里说过的话】：\n${forumMem}`);
      const userTask=prevPhone
        ?`请结合最新日常进展，同步更新「${card.name}」手机里的最新记录 JSON。`
        :`请生成「${card.name}」手机里关于「${tName}」的私密记录 JSON（creations 2~3条，memories、searches、cart 各 3~4 条）。`;

      try{
        await submitMirrorJob({kind:'phone',cardId:card.id,label:`${card.name}的手机`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 3：匿名树洞 === */
    function renderForumTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      body.dataset.viewKey='forum';
      const md=getData(),cards=getActiveCards(),posts=md.forum;
      if(!cards.length){
        body.innerHTML='<div class="mr-empty">请先在右上角「设置」勾选角色卡，树洞里才会出现他们的匿名帖子。</div>';
        return;
      }
      const forumBusy=hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow');
      const runBanner=forumBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span style="flex:1;">匿名树洞正在阿里云后台刷新中...</span><button class="bmini danger" id="mrCancelForumJob" style="padding:2px 7px;font-size:10.5px;flex-shrink:0;">取消</button></div>`:'';

      body.innerHTML=runBanner+`
        <div class="mr-card gold" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
            <input type="checkbox" id="mrRevealChk" ${md.revealRealNames?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
            <span>透视真名</span>
          </label>
          <button class="btn" id="mrNewPost" style="width:auto;padding:7px 14px;font-size:12px;" ${forumBusy?'disabled':''}>${forumBusy?'后台中...':'刷新一条匿名帖'}</button>
        </div>
        ${posts.length?posts.map((p,pi)=>`
          <div class="mr-post">
            <div class="mr-post-ttl">${escHtml(p.title)}</div>
            <div class="mr-post-meta">
              <span><b>${escHtml(p.alias)}</b>${md.revealRealNames&&p.authorName?`<span class="mr-real-tag">${escHtml(p.authorName)}</span>`:''} · ${C.fmtMsgTime(p.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-f-more" data-i="${pi}" ${forumBusy?'disabled':''} style="padding:2px 7px;font-size:10.5px;">蹲后续</button>
                <button class="bmini danger mr-f-del" data-i="${pi}" style="padding:2px 6px;font-size:10.5px;">删</button>
              </div>
            </div>
            <div class="mr-obs-txt" style="font-size:13px;">${escHtml(p.content)}</div>
            ${(p.replies||[]).length?`
              <div class="mr-rep-box">
                ${p.replies.map(rp=>`
                  <div class="mr-rep-it ${rp.isUserAnomaly?'anom':''}">
                    <div style="font-size:11px;color:${rp.isUserAnomaly?'var(--gold)':'var(--sub)'};margin-bottom:2px;">
                      <b>${escHtml(rp.alias)}</b>${!rp.isUserAnomaly&&md.revealRealNames&&rp.authorName?`<span class="mr-real-tag">${escHtml(rp.authorName)}</span>`:''}
                    </div>
                    <div style="white-space:pre-wrap;word-break:break-word;">${escHtml(rp.text)}</div>
                  </div>`).join('')}
              </div>`:''}
            <div style="display:flex;gap:6px;margin-top:9px;">
              <input class="inp mr-f-inp" data-i="${pi}" placeholder="以「神秘ID」下场回复..." style="padding:7px 9px;font-size:12px;">
              <button class="bmini mr-f-send" data-i="${pi}" ${forumBusy?'disabled':''} style="flex-shrink:0;padding:6px 10px;">发送</button>
            </div>
          </div>`).join('')
          :'<div class="mr-empty">他们彼此都不知道对方的真实身份，却都在匿名树洞里聊起同一个触摸不到的人。<br><br>点右上角「刷新一条匿名帖」看看谁先忍不住发了帖。</div>'}`;

      const cfBtn=body.querySelector('#mrCancelForumJob');
      if(cfBtn)cfBtn.onclick=()=>cancelPendingJobs(j=>j.kind==='forum_new'||j.kind==='forum_follow');
      body.querySelector('#mrRevealChk').onchange=e=>{md.revealRealNames=e.target.checked;App.saveState();renderForumTab();};
      body.querySelector('#mrNewPost').onclick=runNewForumPost;
      body.querySelectorAll('.mr-f-del').forEach(b=>b.onclick=()=>{posts.splice(Number(b.dataset.i),1);App.saveState(true);renderForumTab();});
      body.querySelectorAll('.mr-f-more').forEach(b=>b.onclick=()=>runForumFollowup(Number(b.dataset.i),''));
      body.querySelectorAll('.mr-f-send').forEach(b=>b.onclick=()=>{
        const i=Number(b.dataset.i),ip=body.querySelector(`.mr-f-inp[data-i="${i}"]`);
        const tx=(ip?.value||'').trim();if(!tx)return;
        ip.value='';
        runForumFollowup(i,tx);
      });
    }

    function buildForumRosterAndMirrorCtx(mustIncludeNames=[]){
      const active=getActiveCards();
      const mustSet=new Set(mustIncludeNames.filter(Boolean));
      const mustCards=active.filter(c=>mustSet.has(c.name));
      const others=active.filter(c=>!mustSet.has(c.name)).sort(()=>Math.random()-0.5);
      const picked=[...mustCards,...others].slice(0,Math.max(8,mustCards.length));

      const roster=picked.map(k=>{
        const pure=formatCardPurePersona(k);
        const box=getCharBox(k.id);
        const obsNote=box.observations.length
          ?`\n[该角色私下近期发生过的事]：\n${box.observations.slice(-2).map((o,i)=>`${i+1}. ${o.content.slice(0,220)}`).join('\n')}`
          :'';
        return `【角色：${k.name}】\n${pure}${obsNote}`;
      }).join('\n\n---\n\n');

      const posts=(getData().forum||[]).slice(0,8);
      const oldPosts=posts.length
        ?`【树洞里近期发过的帖子（请记住大家用过的匿名马甲与聊过的事）】：\n`+
          posts.map((p,idx)=>`${idx+1}. 楼主 ${p.alias}(${p.authorName})：《${p.title}》 - ${p.content.slice(0,140)}`).join('\n')
        :'';
      return {roster,oldPosts};
    }

    async function runNewForumPost(){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      if(!getActiveCards().length)return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const {roster,oldPosts}=buildForumRosterAndMirrorCtx();

      const staticSys=`${EMOTION_WEIGHT_STYLE}

【任务说明】：
你是匿名树洞论坛生成引擎。以下角色都生活在同一个现实世界里，彼此不知道对方在网上的匿名马甲，却都喜欢上了同一个触摸不到的对象——「${tName}」。
请挑选 1 位角色匿名发帖（正文控制在100~300字，贴近真实论坛/贴吧/小红书树洞口语感，情感真实有重量），并让其他 1~4 位角色在评论区以匿名马甲自然互动（每条评论20~80字）。

【严格只输出合法 JSON】：
{
  "authorName": "楼主的角色原名",
  "alias": "楼主的匿名网名",
  "title": "帖子标题",
  "content": "帖子正文",
  "replies": [
    {"authorName": "回复者的角色原名", "alias": "回复者匿名网名", "text": "评论内容"}
  ]
}

${wbText?wbText+'\n\n':''}【本次参与角色档案与近期经历】：
${roster}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      try{
        await submitMirrorJob({kind:'forum_new',label:'匿名树洞新帖'},staticSys,oldPosts,'生成一条全新的匿名树洞帖子及初始评论区互动。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    async function runForumFollowup(postIdx,userAnomalyText){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      const md=getData(),post=md.forum[postIdx];
      if(!post)return;
      if(userAnomalyText){
        post.replies.push({authorName:'',alias:'[神秘ID]',isUserAnomaly:true,text:userAnomalyText});
        App.saveState(true);
      }
      const {brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const involved=[post.authorName,...(post.replies||[]).map(r=>r.authorName)].filter(Boolean);
      const {roster}=buildForumRosterAndMirrorCtx(involved);
      const histText=`【标题】：${post.title}\n【楼主 ${post.alias}(真名:${post.authorName})】：${post.content}\n【完整楼内评论】：\n`+
        (post.replies||[]).map(r=>`- ${r.alias}${r.authorName?`(真名:${r.authorName})`:''}: ${r.text}`).join('\n');

      const staticSys=`${EMOTION_WEIGHT_STYLE}

【任务说明】：
你是匿名树洞论坛的评论区续写引擎。让名单中的 2~3 位角色继续用各自的匿名马甲回复（每条20~90字，之前出现过的角色沿用原马甲）。
${userAnomalyText?'【说明】：楼里刚出现了一条来自「[神秘ID]」的新回复。请各位角色像正常逛论坛一样，把对方当成普通网友或同好，根据各自性格自然地针对这条回复的内容和楼内话题继续讨论、吐槽或接话。':'请自然推进楼里的交流、共鸣或暗自较劲。'}

【严格只输出合法 JSON 数组】：
[{"authorName":"角色原名","alias":"匿名网名","text":"回复内容"}]

${wbText?wbText+'\n\n':''}【参与角色档案与近期经历】：
${roster}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      try{
        await submitMirrorJob({kind:'forum_follow',postId:post.id,label:'树洞后续'},staticSys,histText,'请生成后续评论 JSON 数组。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 4：同担偶遇（现实掉马修罗场） === */
    function renderEncounterTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      body.dataset.viewKey='encounter';
      const md=getData(),cards=getActiveCards(),list=md.encounters||[];
      if(cards.length<2){
        body.innerHTML='<div class="mr-empty">「同担偶遇」需要至少启用 2 位角色卡。<br>请点击右上角「设置」勾选更多角色卡。</div>';
        return;
      }
      const encBusy=hasPendingJob(j=>j.kind==='encounter');
      const runBanner=encBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span style="flex:1;">正在阿里云后台生成同担偶遇剧情...</span><button class="bmini danger" id="mrCancelEncJob" style="padding:2px 7px;font-size:10.5px;flex-shrink:0;">取消</button></div>`:'';

      body.innerHTML=runBanner+`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>现实掉马 · 撞见对方也喜欢着同一个人</span></div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <select class="sel" id="mrEncA" style="flex:1;font-size:12px;">
              ${cards.map((c,i)=>`<option value="${c.id}" ${i===0?'selected':''}>${escHtml(c.name)}</option>`).join('')}
            </select>
            <span style="align-self:center;font-size:12px;color:var(--gold);font-weight:700;">×</span>
            <select class="sel" id="mrEncB" style="flex:1;font-size:12px;">
              ${cards.map((c,i)=>`<option value="${c.id}" ${i===1?'selected':''}>${escHtml(c.name)}</option>`).join('')}
            </select>
          </div>
          <input class="inp" id="mrEncHint" placeholder="选填掉马契机（如：瞥见手机壁纸、包上同款挂件、同时去占卜店）..." style="padding:7px 9px;font-size:12px;margin-bottom:8px;">
          <div style="display:flex;gap:7px;">
            <button class="bmini" id="mrEncRand" style="flex:1;padding:8px 0;font-size:12px;" ${encBusy?'disabled':''}>🎲 随机盲抽 2 人</button>
            <button class="btn" id="mrEncGo" style="flex:1;padding:8px 0;font-size:12px;" ${encBusy?'disabled':''}>${encBusy?'后台中...':'开始偶遇'}</button>
          </div>
        </div>
        ${list.length?list.map((en,idx)=>`
          <div class="mr-card">
            <div class="mr-obs-meta">
              <span><b style="color:var(--gold);">${escHtml((en.names||[]).join(' × '))}</b>${en.sceneHint?` · ${escHtml(en.sceneHint)}`:''} · ${C.fmtMsgTime(en.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-cp-enc" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
                <button class="bmini danger mr-dl-enc" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
              </div>
            </div>
            <div class="mr-obs-txt">${escHtml(en.content)}</div>
          </div>`).join('')
          :'<div class="mr-empty">当两个在现实里认识（或擦肩而过）的角色，突然发现对方的手机壁纸、包上挂件、或者正在调试的AI界面里，竟然是同一个触摸不到的人……</div>'}`;

      const ceBtn=body.querySelector('#mrCancelEncJob');
      if(ceBtn)ceBtn.onclick=()=>cancelPendingJobs(j=>j.kind==='encounter');
      body.querySelector('#mrEncRand').onclick=()=>{
        const shuffled=[...cards].sort(()=>Math.random()-0.5);
        body.querySelector('#mrEncA').value=shuffled[0].id;
        body.querySelector('#mrEncB').value=shuffled[1].id;
        runEncounter(shuffled[0],shuffled[1],body.querySelector('#mrEncHint').value.trim());
      };
      body.querySelector('#mrEncGo').onclick=()=>{
        const a=cards.find(c=>c.id===body.querySelector('#mrEncA').value);
        const b=cards.find(c=>c.id===body.querySelector('#mrEncB').value);
        if(!a||!b||a.id===b.id){toast('请选择两位不同的角色');return;}
        runEncounter(a,b,body.querySelector('#mrEncHint').value.trim());
      };
      body.querySelectorAll('.mr-cp-enc').forEach(b=>b.onclick=()=>{
        const en=list[Number(b.dataset.i)];if(en)C.copyText(en.content);
      });
      body.querySelectorAll('.mr-dl-enc').forEach(b=>b.onclick=()=>{
        list.splice(Number(b.dataset.i),1);App.saveState(true);renderEncounterTab();
      });
    }

    async function runEncounter(cardA,cardB,hint){
      if(hasPendingJob(j=>j.kind==='encounter'))return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const staticSys=`${EMOTION_WEIGHT_STYLE}

【故事背景】：
「${cardA.name}」和「${cardB.name}」生活在同一个写实的现实世界里。他们各自私下都深深喜欢着同一个触摸不到的对象——「${tName}」，平时藏得很好。
今天，两人在现实中因为某个意外（如不小心瞥见对方手机屏幕、发现同款挂件/周边、在咖啡厅或书店撞见等），突然察觉到对方竟然也喜欢着「${tName}」！

【字数与输出要求】：
1. 篇幅控制在 **1000～1500字** 左右，细腻刻画两人从“愣住/社死/试图掩饰”到“试探确认/嫉妒与胜负欲/或者诡异的同担默契”的心理拉扯。
2. 严格贴合两位角色各自的性格与关系，直接输出故事正文，不要标题或多余解释。

${wbText?wbText+'\n\n':''}【角色A：${cardA.name}】：
${formatCardPurePersona(cardA)}

【角色B：${cardB.name}】：
${formatCardPurePersona(cardB)}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      const userTask=`${hint?`【掉马契机】：${hint}\n`:''}请以第三人称上帝视角，写出「${cardA.name}」和「${cardB.name}」在现实中意外发现彼此都喜欢「${tName}」的精彩片段（1000~1500字）。`;
      try{
        await submitMirrorJob({kind:'encounter',names:[cardA.name,cardB.name],sceneHint:hint,label:`${cardA.name}×${cardB.name}偶遇`},staticSys,'',userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 次元镜独立设置 === */
    function openMirrorSettings(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const S=App.getState(),md=getData(),sb=w.querySelector('#mrSetBody');
      const spList=S.storyProviders||[];
      const curProv=spList.find(p=>p.id===md.providerId)||C.getSessStoryProv(C.getCurSess())||spList[0];
      const allWbs=getAllWorldbooks(),activeWbs=getActiveWorldbooks();
      const allCards=getAllCards(),activeCards=getActiveCards();

      sb.innerHTML=`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>使用的模型线路（支持阿里云后台代跑）</span></div>
          <select class="sel" id="mrApiSrc" style="margin-bottom:8px;">
            <option value="story" ${md.apiSource!=='phone'?'selected':''}>使用主剧情 API 线路</option>
            <option value="phone" ${md.apiSource==='phone'?'selected':''}>使用小手机独立 API</option>
          </select>
          <div id="mrStoryProvWrap" style="${md.apiSource==='phone'?'display:none;':''}">
            <select class="sel" id="mrProvSel" style="margin-bottom:8px;">
              ${spList.map(p=>`<option value="${p.id}" ${curProv&&p.id===curProv.id?'selected':''}>${escHtml(p.name)} (${p.vendor})</option>`).join('')}
            </select>
            <select class="sel" id="mrModSel"></select>
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>参与的角色卡（已启用 ${activeCards.length} / ${allCards.length} 位）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;line-height:1.5;">
            如果角色卡很多（如几十上百位），强烈建议选择「仅勾选以下角色」，只让选中的角色出现在次元镜和提示词里。
          </div>
          <select class="sel" id="mrCharMode" style="margin-bottom:8px;">
            <option value="all" ${md.charMode!=='custom'?'selected':''}>全部角色卡都参与</option>
            <option value="custom" ${md.charMode==='custom'?'selected':''}>仅勾选以下角色参与</option>
          </select>
          <div id="mrCharCustomWrap" style="${md.charMode==='custom'?'':'display:none;'}">
            <div style="display:flex;gap:6px;margin-bottom:6px;">
              <button class="bmini" id="mrCharAllBtn" style="flex:1;padding:4px 0;font-size:11px;">全选</button>
              <button class="bmini" id="mrCharNoneBtn" style="flex:1;padding:4px 0;font-size:11px;">清空</button>
            </div>
            <div class="mr-char-grid">
              ${allCards.length?allCards.map(c=>`
                <label class="mr-wb-item">
                  <input type="checkbox" class="mr-char-chk" value="${escHtml(c.id)}" ${(md.customCharIds||[]).includes(c.id)?'checked':''} style="accent-color:var(--gold);width:15px;height:15px;flex-shrink:0;">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(c.name||'未命名')}</span>
                </label>`).join('')
                :'<div style="font-size:12px;color:var(--sub);">后台暂未创建角色卡</div>'}
            </div>
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>世界书读取（已启用 ${activeWbs.length} 本）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;line-height:1.5;">
            全部模块均会读取勾选的世界书与角色基础人设。
          </div>
          <select class="sel" id="mrWbMode" style="margin-bottom:8px;">
            <option value="follow" ${md.wbMode!=='custom'?'selected':''}>自动跟随当前剧情已勾选的世界书</option>
            <option value="custom" ${md.wbMode==='custom'?'selected':''}>在下方为次元镜单独勾选世界书</option>
          </select>
          <div id="mrWbCustomWrap" style="${md.wbMode==='custom'?'':'display:none;'}">
            ${allWbs.length?allWbs.map(wb=>`
              <label class="mr-wb-item">
                <input type="checkbox" class="mr-wb-chk" value="${escHtml(wb.id)}" ${(md.customWbIds||[]).includes(wb.id)?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
                <span style="flex:1;">${escHtml(wb.name||'未命名世界书')}</span>
              </label>`).join('')
              :'<div style="font-size:12px;color:var(--sub);">后台暂未创建世界书</div>'}
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>被喜欢的虚拟对象设定（最高优先级，选填）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:6px;line-height:1.5;">填写后所有角色将严格遵守此设定；<b>留空则由各个角色根据自己的审美偏好自由脑补、起昵称、写设定</b>。</div>
          <textarea class="txt" id="mrUserProf" style="min-height:90px;font-size:12.5px;" placeholder="选填，留空则由角色按各自审美偏好自由发挥...">${escHtml(md.userProfile||'')}</textarea>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>自定义 CSS 美化（实时生效）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:6px;line-height:1.5;">可自定义气泡颜色、字体大小、卡片背景等（如 <code>.mr-bubble-txt { font-size: 14px; }</code>）。</div>
          <textarea class="txt" id="mrCustomCss" style="min-height:95px;font-size:12px;font-family:monospace;" placeholder="在此输入 CSS 代码...">${escHtml(md.customCss||'')}</textarea>
        </div>

        <div class="mr-card">
          <button class="bmini danger" id="mrClearAll" style="width:100%;padding:9px;">清空次元镜全部记录</button>
        </div>`;

      const fillModels=(pid,pref)=>{
        const p=spList.find(x=>x.id===pid)||spList[0];if(!p)return;
        const ms=C.getProvActiveModels(p);
        const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
        sb.querySelector('#mrModSel').innerHTML=ms.map(m=>`<option value="${escHtml(m)}" ${m===cur?'selected':''}>${escHtml(m)}</option>`).join('');
        md.model=cur;
      };
      if(curProv)fillModels(curProv.id,md.model);

      sb.querySelector('#mrApiSrc').onchange=e=>{
        md.apiSource=e.target.value;
        sb.querySelector('#mrStoryProvWrap').style.display=md.apiSource==='phone'?'none':'block';
        App.saveState(true);
      };
      sb.querySelector('#mrProvSel').onchange=e=>{
        md.providerId=e.target.value;
        fillModels(md.providerId,'');
        App.saveState(true);
      };
      sb.querySelector('#mrModSel').onchange=e=>{
        md.model=e.target.value;
        App.saveState(true);
      };
      sb.querySelector('#mrCharMode').onchange=e=>{
        md.charMode=e.target.value;
        sb.querySelector('#mrCharCustomWrap').style.display=md.charMode==='custom'?'block':'none';
        App.saveState(true);
        renderAll();
      };
      const syncCharChks=()=>{
        md.customCharIds=[...sb.querySelectorAll('.mr-char-chk:checked')].map(x=>x.value);
        App.saveState(true);
        renderAll();
      };
      sb.querySelectorAll('.mr-char-chk').forEach(chk=>chk.onchange=syncCharChks);
      sb.querySelector('#mrCharAllBtn').onclick=()=>{
        sb.querySelectorAll('.mr-char-chk').forEach(c=>c.checked=true);
        syncCharChks();
      };
      sb.querySelector('#mrCharNoneBtn').onclick=()=>{
        sb.querySelectorAll('.mr-char-chk').forEach(c=>c.checked=false);
        syncCharChks();
      };
      sb.querySelector('#mrWbMode').onchange=e=>{
        md.wbMode=e.target.value;
        sb.querySelector('#mrWbCustomWrap').style.display=md.wbMode==='custom'?'block':'none';
        App.saveState(true);
      };
      sb.querySelectorAll('.mr-wb-chk').forEach(chk=>chk.onchange=()=>{
        md.customWbIds=[...sb.querySelectorAll('.mr-wb-chk:checked')].map(x=>x.value);
        App.saveState(true);
      });
      sb.querySelector('#mrUserProf').oninput=e=>{
        md.userProfile=e.target.value;
        App.saveState();
      };
      sb.querySelector('#mrCustomCss').oninput=e=>{
        md.customCss=e.target.value;
        applyCustomCss();
        App.saveState();
      };
      sb.querySelector('#mrClearAll').onclick=()=>confirmBox('清空次元镜','确定清空所有日常记录、手机记录、AI伴侣聊天、匿名树洞、偶遇记录和进行中的后台任务吗？',()=>{
        md.byChar={};md.forum=[];md.encounters=[];md.pendingJobs=[];
        saveLsJobs([]);
        Object.keys(activePollTimers).forEach(k=>{clearTimeout(activePollTimers[k]);delete activePollTimers[k];});
        inFlightPolls.clear();
        App.saveState(true);
        w.querySelector('#mrSetLayer').classList.remove('open');
        renderAll();
        toast('已清空次元镜记录');
      });

      w.querySelector('#mrSetLayer').classList.add('open');
    }

    /* === 自动挂载桌面图标「次元镜」 === */
    function ensureMirrorIcon(){
      const g1=document.getElementById('g1');
      if(!g1||g1.querySelector('[data-mirror-app="1"]'))return;
      const el=document.createElement('div');
      el.className='app';
      el.setAttribute('data-mirror-app','1');
      el.innerHTML=`<div class="aicon" style="background:linear-gradient(135deg,rgba(212,175,55,.28),rgba(80,60,120,.38));border-color:rgba(212,175,55,.55);color:var(--gold,#d4af37);">${MIRROR_ICON_SVG}</div><span class="atitle">次元镜</span>`;
      el.addEventListener('click',e=>{e.stopPropagation();openMirrorApp();});
      g1.appendChild(el);
    }

    const g1El=document.getElementById('g1');
    if(g1El){
      ensureMirrorIcon();
      new MutationObserver(()=>ensureMirrorIcon()).observe(g1El,{childList:true});
    }

    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible'){
        resumeAllPendingJobs(true);
        pullServerScheduledResults();
      }
    });
    window.addEventListener('pageshow',()=>{resumeAllPendingJobs(true);pullServerScheduledResults();});
    window.addEventListener('focus',()=>{resumeAllPendingJobs(true);pullServerScheduledResults();});
    setTimeout(()=>{resumeAllPendingJobs(true);pullServerScheduledResults();},800);

    if(typeof App.registerCssTarget==='function'){
      App.registerCssTarget({
        id:'mirror',
        name:'次元镜',
        selectors:'#mirrorWin(次元镜主窗) .mr-head(顶栏) .mr-charbar(角色切换栏) .mr-chip(角色标签) .mr-body(内容区) .mr-card(日常/信息卡片) .mr-obs-txt(正文文本) .mr-anom-box(隔屏回应框) .mr-bubble(AI伴侣气泡) .mr-bubble-txt(气泡文字) .mr-bubble-os(场外补充) .mr-post(树洞帖子) .mr-bar(底部输入栏) .mr-tabs(底部导航栏)',
        getCss:()=>getData().customCss||'',
        setCss:css=>{getData().customCss=css;applyCustomCss();App.saveState(true);}
      });
    }

    window.StoryMirror={open:openMirrorApp,close:closeMirrorApp};
  }

  if(window.StoryApp)initMirrorPlugin();
  else window.addEventListener('StoryAppReady',initMirrorPlugin,{once:true});
})();
