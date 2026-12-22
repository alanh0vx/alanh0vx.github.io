'use strict';
const $=id=>document.getElementById(id), game=$('game'), canvas=$('world');
const I={
en:{tagline:'THE TINIEST TROUBLEMAKER',intro:'A tiny mosquito. A big appetite. A whole world of angry humans.',stages:'Random stages',life:'Life. No second chances.',start:'START MISSION',how:'How to play',foot:'3D • STEALTH ARCADE • ANIME STYLE',scenePreview:'VENUE PREVIEW',randomNote:'3 random venues each run',you:'YOU',blood:'BLOOD COLLECTED',radar:'TARGET RADAR',fly:'Fly',height:'Rise / fall',bite:'Hold to bite',biteShort:'BITE',dash:'Dash',pause:'Pause',help1:'Find a target',help1d:'WASD / arrows to fly, Q / E to rise or fall. Or click and hold anywhere to fly there; scroll for altitude.',help2:'Sip and escape',help2d:'Hold F or click and hold a target to bite. Release and dash with Shift or right-click when they get angry.',help3:'Mind the ears!',help3d:'Buzzing near an ear makes humans notice you much faster. Some flee, some chase, and some wield electric rackets.',help4:'Fill your belly',help4d:'Collect the required mL in three random venues. One successful slap ends the run!',mainMenu:'Main menu',stage:'STAGE',paused:'Paused',resume:'Resume mission',stealth:'STEALTH',alert:'SUSPICIOUS',danger:'SWAT INCOMING!',ear:'BZZZ… EAR ALERT!',biteHint:'HOLD F / CLICK TO BITE',biteTouch:'HOLD BITE TO SIP',near:'Fly closer to a target',targetFound:'Target in range • take a quick sip!',sipping:'Sipping… release before the swat!',earHint:'Too close to the ear! They can hear you!',run:'EVADE NOW!',splat:'SPLAT!',zapped:'ZAP!',gameOver:'BUZZ… OFF!',dead:'A slap to remember. Even tiny villains have bad days.',deadZap:'Fried by a racket! Your tiny wings are toast.',again:'TRY AGAIN',complete:'STAGE CLEAR!',clearDesc:'A belly full of triumph! Time to find a new venue.',next:'NEXT STAGE',win:'MOSQUITO LEGEND!',winDesc:'Three venues, one very full mosquito. You escaped the human apocalypse!',playAgain:'PLAY AGAIN',sit:'Seated',stand:'Standing',walk:'Walking',play:'Playing',chase:'Chaser',flee:'Skittish',racket:'Racket',calm:'Calm',notice:'Huh?!',hear:'What is that BUZZ?!',angry:'GET OVER HERE!',evade:'Eeeek! A mosquito!',swat:'HYAA!',zap:'ZAP ATTACK!',biteComic:'SLURP!',escapeComic:'MISS!',living:'Living Room',bed:'Bedroom',class:'Classroom',kitchen:'Kitchen',garden:'Garden',playground:'Playground',person:['Mika','Haru','Grandpa','Aki','Ren','Yui','Grandma','Sora'],startComic:'BUZZ INTO ACTION!',newStage:'NEW VENUE!',mouse:'Mouse: hold to fly / bite · Scroll: altitude · Right-click: dash',soundOn:'Sound on',soundOff:'Sound off'},
hk:{tagline:'細細粒，麻煩大大',intro:'一隻小蚊，一個大胃口，一班嬲到爆嘅人類！',stages:'隨機關卡',life:'一條命，一拍即死',start:'開始任務',how:'玩法教學',foot:'3D • 潛行生存 • 日系漫畫',scenePreview:'場景預覽',randomNote:'每次隨機抽出三個場景',you:'你',blood:'已吸血量',radar:'目標雷達',fly:'飛行',height:'上升／下降',bite:'長按吸血',biteShort:'吸血',dash:'衝刺',pause:'暫停',help1:'尋找目標',help1d:'WASD／方向鍵飛行，Q／E 升降。亦可長按滑鼠飛往指定位置，滾輪調整高度。',help2:'吸完即閃',help2d:'長按 F 或滑鼠按住目標吸血。見到危險就放手，Shift 或右鍵衝刺逃走。',help3:'小心耳邊嗡嗡聲！',help3d:'飛近耳仔，人類會更快察覺你。有啲會逃走、有啲會追你、仲有電蚊拍！',help4:'飲飽先走',help4d:'三個隨機場景內吸夠指定毫升數。一拍即 Game Over！',mainMenu:'主選單',stage:'關卡',paused:'暫停中',resume:'繼續任務',stealth:'潛行中',alert:'被懷疑',danger:'小心拍擊！',ear:'嗡嗡聲…耳仔警報！',biteHint:'長按 F／滑鼠吸血',biteTouch:'長按吸血鍵',near:'飛近目標',targetFound:'目標在範圍內 • 快吸一口！',sipping:'吸血中…小心被拍！',earHint:'太近耳仔！佢聽到你喇！',run:'快啲閃呀！',splat:'啪！',zapped:'滋！',gameOver:'蚊命休矣！',dead:'一拍成名！今次真係大鑊喇。',deadZap:'俾電蚊拍電燶咗！',again:'再試一次',complete:'過關成功！',clearDesc:'飲到飽飽！下一個場景見。',next:'下一關',win:'蚊界傳說！',winDesc:'三個場景，飲到肚仔脹卜卜！你成功逃離人類大屠蚊。',playAgain:'再玩一次',sit:'坐緊',stand:'企緊',walk:'行緊',play:'玩緊',chase:'追擊型',flee:'怕蚊型',racket:'電蚊拍',calm:'淡定型',notice:'吓？！',hear:'咩聲呀？！',angry:'唔好走呀！',evade:'嘩！有蚊呀！',swat:'食我一掌！',zap:'電死你！',biteComic:'啜啜！',escapeComic:'拍唔中！',living:'客廳',bed:'睡房',class:'課室',kitchen:'廚房',garden:'花園',playground:'遊樂場',person:['美嘉','阿春','爺爺','阿秋','阿蓮','小優','嫲嫲','阿空'],startComic:'蚊仔出動！',newStage:'新場景！',mouse:'滑鼠：長按飛行／吸血 · 滾輪升降 · 右鍵衝刺',soundOn:'音效開啟',soundOff:'音效關閉'},
ja:{tagline:'小さなトラブルメーカー',intro:'小さな蚊、大きな食欲、怒り狂う人間たち！',stages:'ランダムステージ',life:'残機1・一撃終了',start:'ミッション開始',how:'遊び方',foot:'3D • ステルスアーケード • アニメ風',scenePreview:'ステージプレビュー',randomNote:'毎回ランダムに3ステージ',you:'自分',blood:'吸血量',radar:'ターゲットレーダー',fly:'飛行',height:'上昇 / 下降',bite:'長押しで吸血',biteShort:'吸血',dash:'ダッシュ',pause:'一時停止',help1:'ターゲットを探そう',help1d:'WASD / 矢印で飛行、Q / E で上下移動。マウス長押しで飛行、ホイールで高度調整。',help2:'吸って逃げる！',help2d:'F またはターゲットを長押しで吸血。危険を感じたら Shift / 右クリックでダッシュ！',help3:'耳元に注意！',help3d:'耳元の羽音で気づかれやすくなる。逃げる人、追いかける人、電撃ラケットを持つ人も！',help4:'お腹いっぱいに',help4d:'3つのステージで目標の吸血量を達成。一発でも叩かれたらゲームオーバー！',mainMenu:'メインメニュー',stage:'ステージ',paused:'一時停止',resume:'再開',stealth:'忍び足',alert:'警戒中',danger:'叩かれる！',ear:'ブーン… 耳元注意！',biteHint:'F / クリック長押しで吸血',biteTouch:'吸血ボタンを長押し',near:'ターゲットに近づこう',targetFound:'射程内！素早く吸血しよう',sipping:'吸血中…叩かれる前に逃げよう！',earHint:'耳元は危険！羽音がバレた！',run:'逃げろ！',splat:'バシッ！',zapped:'バチッ！',gameOver:'蚊、終了！',dead:'一撃必殺！小さな悪役にもツイてない日がある。',deadZap:'電撃ラケットでこんがり！',again:'もう一度',complete:'ステージクリア！',clearDesc:'お腹いっぱい！次の場所へ向かおう。',next:'次のステージ',win:'蚊の伝説！',winDesc:'3ステージを制覇！満腹の蚊は人類から逃げ切った！',playAgain:'もう一度遊ぶ',sit:'着席',stand:'立つ',walk:'歩く',play:'遊ぶ',chase:'追跡型',flee:'怖がり',racket:'電撃ラケット',calm:'のんびり',notice:'ん？！',hear:'ブーンって何？！',angry:'待てぇー！',evade:'キャー！蚊だ！',swat:'くらえ！',zap:'電撃だ！',biteComic:'チューッ！',escapeComic:'スカッ！',living:'リビング',bed:'寝室',class:'教室',kitchen:'キッチン',garden:'庭',playground:'遊び場',person:['ミカ','ハル','おじいちゃん','アキ','レン','ユイ','おばあちゃん','ソラ'],startComic:'蚊、出動！',newStage:'新ステージ！',mouse:'マウス：長押し飛行 / 吸血・ホイール高度・右クリックダッシュ',soundOn:'サウンドオン',soundOff:'サウンドオフ'}
};
Object.assign(I.en,{paper:'Newspaper',spray:'Bug spray',neck:'NECK',arm:'ARM',leg:'LEG',closeUp:'BITE CAM',chasing:'THEY’RE CHASING YOU!',windPaper:'WHACK!',windSpray:'PSSSH!',bonk:'BONK!',sprayed:'PSSSH!',deadPaper:'Flattened by a rolled newspaper. That is tomorrow’s headline!',deadSpray:'A cloud of bug spray sent you spinning. What a dramatic exit!',finishSip:'MISSION COMPLETE!',zapEffect:'ELECTRIC SHOCK!',earPing:'BUZZ?!',bodyHint:'Choose a body area • quick sip!',swatEffect:'DIRECT HIT!',clearTransition:'BELLY FULL!',targetZone:'BITE SPOT'});
Object.assign(I.hk,{paper:'報紙拍',spray:'殺蟲噴霧',neck:'頸部',arm:'手臂',leg:'小腿',closeUp:'吸血特寫',chasing:'佢追緊你呀！',windPaper:'食我一報！',windSpray:'噴死你！',bonk:'卜！',sprayed:'嘶——！',deadPaper:'俾捲埋嘅報紙拍扁咗，聽日上頭條！',deadSpray:'俾殺蟲噴霧搞到暈陀陀，戲劇性退場！',finishSip:'任務完成！',zapEffect:'電擊！',earPing:'嗡嗡？！',bodyHint:'揀個位置 • 快吸一口！',swatEffect:'正中目標！',clearTransition:'飲飽喇！',targetZone:'吸血位置'});
Object.assign(I.ja,{paper:'新聞紙',spray:'殺虫スプレー',neck:'首',arm:'腕',leg:'脚',closeUp:'吸血カメラ',chasing:'追いかけてくる！',windPaper:'新聞紙アタック！',windSpray:'プシュー！',bonk:'バコッ！',sprayed:'プシュー！',deadPaper:'丸めた新聞紙でペチャンコ。明日のトップニュースだ！',deadSpray:'殺虫スプレーでぐるぐる回転。ドラマチックな退場！',finishSip:'ミッション完了！',zapEffect:'電撃ショック！',earPing:'ブーン？！',bodyHint:'場所を選んで素早く吸血！',swatEffect:'直撃！',clearTransition:'満腹！',targetZone:'吸血ポイント'});
I.en.help2d='Aim at the neck, arm or leg and hold F, or click and hold that area. The bite camera zooms in! Release and use Shift or right-click to escape.';
I.hk.help2d='瞄準頸、手臂或小腿，長按 F 或滑鼠吸血，就會出現特寫！放手後用 Shift／右鍵衝刺逃走。';
I.ja.help2d='首・腕・脚を狙い、F またはクリック長押しで吸血カメラに！離して Shift / 右クリックで逃げよう。';
I.en.help3d='Buzzing near an ear draws attention. Watch the ! warning: some humans run away, others chase, swat, or use a racket, newspaper or spray.';
I.hk.help3d='耳邊嗡嗡聲會引起注意。見到 ! 要小心，啲人可能逃走、追你、拍你，仲有電蚊拍、報紙同噴霧！';
I.ja.help3d='耳元の羽音に注意！「！」が出たら要警戒。逃げたり追いかけたり、電撃ラケット・新聞紙・スプレーで攻撃してくる！';
Object.assign(I.en,{inSight:'IN THEIR SIGHT!',hidden:'OUT OF SIGHT',searching:'SEARCHING…',stealthBite:'STEALTH BITE!',stealthHint:'Stay behind them • hold to bite',seenHint:'Leave the vision cone before they spot you!',searchHint:'Hide while they investigate the last sighting.',giveup:'Where did it go?!',searchComic:'WHERE ARE YOU?!',spotted:'THERE YOU ARE!',lostSight:'LOST THEM!',coneLabel:'VISION CONE',safeCone:'Unalerted',riskCone:'Danger',rearHint:'Approach from behind for a stealth bite.'});
Object.assign(I.hk,{inSight:'進入視線！',hidden:'視線以外',searching:'搜尋中…',stealthBite:'偷襲吸血！',stealthHint:'喺背後 • 長按吸血',seenHint:'快離開視線範圍，唔好俾佢捉到！',searchHint:'佢搵緊最後見到你嘅位置，匿埋先。',giveup:'走咗去邊呀？！',searchComic:'你喺邊呀？！',spotted:'見到你喇！',lostSight:'成功避開！',coneLabel:'視線範圍',safeCone:'未警覺',riskCone:'危險',rearHint:'由背後接近，玩偷襲吸血！'});
Object.assign(I.ja,{inSight:'視界に入った！',hidden:'視界の外',searching:'捜索中…',stealthBite:'ステルス吸血！',stealthHint:'背後から長押しで吸血',seenHint:'見つかる前に視界から抜けよう！',searchHint:'最後の目撃地点を捜している間に隠れよう。',giveup:'どこに行った？！',searchComic:'どこだー？！',spotted:'見つけた！',lostSight:'見失った！',coneLabel:'視野範囲',safeCone:'未警戒',riskCone:'危険',rearHint:'背後から近づき、ステルス吸血！'});
I.en.help3d='Avoid each human’s vision cone! Approach from behind for stealth bites. Ear buzzing still alerts them. Break line of sight and they may search, then give up.';
I.hk.help3d='避開人類嘅視線扇形！由背後偷襲吸血，耳邊聲音仍會引起注意。甩開視線，佢哋會搜尋，可能放棄追你。';
I.ja.help3d='人の視野コーンを避けて背後から吸血！耳元の羽音は注意。視界を切ると最後の場所を探し、諦めることもある。';
Object.assign(I.hk,{mosquitoName:'蚊仔',skip:'跳過動畫',tauntLines:['廢柴！Hehe～','Yo yo！拍我唔到！','嘿嘿，飲飽喇！','嚟呀～捉我呀！'],retortLines:['咩話？！又俾佢走甩！','吖！等我下次捉到你！','嗰隻臭蚊！','真係激死人！'],cheerLines:{hand:['Yeah！拍到喇！','仲唔屎！哈哈！','搞掂！今次中喇！'],racket:['滋滋！電到你喇！','Yeah！電蚊拍萬歲！','仲飛？電親喇！'],paper:['拍到！聽日上頭條喇！','一書搞掂！','嘿！仲唔屎！'],spray:['嘶——搞掂！','唔使再嗡嗡聲！','Yeah！今次走唔甩！']}});
Object.assign(I.en,{mosquitoName:'Mosquito',skip:'Skip scene',tauntLines:['Loser! Hehe~','Yo yo! Missed me!','Hehe, I’m stuffed!','Come on, catch me!'],retortLines:['What?! It escaped again!','I’ll catch you next time!','That little pest!','Unbelievable!'],cheerLines:{hand:['Yeah! Got you!','Who’s buzzing now?!','Gotcha! Finally!'],racket:['Zzzap! Got you!','Yeah! Racket power!','Not so fast, buzzy!'],paper:['BONK! Tomorrow’s headline!','One book, one bug!','Ha! Got you!'],spray:['Psssh! Done!','No more buzzing!','Yeah! No escape!']}});
Object.assign(I.ja,{mosquitoName:'蚊',skip:'スキップ',tauntLines:['よわっ！へへ〜','ヨーヨー！外れたね！','へへっ、満腹！','ほら、捕まえてみて！'],retortLines:['えっ？！また逃げた！','次は絶対捕まえる！','この蚊め！','もう、信じられない！'],cheerLines:{hand:['イェイ！やった！','もう飛べないだろ！','ついに捕まえた！'],racket:['バチッ！やった！','電撃ラケット最高！','逃がさないぞ！'],paper:['バコッ！明日のニュースだ！','一冊で仕留めた！','はは、やった！'],spray:['プシュー！完了！','羽音ともおさらば！','やった、逃げられない！']}});
Object.assign(I.hk,{mosquitoMode:'蚊仔模式',humanMode:'人類模式',humanIntro:'今次輪到人類反擊！喺蚊仔吸夠血之前消滅佢哋。',swarm:'蚊仔每關',enemyBlood:'蚊仔已吸血量',stopped:'已消滅蚊仔',tools:'轉換工具',attack:'拍擊／使用工具',attackShort:'拍！',humanMouse:'滑鼠：長按移動／追住蚊仔 · 右鍵攻擊 · 1–5 換工具',handTool:'手掌',bookTool:'書本',racketTool:'電蚊拍',waterTool:'水槍',sprayTool:'殺蟲噴霧',weakBug:'弱雞蚊',swiftBug:'快閃蚊',greedyBug:'貪食蚊',sneakyBug:'鬼祟蚊',normalBug:'普通蚊',wet:'濕晒',feeding:'吸血中',waterHit:'濕晒！',missHuman:'拍唔到！',noAmmo:'用晒喇！',humanUrgent:'血量危急！',humanBiting:'蚊仔吸緊血！',hunt:'捉蚊行動',protect:'有蚊仔吸緊血！快啲拍佢！',huntHint:'追住蚊仔，揀工具拍佢！',cooling:'等陣再拍！',attackHint:'F／長按拍蚊！',humanClear:'滅蚊成功！',humanWin:'滅蚊大師！',humanLost:'蚊仔飲飽喇！',allStopped:'全部消滅！',humanClearDesc:'今關搞掂！下一個場景繼續捉蚊。',humanWinDesc:'三個場景全部清場！人類反擊成功！',humanLostDesc:'蚊仔吸夠指定血量，今次人類輸咗喇！',humanHelp1:'移動人類',humanHelp1d:'WASD／方向鍵行路，Shift 衝刺。滑鼠長按地面移動，長按蚊仔會追住佢。',humanHelp2:'揀工具',humanHelp2d:'1–5 或 Q／E 換工具。F／空白鍵、右鍵或長按蚊仔攻擊。水槍令蚊仔暈低；噴霧有次數限制。',humanHelp3:'留意蚊仔',humanHelp3d:'普通、快閃、貪食同鬼祟蚊會飛走同偷襲人類。睇雷達，保護大家！',humanHelp4:'滅蚊任務',humanHelp4d:'每關消滅 3–4 隻蚊仔，唔好俾佢哋吸夠血量。三關成功就贏！'});
Object.assign(I.en,{mosquitoMode:'Mosquito mode',humanMode:'Human mode',humanIntro:'The humans strike back! Stop the swarm before it drains the blood quota.',swarm:'Mosquitoes per stage',enemyBlood:'SWARM BLOOD COLLECTED',stopped:'MOSQUITOES STOPPED',tools:'Switch tools',attack:'Slap / use tool',attackShort:'SWAT',humanMouse:'Mouse: hold to move / chase · Right-click: attack · 1–5: tools',handTool:'Hand',bookTool:'Book',racketTool:'Racket',waterTool:'Water',sprayTool:'Bug spray',weakBug:'Weakling',swiftBug:'Speedster',greedyBug:'Greedy',sneakyBug:'Sneaky',normalBug:'Regular',wet:'Soaked',feeding:'Biting',waterHit:'SOAKED!',missHuman:'MISSED!',noAmmo:'OUT OF STOCK!',humanUrgent:'BLOOD LIMIT NEAR!',humanBiting:'THEY’RE BITING!',hunt:'MOSQUITO HUNT',protect:'They’re feeding! Swat them quickly!',huntHint:'Chase a mosquito and choose a tool.',cooling:'Ready soon…',attackHint:'F / HOLD TO SWAT',humanClear:'SWARM CLEARED!',humanWin:'MOSQUITO MASTER!',humanLost:'THE SWARM IS FULL!',allStopped:'ALL MOSQUITOES STOPPED!',humanClearDesc:'All clear! Find the next swarm.',humanWinDesc:'Three venues cleared. The humans have won!',humanLostDesc:'The mosquitoes reached their blood quota. Humans lose this time!',humanHelp1:'Move the human',humanHelp1d:'WASD or arrows to walk, Shift to sprint. Hold the mouse on the floor to move or on a mosquito to chase.',humanHelp2:'Choose a tool',humanHelp2d:'Use 1–5 or Q/E to change tools. F, Space, right-click, or hold a mosquito to attack. Water stuns; sprays have limited charges.',humanHelp3:'Protect everyone',humanHelp3d:'Fast, greedy, sneaky, and weak mosquitoes seek nearby humans. Check the radar and stop the biters!',humanHelp4:'Clear the swarm',humanHelp4d:'Stop 3–4 mosquitoes in each of three venues before they collect their blood quota.'});
Object.assign(I.ja,{mosquitoMode:'蚊モード',humanMode:'人間モード',humanIntro:'人間の反撃！蚊が目標の吸血量に達する前に退治しよう。',swarm:'各ステージの蚊',enemyBlood:'蚊の吸血量',stopped:'退治した蚊',tools:'道具切替',attack:'叩く / 道具',attackShort:'叩く',humanMouse:'マウス長押し：移動／追跡・右クリック：攻撃・1–5：道具',handTool:'手',bookTool:'本',racketTool:'電撃',waterTool:'水鉄砲',sprayTool:'スプレー',weakBug:'弱い蚊',swiftBug:'俊足',greedyBug:'食いしん坊',sneakyBug:'忍び足',normalBug:'普通',wet:'びしょ濡れ',feeding:'吸血中',waterHit:'びしょ濡れ！',missHuman:'ハズレ！',noAmmo:'残りなし！',humanUrgent:'吸血量に注意！',humanBiting:'吸血されてる！',hunt:'蚊退治',protect:'吸血中の蚊を急いで退治！',huntHint:'蚊を追い、道具で退治しよう。',cooling:'クールダウン中',attackHint:'F / 長押しで攻撃',humanClear:'蚊退治成功！',humanWin:'蚊退治マスター！',humanLost:'蚊が満腹！',allStopped:'全て退治！',humanClearDesc:'退治完了！次の場所へ。',humanWinDesc:'3つの場所を制覇！人間の勝利！',humanLostDesc:'蚊が目標の吸血量に到達。人間の負け！',humanHelp1:'人間を動かす',humanHelp1d:'WASD / 矢印で移動、Shiftでダッシュ。床を長押しで移動、蚊を長押しで追跡。',humanHelp2:'道具を選ぶ',humanHelp2d:'1–5またはQ/Eで切替。F、スペース、右クリック、蚊長押しで攻撃。水は動きを止め、スプレーは回数制限あり。',humanHelp3:'みんなを守る',humanHelp3d:'俊足、食いしん坊、忍び足などの蚊が人間を狙う。レーダーを見よう！',humanHelp4:'蚊を退治',humanHelp4d:'3つのステージで各3–4匹。目標の吸血量に達する前に退治しよう。'});
Object.assign(I.hk,{book:'書本',water:'水槍',windBook:'食我一本書！',windWater:'噴濕你！',deadBook:'俾本書拍扁咗，真係有文化！',wetHint:'濕晒！飛行速度暫時下降。'});
Object.assign(I.en,{book:'Book',water:'Water sprayer',windBook:'BOOK ATTACK!',windWater:'GET SOAKED!',deadBook:'Flattened by a book. A very literary ending!',wetHint:'Soaked! Flight speed is temporarily reduced.'});
Object.assign(I.ja,{book:'本',water:'水鉄砲',windBook:'本で攻撃！',windWater:'水鉄砲！',deadBook:'本でぺしゃんこ。文学的な最期！',wetHint:'びしょ濡れ！しばらく飛行が遅くなる。'});
for(let a of ['hk','en','ja'])I[a].cheerLines.book=I[a].cheerLines.paper;
// Five distinct boss personalities in each mode, with separate phase objectives.
Object.assign(I.hk,{randomNote:'每次隨機抽出五個場景',help4:'平民任務 → 頭目戰',help4d:'每關先吸夠指定血量，再吸頭目嘅血。其他人繼續巡邏；一拍即死！',winDesc:'五關全破！連最難搞嘅頭目都俾你飲到飽！',clearDesc:'頭目都搞掂！下一個場景見。',humanHelp4:'清場 → 頭目戰',humanHelp4d:'五個場景，每關先滅 3–4 隻蚊，再打低多血頭目。水槍可定住佢，電蚊拍同噴霧傷害更高！',humanWinDesc:'五關全破！連蚊王都唔係你對手！',humanClearDesc:'群蚊同頭目都消滅喇！',swarm:'群蚊 + 頭目',normalPhase:'第一階段 · 普通任務',bossPhase:'第二階段 · 頭目戰',bossIncoming:'頭目登場！',bossBlood:'已吸頭目血量',bossEnemyBlood:'頭目已吸血量',bossTarget:'只計頭目嘅血！其他人仲巡緊邏。',bossHunt:'阻止頭目吸血！用水槍定住再攻擊。',bossHP:'頭目體力',bossHit:'頭目受傷！',bossDodge:'唔畀你啜！',bossTaunt:'想吸我血？發夢啦！',bossStock:'補充水槍同噴霧各一次！',boss1:'鐵皮阿伯',boss1Trait:'厚皮 · 吸血較慢',boss2:'暴走師奶',boss2Trait:'火爆 · 加速追擊',boss3:'忍者阿健',boss3Trait:'敏捷 · 側閃甩開你',boss4:'電擊教官',boss4Trait:'電蚊拍 · 廣闊視線',boss5:'滅蚊女王',boss5Trait:'厚皮 · 閃避 · 快速追擊',bugBoss1:'甲殼巨蚊',bugBoss1Trait:'硬殼 · 需要多次攻擊',bugBoss2:'閃電蚊',bugBoss2Trait:'高速 · 經常逃走',bugBoss3:'吸血大王',bugBoss3Trait:'大胃王 · 吸血超快',bugBoss4:'影分身蚊',bugBoss4Trait:'鬼祟 · 極擅閃避',bugBoss5:'究極蚊王',bugBoss5Trait:'硬殼 · 高速 · 貪食'});
Object.assign(I.en,{randomNote:'5 random venues each run',help4:'Regular mission → Boss',help4d:'Fill the normal quota, then collect blood from the boss. Other humans keep patrolling. One lethal swat ends the run!',winDesc:'Five venues conquered, even the toughest bosses!',clearDesc:'Boss defeated! Time for the next venue.',humanHelp4:'Swarm → Boss',humanHelp4d:'In each of five venues, stop 3–4 mosquitoes, then defeat a multi-hit boss. Water stuns it; racket and spray deal extra damage!',humanWinDesc:'Five venues conquered! Even the mosquito king has fallen.',humanClearDesc:'Swarm and boss defeated!',swarm:'Swarm + boss',normalPhase:'PHASE 1 · REGULAR MISSION',bossPhase:'PHASE 2 · BOSS FIGHT',bossIncoming:'BOSS INCOMING!',bossBlood:'BOSS BLOOD COLLECTED',bossEnemyBlood:'BOSS BLOOD DRAINED',bossTarget:'Only the boss counts! Watch the patrolling humans.',bossHunt:'Stop the boss feeding! Stun it with water, then strike.',bossHP:'BOSS HP',bossHit:'BOSS HIT!',bossDodge:'Nice try!',bossTaunt:'My blood? Dream on!',bossStock:'Water and spray +1 each!',boss1:'Iron Grandpa',boss1Trait:'Tough skin · slower feeding',boss2:'Furious Auntie',boss2Trait:'Hot temper · faster pursuit',boss3:'Ninja Ken',boss3Trait:'Agile · dodges bites',boss4:'Racket Sensei',boss4Trait:'Electric racket · wide vision',boss5:'Swat Queen',boss5Trait:'Tough skin · dodges · fast pursuit',bugBoss1:'Armored Goliath',bugBoss1Trait:'Hard shell · multiple hits',bugBoss2:'Lightning Buzz',bugBoss2Trait:'Fast · frequent escapes',bugBoss3:'Count Slurp',bugBoss3Trait:'Hungry · feeds extremely fast',bugBoss4:'Shadow Wing',bugBoss4Trait:'Sneaky · evasive',bugBoss5:'Ultimate Buzz King',bugBoss5Trait:'Armor · speed · huge appetite'});
Object.assign(I.ja,{randomNote:'毎回ランダムに5ステージ',help4:'通常任務 → ボス戦',help4d:'目標量を吸ったらボスの血を狙おう。他の人間は巡回を続ける。一撃でも叩かれたら終了！',winDesc:'5ステージ制覇！最強のボスたちも攻略！',clearDesc:'ボス撃破！次の場所へ！',humanHelp4:'蚊の群れ → ボス戦',humanHelp4d:'5ステージそれぞれで3〜4匹の蚊を退治し、複数回攻撃が必要なボスに挑もう。水で止め、電撃やスプレーで大ダメージ！',humanWinDesc:'5ステージ制覇！蚊の王様も退治した！',humanClearDesc:'群れもボスも退治完了！',swarm:'蚊の群れ＋ボス',normalPhase:'第1段階・通常任務',bossPhase:'第2段階・ボス戦',bossIncoming:'ボス登場！',bossBlood:'ボスからの吸血量',bossEnemyBlood:'ボスの吸血量',bossTarget:'ボスだけ狙おう！巡回する人間に注意。',bossHunt:'ボスの吸血を阻止！水で止めて攻撃！',bossHP:'ボス体力',bossHit:'ボスに命中！',bossDodge:'甘いな！',bossTaunt:'私の血？夢でも見てろ！',bossStock:'水とスプレー各1回補充！',boss1:'鉄肌じいちゃん',boss1Trait:'硬い肌・吸血が遅い',boss2:'激怒マダム',boss2Trait:'短気・高速追跡',boss3:'忍者ケン',boss3Trait:'俊敏・吸血を回避',boss4:'電撃先生',boss4Trait:'電撃ラケット・広い視界',boss5:'蚊退治クイーン',boss5Trait:'硬い肌・回避・高速追跡',bugBoss1:'甲殻ゴリアテ',bugBoss1Trait:'硬い殻・複数回攻撃',bugBoss2:'電光ブンブン',bugBoss2Trait:'高速・頻繁に逃げる',bugBoss3:'吸血伯爵',bugBoss3Trait:'大食い・高速吸血',bugBoss4:'影の羽',bugBoss4Trait:'忍び足・高い回避力',bugBoss5:'究極の蚊王',bugBoss5Trait:'装甲・高速・大食い'});
// Results and retry controls, fully localized with the rest of the game.
Object.assign(I.hk,{life:'一拍即死・可重試本關',help4d:'每關先吸夠指定血量，再吸頭目嘅血。其他人繼續巡邏；一拍即死，但可以重試本關！',humanHelp4d:'五個場景，每關先滅 3–4 隻蚊，再打低頭目。水槍可定住佢，電蚊拍同噴霧傷害更高。失敗可重試本關！',retryStage:'重試本關',retryNote:'唔使由頭嚟過！本關重新開始，之前嘅進度同紀錄保留。',attempt:'第 {n} 次挑戰',records:'全程戰績',recordsNote:'包括所有失敗同成功嘅挑戰；時間只計實際遊玩。',statTime:'總遊玩時間',statDeaths:'死亡次數',statLosses:'失敗次數',statAttempts:'挑戰次數',statBosses:'已擊敗頭目',statBlood:'總吸血量',statBossBlood:'頭目吸血量',statClearBlood:'成功關卡吸血量',statDrained:'總失血量',statBossDrain:'頭目造成失血',statClearDrain:'成功關卡失血量',statDodges:'成功閃避拍擊',statEscapes:'甩開追擊',statBites:'吸血次數',statStealth:'偷襲吸血',statAlerts:'引起警報',statDashes:'衝刺次數',statDistanceFly:'飛行距離',statDistanceWalk:'移動距離',statKills:'消滅蚊仔（總計）',statClearKills:'成功關卡消滅',statShots:'攻擊次數',statHits:'命中次數',statMisses:'未命中次數',statAccuracy:'命中率',statBossHits:'命中頭目',statInterrupts:'打斷吸血',statWater:'水槍定身次數',statBugEvades:'蚊仔逃脫次數',statTools:'工具使用紀錄',statStages:'每關戰績',statFastest:'最快成功過關',statRetry:'重試次數',shareResults:'分享戰績',copyResults:'複製戰績及遊戲網址',copied:'已複製！可以傳俾朋友。',copyManual:'請長按或選取下面文字複製。',shareFailed:'未能開啟分享，已準備好複製。',shareTitle:'我完成咗 BUZZ! 蚊の大作戦！',playLink:'一齊玩：',statCause:'死亡原因',stageBoss:'頭目',statCleared:'完成關卡'});
Object.assign(I.en,{life:'One-hit loss · stage retries',help4d:'Fill the normal quota, then collect blood from the boss. Other humans keep patrolling. A lethal swat fails the stage, but you can retry!',humanHelp4d:'In each of five venues, stop 3–4 mosquitoes, then defeat a multi-hit boss. Water stuns it; racket and spray deal extra damage. Retry failed stages!',retryStage:'RETRY THIS STAGE',retryNote:'No need to start over! Restart this venue and keep all earlier clears and records.',attempt:'Attempt {n}',records:'MISSION RECORD',recordsNote:'All attempts, including failures. Time counts active gameplay only.',statTime:'Total play time',statDeaths:'Deaths',statLosses:'Failed attempts',statAttempts:'Attempts',statBosses:'Bosses defeated',statBlood:'Total blood collected',statBossBlood:'Boss blood collected',statClearBlood:'Blood on cleared stages',statDrained:'Total blood lost',statBossDrain:'Blood lost to bosses',statClearDrain:'Blood lost on clears',statDodges:'Swats dodged',statEscapes:'Chases escaped',statBites:'Bites started',statStealth:'Stealth bites',statAlerts:'Alerts triggered',statDashes:'Dashes',statDistanceFly:'Flight distance',statDistanceWalk:'Distance traveled',statKills:'Mosquitoes defeated (total)',statClearKills:'Defeated on clears',statShots:'Attacks used',statHits:'Attacks landed',statMisses:'Attacks missed',statAccuracy:'Hit rate',statBossHits:'Boss hits',statInterrupts:'Feeds interrupted',statWater:'Water stuns',statBugEvades:'Mosquito escapes',statTools:'Tool usage',statStages:'Stage breakdown',statFastest:'Fastest stage clear',statRetry:'Retries',shareResults:'Share results',copyResults:'Copy results & game link',copied:'Copied! Send it to your friends.',copyManual:'Select and copy the text below.',shareFailed:'Sharing unavailable; copy the results instead.',shareTitle:'I completed BUZZ! Mosquito Mission!',playLink:'Play here:',statCause:'Deaths by tool',stageBoss:'Boss',statCleared:'Stages cleared'});
Object.assign(I.ja,{life:'一撃終了・再挑戦可能',help4d:'目標量を吸ったらボスを狙おう。他の人間は巡回を続ける。一撃で失敗しても同じステージから再挑戦！',humanHelp4d:'5ステージそれぞれで3〜4匹の蚊を退治し、ボスに挑もう。水で止め、電撃やスプレーで大ダメージ！失敗しても再挑戦できる。',retryStage:'このステージを再挑戦',retryNote:'最初からやり直す必要なし！クリア済みのステージと記録は残る。',attempt:'{n}回目の挑戦',records:'ミッション記録',recordsNote:'失敗も成功も全て集計。時間は実際のプレイ時間のみ。',statTime:'合計プレイ時間',statDeaths:'死亡回数',statLosses:'失敗回数',statAttempts:'挑戦回数',statBosses:'ボス撃破数',statBlood:'総吸血量',statBossBlood:'ボス吸血量',statClearBlood:'クリア時の吸血量',statDrained:'総失血量',statBossDrain:'ボスによる失血',statClearDrain:'クリア時の失血量',statDodges:'攻撃回避数',statEscapes:'追跡からの逃走',statBites:'吸血回数',statStealth:'ステルス吸血',statAlerts:'警戒を起こした回数',statDashes:'ダッシュ回数',statDistanceFly:'飛行距離',statDistanceWalk:'移動距離',statKills:'蚊の退治数（合計）',statClearKills:'クリア時の退治数',statShots:'攻撃回数',statHits:'命中回数',statMisses:'外れ回数',statAccuracy:'命中率',statBossHits:'ボスへの命中',statInterrupts:'吸血阻止数',statWater:'水でスタンさせた数',statBugEvades:'蚊の逃走回数',statTools:'道具の使用記録',statStages:'ステージ別記録',statFastest:'最速クリア',statRetry:'再挑戦回数',shareResults:'記録を共有',copyResults:'記録とゲームリンクをコピー',copied:'コピーしました！友達に送ろう。',copyManual:'下のテキストを選択してコピー。',shareFailed:'共有できないためコピーしてください。',shareTitle:'BUZZ! 蚊の大作戦をクリア！',playLink:'プレイはこちら：',statCause:'死亡原因',stageBoss:'ボス',statCleared:'クリアしたステージ'});
Object.assign(I.hk,{perfectDodge:'百分百閃避！',perfectShort:'100% 閃避',boostedBug:'狂啜模式',boostedFeed:'狂啜中！快啲拍佢！',boostBonus:'閃避成功！下次吸血加速！',armored:'硬殼防禦',armorBroken:'硬殼失效！',bugRecover:'回復體力！',bossRage:'蚊王暴走！',bugHurt:'命中！未死呀！',damageLabel:'傷害',stunLabel:'定身',statPerfectDodges:'蚊仔完美閃避',statBoostBlood:'閃避額外失血',statDamage:'總傷害',statHeals:'頭目回復次數',humanHelp2d:'1–5 或 Q／E 換工具。F／空白鍵、右鍵或長按蚊仔攻擊。手、書 1 傷害；電蚊拍、噴霧 2 傷害。水槍定身，令閃避失效！',humanHelp3d:'蚊仔有體力！偶爾百分百閃避攻擊，成功閃避後會加速吸血，留意紫色提示。趁佢吸血或者定身時出擊！',humanHelp4d:'五關，每關先滅 3–4 隻蚊再打頭目！頭目可能有硬殼、高速閃避、自我回復或暴走。失敗可重試本關。',bugBoss1Trait:'硬殼 · 強力攻擊減傷，水槍破防',bugBoss2Trait:'極速 · 完美閃避後狂啜',bugBoss3Trait:'超快吸血 · 吸血時回復體力',bugBoss4Trait:'高閃避率 · 偷襲遠處人類',bugBoss5Trait:'硬殼 · 回復 · 半血暴走',bossHunt:'水槍定身先，再用電蚊拍重擊！'});
Object.assign(I.en,{perfectDodge:'PERFECT DODGE!',perfectShort:'100% DODGE',boostedBug:'BLOOD RUSH',boostedFeed:'BLOOD RUSH! Stop it feeding!',boostBonus:'Perfect dodge! Next bite is boosted!',armored:'ARMORED',armorBroken:'ARMOR DISABLED!',bugRecover:'HP RECOVERED!',bossRage:'BUZZ KING ENRAGED!',bugHurt:'HIT! STILL ALIVE!',damageLabel:'Damage',stunLabel:'Stun',statPerfectDodges:'Perfect dodges by mosquitoes',statBoostBlood:'Extra blood from dodge boosts',statDamage:'Total damage dealt',statHeals:'Boss recoveries',humanHelp2d:'Use 1–5 or Q/E to switch tools. F, Space, right-click or hold a mosquito to attack. Hand/book deal 1 damage; racket/spray deal 2. Water stuns and prevents dodges!',humanHelp3d:'Every mosquito has HP and can occasionally dodge an attack completely. A perfect dodge boosts its next bite. Watch the purple markers, and strike while they feed or are stunned!',humanHelp4d:'Stop 3–4 mosquitoes, then defeat the boss in each of five venues. Bosses have armor, speed, regeneration or rage. Failed stages can be retried.',bugBoss1Trait:'Armor · heavy damage reduced until stunned',bugBoss2Trait:'Blinding speed · boosted bites after dodges',bugBoss3Trait:'Rapid feeding · restores HP while biting',bugBoss4Trait:'High dodge rate · ambushes distant humans',bugBoss5Trait:'Armor · healing · enraged at half HP',bossHunt:'Stun the boss with water, then use the racket!'});
Object.assign(I.ja,{perfectDodge:'完全回避！',perfectShort:'100% 回避',boostedBug:'吸血ブースト',boostedFeed:'吸血ブースト！急いで止めろ！',boostBonus:'完全回避！次の吸血が加速！',armored:'装甲防御',armorBroken:'装甲無効！',bugRecover:'体力回復！',bossRage:'蚊王の暴走！',bugHurt:'命中！まだ生きてる！',damageLabel:'ダメージ',stunLabel:'スタン',statPerfectDodges:'蚊の完全回避回数',statBoostBlood:'回避ブーストの追加失血',statDamage:'総ダメージ',statHeals:'ボス回復回数',humanHelp2d:'1–5 / Q/Eで道具切替。F、スペース、右クリック、蚊の長押しで攻撃。手・本は1、電撃・スプレーは2ダメージ。水でスタンさせると回避不能！',humanHelp3d:'蚊には体力があり、ときどき攻撃を完全回避。成功すると次の吸血が加速する。紫の表示に注意し、吸血中やスタン中を狙おう！',humanHelp4d:'5ステージで各3–4匹の蚊とボスを退治。装甲、高速、回復、暴走などの特殊能力に注意。失敗しても再挑戦できる。',bugBoss1Trait:'装甲・スタンまで大ダメージを軽減',bugBoss2Trait:'超高速・完全回避で吸血加速',bugBoss3Trait:'高速吸血・吸血中に体力回復',bugBoss4Trait:'高回避率・遠くの人間を奇襲',bugBoss5Trait:'装甲・回復・体力半分で暴走',bossHunt:'水でスタンさせて電撃ラケットで攻撃！'});
Object.assign(I.hk,{touchDashHelp:'手機：連撳兩下場景或方向掣，或者快速掃向想衝刺嘅方向。慢慢拖曳仍可移動。',phaseRegularShort:'普通',phaseBossShort:'頭目',bloodShort:'吸血',enemyBloodShort:'失血',bossBloodShort:'頭目血量'});
Object.assign(I.en,{touchDashHelp:'Mobile: double-tap the scene or a direction button, or quickly swipe to dash. Slow drags still move normally.',phaseRegularShort:'NORMAL',phaseBossShort:'BOSS',bloodShort:'Blood',enemyBloodShort:'Lost',bossBloodShort:'Boss blood'});
Object.assign(I.ja,{touchDashHelp:'スマホ：画面か方向ボタンをダブルタップ、または素早くスワイプしてダッシュ。ゆっくりドラッグで通常移動。',phaseRegularShort:'通常',phaseBossShort:'ボス',bloodShort:'吸血',enemyBloodShort:'失血',bossBloodShort:'ボス吸血'});
Object.assign(I.hk,{mobileSettings:'手機操控',controlLayout:'操控方式',layoutJoystick:'搖桿（推薦）',layoutJoystickDesc:'左手控制方向，右手吸血／拍蚊',layoutClassic:'經典方向鍵',layoutClassicDesc:'原本四個方向掣',layoutEasy:'輕觸操控',layoutEasyDesc:'長按畫面移動，無左手掣',cameraZoom:'鏡頭距離',zoomWide:'廣角',zoomNormal:'標準',zoomClose:'近鏡',controlsOpacity:'按掣透明度',opacityLight:'淡',opacityBalanced:'中',opacitySolid:'實',doneSettings:'完成',mobileTip:'手機橫放可以睇多啲場景。連撳兩下畫面或快速掃動就可以衝刺。',hudExpand:'展開任務資訊',hudCollapse:'收起任務資訊',touchDashNew:'手機：拖動搖桿或長按場景移動，連撳兩下畫面或快速掃動衝刺。可喺手機操控設定轉換玩法。',swatTouch:'長按拍蚊',moveJoystick:'移動搖桿'});
Object.assign(I.en,{mobileSettings:'Mobile controls',controlLayout:'Control style',layoutJoystick:'Joystick (recommended)',layoutJoystickDesc:'Steer with your left thumb, act with your right',layoutClassic:'Classic D-pad',layoutClassicDesc:'Original four direction buttons',layoutEasy:'Easy Touch',layoutEasyDesc:'Hold the scene to move, no left-hand controls',cameraZoom:'Camera distance',zoomWide:'Wide',zoomNormal:'Normal',zoomClose:'Close',controlsOpacity:'Control opacity',opacityLight:'Light',opacityBalanced:'Medium',opacitySolid:'Solid',doneSettings:'Done',mobileTip:'Rotate your phone for a wider view. Double-tap the scene or swipe quickly to dash.',hudExpand:'Expand mission details',hudCollapse:'Collapse mission details',touchDashNew:'Mobile: steer with the joystick or hold the scene to move. Double-tap the scene or swipe quickly to dash. Change layouts in Mobile controls.',swatTouch:'HOLD TO SWAT',moveJoystick:'Movement joystick'});
Object.assign(I.ja,{mobileSettings:'スマホ操作',controlLayout:'操作タイプ',layoutJoystick:'スティック（おすすめ）',layoutJoystickDesc:'左手で移動、右手で吸血・攻撃',layoutClassic:'十字ボタン',layoutClassicDesc:'従来の4方向ボタン',layoutEasy:'かんたんタッチ',layoutEasyDesc:'画面長押しで移動、左手ボタンなし',cameraZoom:'カメラ距離',zoomWide:'広角',zoomNormal:'標準',zoomClose:'近距離',controlsOpacity:'ボタンの透明度',opacityLight:'薄い',opacityBalanced:'中',opacitySolid:'濃い',doneSettings:'完了',mobileTip:'スマホを横向きにすると広く見えます。画面のダブルタップや素早いスワイプでダッシュ。',hudExpand:'ミッション情報を開く',hudCollapse:'ミッション情報を閉じる',touchDashNew:'スマホ：スティックや画面長押しで移動。ダブルタップや素早いスワイプでダッシュ。スマホ操作設定で操作を変更できます。',swatTouch:'長押しで攻撃',moveJoystick:'移動スティック'});
Object.assign(I.hk,{life:'每關蚊命',livesLabel:'蚊命',playerPerfectDodge:'完美閃避！',escapeNow:'好機會！快啲走甩！',statPlayerPerfectDodges:'保命完美閃避',dodgeLines:['好險！','逃過一劫！','嚇屎朕呀！','差啲變蚊餅！','嘩！有驚無險！','拍空氣啦你！','我條蚊命好矜貴㗎！','差啲去咗賣鹹鴨蛋！'],help4d:'每關先吸夠血量，再挑戰頭目。每關有兩次自動完美閃避，第三次致命攻擊先會輸；可重試本關！'});
Object.assign(I.en,{life:'Lives per stage',livesLabel:'Lives',playerPerfectDodge:'PERFECT DODGE!',escapeNow:'Close call! Escape now!',statPlayerPerfectDodges:'Life-saving perfect dodges',dodgeLines:['That was close!','Lived to buzz another day!','My tiny life flashed before my eyes!','Almost a mosquito pancake!','Phew! Not today!','You just swatted air!','My precious little life!','Not ready to be bug dust!'],help4d:'Fill the normal quota, then challenge the boss. Two automatic perfect dodges per stage; the third lethal hit ends the attempt. You can retry!'});
Object.assign(I.ja,{life:'各ステージの残機',livesLabel:'残機',playerPerfectDodge:'完全回避！',escapeNow:'危なかった！今のうちに逃げろ！',statPlayerPerfectDodges:'命を救った完全回避',dodgeLines:['あぶなっ！','九死に一生！','心臓止まるかと思った！','蚊せんべいになるところだった！','ふぅ、セーフ！','空振りだよ〜！','大事な命なんだから！','まだ死ねないぞ！'],help4d:'目標量を吸ったらボスに挑戦。各ステージで2回自動完全回避、3回目の致命的な攻撃で失敗。再挑戦できる！'});
let lang=localStorage.getItem('buzz-lang-v5')||'hk'; if(!I[lang])lang='hk'; const t=k=>I[lang][k]||k;
function translate(){document.documentElement.lang=lang==='hk'?'zh-HK':lang;document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));document.querySelectorAll('[data-lang]').forEach(el=>el.classList.toggle('active',el.dataset.lang===lang));$('sound').title=t(muted?'soundOff':'soundOn');if(venue)$('previewName').textContent=t(venue);if(state!=='menu')updateHUD();if(state==='lost'||state==='clear'||state==='won')showResult(state,lastZap);if(activeBite&&activeZone)$('biteFocus').textContent=(stealthAttack(activeBite)?t('stealthBite'):t('closeUp'))+'  /  '+t(activeZone.name);if(window._mouseLegend)window._mouseLegend.textContent=t('mouse');modeUI();applyMobileSettings();}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('buzz-lang-v5',lang);translate();});
const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});
if(!gl){$('error').classList.remove('hidden');throw new Error('WebGL unavailable')}
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,s)=>a.map(n=>n*s),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1)),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,p)=>a+(b-a)*p,rand=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
function mm(a,b){let r=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)r[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return r}
function mvec(m,p,w=1){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12]*w,m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13]*w,m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]*w,m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15]*w]}
function look(eye,tar){let z=unit(sub(eye,tar)),x=unit(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])}
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);const inorm=new Float32Array([1,0,0,0,1,0,0,0,1]);
function shader(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();
gl.attachShader(program,shader(gl.VERTEX_SHADER,`precision mediump float; attribute vec3 aPos,aNormal,aColor; uniform mat4 uVP,uModel; uniform mat3 uNormal; uniform float uExtrude; varying vec3 vNormal,vColor,vWorld; void main(){vec4 world=uModel*vec4(aPos,1.);vNormal=normalize(uNormal*aNormal);world.xyz+=vNormal*uExtrude;vWorld=world.xyz;vColor=aColor;gl_Position=uVP*world;}`));
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 vNormal,vColor,vWorld;uniform vec3 uFog;uniform float uAlpha;uniform float uFlat; void main(){vec3 n=normalize(vNormal);float d=dot(n,normalize(vec3(-.45,1.,.65)));float l=d>.60?1.12:d>.08?.94:.66; vec3 col=vColor*mix(l,1.,uFlat);col+=pow(max(0.,dot(n,normalize(vec3(.6,.45,-.7)))),3.)*.035;float fog=clamp((length(vWorld.xz)-11.)*.035,0.,.18);gl_FragColor=vec4(mix(col,uFog,fog),uAlpha);}`));
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc={};['aPos','aNormal','aColor'].forEach(n=>loc[n]=gl.getAttribLocation(program,n));['uVP','uModel','uNormal','uFog','uAlpha','uExtrude','uFlat'].forEach(n=>loc[n]=gl.getUniformLocation(program,n));gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.uniform1f(loc.uAlpha,1);gl.uniform1f(loc.uExtrude,0);gl.uniform1f(loc.uFlat,0);
const meshes={};function mesh(n,verts){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);meshes[n]={b,n:verts.length/6,v:verts};}
function tri(arr,a,b,c,na,nb,nc){arr.push(...a,...na,...b,...nb,...c,...nc)}
function cube(){const a=[];for(let axis=0;axis<3;axis++)for(let side of [-1,1]){let n=V();n[axis]=side;let u=V(),v=V();u[(axis+1)%3]=1;v[(axis+2)%3]=side;let h=mul(n,.5),p=add(add(h,mul(u,-.5)),mul(v,-.5)),q=add(add(h,mul(u,.5)),mul(v,-.5)),r=add(add(h,mul(u,.5)),mul(v,.5)),s=add(add(h,mul(u,-.5)),mul(v,.5));tri(a,p,q,r,n,n,n);tri(a,p,r,s,n,n,n)}return a}
function sphere(w=14,h=9){const a=[];const p=(i,j)=>[Math.sin(j*Math.PI/h)*Math.cos(i*TAU/w)*.5,Math.cos(j*Math.PI/h)*.5,Math.sin(j*Math.PI/h)*Math.sin(i*TAU/w)*.5];for(let j=0;j<h;j++)for(let i=0;i<w;i++){let x=p(i,j),y=p(i+1,j),z=p(i+1,j+1),q=p(i,j+1);tri(a,x,y,z,unit(x),unit(y),unit(z));tri(a,x,z,q,unit(x),unit(z),unit(q))}return a}
function cylinder(top=1,bot=1,n=14){let a=[];for(let i=0;i<n;i++){let u=i*TAU/n,v=(i+1)*TAU/n;let b=[Math.cos(u)*bot*.5,-.5,Math.sin(u)*bot*.5],c=[Math.cos(v)*bot*.5,-.5,Math.sin(v)*bot*.5],d=[Math.cos(v)*top*.5,.5,Math.sin(v)*top*.5],e=[Math.cos(u)*top*.5,.5,Math.sin(u)*top*.5],nu=unit([Math.cos(u),(bot-top)*.5,Math.sin(u)]),nv=unit([Math.cos(v),(bot-top)*.5,Math.sin(v)]);tri(a,b,e,d,nu,nu,nv);tri(a,b,d,c,nu,nv,nv);tri(a,[0,-.5,0],b,c,[0,-1,0],[0,-1,0],[0,-1,0]);tri(a,[0,.5,0],d,e,[0,1,0],[0,1,0],[0,1,0])}return a}
function torus(N=24,M=6){let a=[];function p(i,j){let u=i*TAU/N,v=j*TAU/M;return [(0.44+.055*Math.cos(v))*Math.cos(u),.055*Math.sin(v),(0.44+.055*Math.cos(v))*Math.sin(u)]}function n(i,j){let u=i*TAU/N,v=j*TAU/M;return [Math.cos(v)*Math.cos(u),Math.sin(v),Math.cos(v)*Math.sin(u)]}for(let i=0;i<N;i++)for(let j=0;j<M;j++){tri(a,p(i,j),p(i,j+1),p(i+1,j+1),n(i,j),n(i,j+1),n(i+1,j+1));tri(a,p(i,j),p(i+1,j+1),p(i+1,j),n(i,j),n(i+1,j+1),n(i+1,j));}return a}
mesh('box',cube());mesh('ball',sphere());mesh('cyl',cylinder());mesh('cone',cylinder(0,1));mesh('taper',cylinder(.72,1));mesh('ring',torus());
const colorCache={};function rgb(c){if(Array.isArray(c))return c;if(colorCache[c])return colorCache[c];let v=c.replace('#','');if(v.length===3)v=v.split('').map(x=>x+x).join('');return colorCache[c]=[parseInt(v.slice(0,2),16)/255,parseInt(v.slice(2,4),16)/255,parseInt(v.slice(4,6),16)/255]}
function basis(yaw=0,pitch=0,roll=0){let cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),cz=Math.cos(roll),sz=Math.sin(roll);return [[cy*cz+sy*sx*sz,cx*sz,-sy*cz+cy*sx*sz],[-cy*sz+sy*sx*cz,cx*cz,sy*sz+cy*sx*cz],[sy*cx,-sx,cy*cx]]}
function transform(p,s,b){return {m:new Float32Array([...mul(b[0],s[0]),0,...mul(b[1],s[1]),0,...mul(b[2],s[2]),0,...p,1]),n:new Float32Array([...mul(b[0],1/s[0]),...mul(b[1],1/s[1]),...mul(b[2],1/s[2])])}}
let outlinePass=false;
let staticData=[],staticBuffer=gl.createBuffer(),staticCount=0, baking=false;
function draw(type,p,s,c,yaw=0,pitch=0,roll=0,custom=null){s=s.map(x=>Math.max(.001,x));let b=custom||basis(yaw,pitch,roll),col=rgb(c),o=transform(p,s,b),me=meshes[type];if(baking){let v=me.v;for(let i=0;i<v.length;i+=6){let q=mvec(o.m,v.slice(i,i+3)),n=unit(add(add(mul(b[0],v[i+3]/s[0]),mul(b[1],v[i+4]/s[1])),mul(b[2],v[i+5]/s[2])));staticData.push(q[0],q[1],q[2],...n,...col)}return}
gl.bindBuffer(gl.ARRAY_BUFFER,me.b);gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.aNormal,3,gl.FLOAT,false,24,12);gl.disableVertexAttribArray(loc.aColor);
if(outlinePass&&Math.min(...s)>.09&&Math.max(...s)>.32&&type!=='ring'){
 let ex=transform(p,s.map(n=>n+.035),b);gl.cullFace(gl.FRONT);gl.uniformMatrix4fv(loc.uModel,false,ex.m);gl.uniformMatrix3fv(loc.uNormal,false,ex.n);gl.vertexAttrib3fv(loc.aColor,[.16,.145,.19]);gl.drawArrays(gl.TRIANGLES,0,me.n);gl.cullFace(gl.BACK)
}
gl.uniformMatrix4fv(loc.uModel,false,o.m);gl.uniformMatrix3fv(loc.uNormal,false,o.n);gl.vertexAttrib3fv(loc.aColor,col);gl.drawArrays(gl.TRIANGLES,0,me.n)}
function box(p,s,c,y=0){draw('box',p,s,c,y)}
function ball(p,s,c,y=0,pitch=0,roll=0){draw('ball',p,s,c,y,pitch,roll)}
function cyl(p,s,c,y=0){draw('cyl',p,s,c,y)}
function ring(p,s,c,y=0,pitch=0,roll=0){draw('ring',p,s,c,y,pitch,roll)}
function link(a,b,width,c,type='cyl'){let y=unit(sub(b,a)),x=unit(cross(Math.abs(y[1])>.91?[0,0,1]:[0,1,0],y)),z=cross(x,y);draw(type,mul(add(a,b),.5),[width,len(sub(b,a)),width],c,0,0,0,[x,y,z]);}
function bakeEnd(){baking=false;gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(staticData),gl.STATIC_DRAW);staticCount=staticData.length/9;staticData=[]}
function renderStatic(){gl.uniformMatrix4fv(loc.uModel,false,identity);gl.uniformMatrix3fv(loc.uNormal,false,inorm);gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.enableVertexAttribArray(loc.aColor);gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(loc.aNormal,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(loc.aColor,3,gl.FLOAT,false,36,24);gl.drawArrays(gl.TRIANGLES,0,staticCount);}
gl.enableVertexAttribArray(loc.aPos);gl.enableVertexAttribArray(loc.aNormal);
let vp=identity,camEye=[12,11,16],camTarget=[0,1,0],camRight=[1,0,0],camUp=[0,1,0],camForward=[0,0,-1],fov=.78,aspect=1,viewShift=0;
function resize(){let d=Math.min(window.devicePixelRatio||1,innerWidth<760?1.35:1.75),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}aspect=w/h}
function project(p){let a=mvec(vp,p);if(a[3]<=0)return null;return [(a[0]/a[3]*.5+.5)*canvas.clientWidth,(.5-a[1]/a[3]*.5)*canvas.clientHeight,a[2]/a[3]]}
function pickPlane(mx,my,y){const nx=mx/canvas.clientWidth*2-1,ny=1-my/canvas.clientHeight*2-viewShift;let dir=unit(add(add(camForward,mul(camRight,nx*Math.tan(fov/2)*aspect)),mul(camUp,ny*Math.tan(fov/2))));let q=(y-camEye[1])/dir[1];return q>0?add(camEye,mul(dir,q)):null}
const P={ink:'#252d35',skin:'#f5c6a0',cream:'#fff1d4',wood:'#ad7c54',darkwood:'#79573d',white:'#fdf9ed',leaf:'#5eaa78',shadow:'#a8aaa0'};
const venues=['living','bed','class','kitchen','garden','playground'],LEVEL_COUNT=5;
const VICTIM_BOSSES=[
 {id:2,kind:'book',name:'boss1',trait:'boss1Trait',color:'#8c524c',scale:1.10,skinRate:.63,alert:1.05,speed:1.02,sight:1.03,wind:1.00,dodge:0},
 {id:0,kind:'chase',name:'boss2',trait:'boss2Trait',color:'#df604d',scale:1.08,skinRate:1,alert:1.24,speed:1.32,sight:1.05,wind:.88,dodge:0},
 {id:4,kind:'paper',name:'boss3',trait:'boss3Trait',color:'#655eb0',scale:1.04,skinRate:.91,alert:1.10,speed:1.13,sight:1.10,wind:.94,dodge:1},
 {id:7,kind:'racket',name:'boss4',trait:'boss4Trait',color:'#397e9f',scale:1.12,skinRate:.90,alert:1.16,speed:1.15,sight:1.43,wind:.87,dodge:0},
 {id:6,kind:'racket',name:'boss5',trait:'boss5Trait',color:'#9d407f',scale:1.12,skinRate:.72,alert:1.23,speed:1.28,sight:1.25,wind:.86,dodge:1}
];
const SWARM_BOSSES=[
 {name:'bugBoss1',trait:'bugBoss1Trait',hp:5,speed:2.77,rate:.044,evade:.70,perfect:.20,boostRate:1.9,boostTime:3.2,armor:true,stunTime:2.05,size:.90,color:'#a15a42'},
 {name:'bugBoss2',trait:'bugBoss2Trait',hp:6,speed:3.82,rate:.048,evade:1.84,perfect:.40,boostRate:2.2,boostTime:3.3,quick:true,stunTime:1.85,size:.79,color:'#d3a431'},
 {name:'bugBoss3',trait:'bugBoss3Trait',hp:7,speed:2.94,rate:.077,evade:.80,perfect:.24,boostRate:2.0,boostTime:3.4,heal:2.8,stunTime:2.0,size:1.03,color:'#bb4b68'},
 {name:'bugBoss4',trait:'bugBoss4Trait',hp:8,speed:3.55,rate:.055,evade:2.15,perfect:.46,boostRate:2.15,boostTime:3.5,quick:true,shadow:true,stunTime:1.75,size:.83,color:'#6656aa'},
 {name:'bugBoss5',trait:'bugBoss5Trait',hp:9,speed:3.68,rate:.080,evade:1.68,perfect:.34,boostRate:2.3,boostTime:3.5,armor:true,heal:3.1,rage:true,stunTime:1.85,size:1.12,color:'#a34394'}
];
const GAME_LINK='https://alanh0vx.github.io/buzz/';
const STAT_KEYS=['dodges','playerPerfectDodges','escapes','bites','stealth','alerts','dashes','distance','kills','bossHits','shots','hits','interrupts','water','bugEvades','perfectDodges','boostBlood','damage','heals'];
const TOOL_KEYS=['hand','book','racket','water','spray','paper'];
let runRecord=null,attemptRecord=null;
function freshRunRecord(){runRecord={mode:gameMode,stages:runVenues.map((v,i)=>({venue:v,boss:gameMode==='human'?SWARM_BOSSES[i].name:VICTIM_BOSSES[i].name,attempts:[]}))};attemptRecord=null}
function beginAttempt(){
 if(!runRecord||runRecord.mode!==gameMode)freshRunRecord();
 let r=runRecord.stages[stageIndex];if(!r){attemptRecord=null;return}
 attemptRecord={stage:stageIndex,number:r.attempts.length+1,events:Object.fromEntries(STAT_KEYS.map(k=>[k,0])),tools:Object.fromEntries(TOOL_KEYS.map(k=>[k,0])),closed:false};
}
function recordStat(key,n=1){if(attemptRecord&&!attemptRecord.closed){attemptRecord.events[key]=(attemptRecord.events[key]||0)+n}}
function recordTool(key){if(attemptRecord&&!attemptRecord.closed){attemptRecord.tools[key]=(attemptRecord.tools[key]||0)+1}}
function saveAttempt(won,cause=''){
 const a=attemptRecord;if(!a||a.closed||a.stage!==stageIndex||runRecord?.mode!==gameMode)return;
 Object.assign(a,{closed:true,won,cause,time:elapsed,blood,bossBlood,phase});runRecord.stages[a.stage].attempts.push(a);
}
function recordSummary(rows=runRecord?.stages||[]){
 let all=rows.flatMap(r=>r.attempts),cleared=all.filter(a=>a.won),events=Object.fromEntries(STAT_KEYS.map(k=>[k,all.reduce((n,a)=>n+(a.events[k]||0),0)])),tools=Object.fromEntries(TOOL_KEYS.map(k=>[k,all.reduce((n,a)=>n+(a.tools[k]||0),0)]));
 let time=all.reduce((n,a)=>n+a.time,0),blood=all.reduce((n,a)=>n+a.blood+a.bossBlood,0),bossBlood=all.reduce((n,a)=>n+a.bossBlood,0),clearBlood=cleared.reduce((n,a)=>n+a.blood+a.bossBlood,0),clearKills=cleared.reduce((n,a)=>n+a.events.kills,0);
 return {all,cleared,events,tools,time,blood,bossBlood,clearBlood,clearKills,losses:all.length-cleared.length,retries:rows.reduce((n,r)=>n+Math.max(0,r.attempts.length-1),0),fastest:cleared.length?Math.min(...cleared.map(a=>a.time)):0};
}
function formatTime(sec){let n=Math.max(0,Math.floor(sec)),m=Math.floor(n/60);return m<60?String(m).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const ml=n=>n.toFixed(2)+' mL';
function statsEntries(sum,h){
 let e=sum.events;
 let common=[['statTime',formatTime(sum.time)],['statAttempts',sum.all.length],['statRetry',sum.retries],[h?'statLosses':'statDeaths',sum.losses],['statBosses',sum.cleared.length],['statFastest',sum.cleared.length?formatTime(sum.fastest):'—']];
 return common.concat(h?[
  ['statKills',e.kills],['statClearKills',sum.clearKills],['statDrained',ml(sum.blood)],['statBossDrain',ml(sum.bossBlood)],['statClearDrain',ml(sum.clearBlood)],['statShots',e.shots],['statHits',e.hits],['statMisses',Math.max(0,e.shots-e.hits)],['statAccuracy',e.shots?Math.round(e.hits/e.shots*100)+'%':'—'],['statBossHits',e.bossHits],['statInterrupts',e.interrupts],['statWater',e.water],['statBugEvades',e.bugEvades],['statPerfectDodges',e.perfectDodges],['statBoostBlood',ml(e.boostBlood)],['statDamage',e.damage],['statHeals',e.heals],['statDashes',e.dashes],['statDistanceWalk',Math.round(e.distance)+' m']
 ]:[
  ['statBlood',ml(sum.blood)],['statBossBlood',ml(sum.bossBlood)],['statClearBlood',ml(sum.clearBlood)],['statDodges',e.dodges],['statPlayerPerfectDodges',e.playerPerfectDodges],['statEscapes',e.escapes],['statBites',e.bites],['statStealth',e.stealth],['statAlerts',e.alerts],['statDashes',e.dashes],['statDistanceFly',Math.round(e.distance)+' m']
 ]);
}
function resultText(){
 const sum=recordSummary(),h=runRecord?.mode==='human';
 let stats=statsEntries(sum,h).map(([k,v])=>t(k)+': '+v);
 let tools=(h?TOOL_KEYS.filter(k=>k!=='paper'):TOOL_KEYS.filter(k=>k!=='water')).map(key=>t(key==='paper'?'paper':key+'Tool')+' '+(h?sum.tools[key]:sum.all.filter(a=>!a.won&&a.cause===key).length)).join(' · ');
 return [t('shareTitle'),'★ '+t(h?'humanMode':'mosquitoMode')+' · '+t('statCleared')+' '+sum.cleared.length+'/'+LEVEL_COUNT,...stats,'',t(h?'statTools':'statCause')+': '+tools,'',t('statStages')+':',...(runRecord?.stages||[]).map((r,i)=>{let a=recordSummary([r]);return (i+1)+'. '+t(r.venue)+' – '+formatTime(a.time)+' · '+t('statAttempts')+': '+a.all.length+' · '+ml(a.blood)+' · '+t(h?'statKills':'statDodges')+': '+(h?a.events.kills:a.events.dodges)})].join('\n');
}
function fullShareText(){return resultText()+'\n'+t('playLink')+' '+GAME_LINK}
function statCell(parent,label,value){let cell=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=label;v.textContent=String(value);cell.append(l,v);parent.append(cell)}
function renderRunRecord(){
 let sum=recordSummary(),h=runRecord?.mode==='human',grid=$('recordGrid'),stages=$('stageRecordList'),extra=$('extraRecordList');grid.innerHTML='';stages.innerHTML='';extra.innerHTML='';
 for(let [k,v] of statsEntries(sum,h))statCell(grid,t(k),v);
 for(let [i,r] of (runRecord?.stages||[]).entries()){
  let a=recordSummary([r]),card=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('span'),metrics=document.createElement('div');card.className='stage-record';title.textContent=String(i+1).padStart(2,'0')+' · '+t(r.venue);sub.textContent=t('stageBoss')+'：'+t(r.boss);metrics.className='stage-record-metrics';
  for(let [k,v] of [[ 'statAttempts',a.all.length],['statTime',formatTime(a.time)],[h?'statDrained':'statBlood',ml(a.blood)],[h?'statKills':'statDodges',h?a.events.kills:a.events.dodges],[h?'statLosses':'statDeaths',a.losses]])statCell(metrics,t(k),v);
  card.append(title,sub,metrics);stages.append(card);
 }
 $('extraRecordTitle').textContent=t(h?'statTools':'statCause');
 for(let key of (h?TOOL_KEYS.filter(k=>k!=='paper'):TOOL_KEYS.filter(k=>k!=='water'))){let val=h?sum.tools[key]:sum.all.filter(a=>!a.won&&a.cause===key).length;statCell(extra,t(key==='paper'?'paper':key+'Tool'),val)}
 $('shareText').value=fullShareText();
}
function renderRecordPanel(s){
 let won=s==='won';$('result').classList.toggle('final-record',won);$('runRecord').classList.toggle('hidden',!won);$('retryNote').classList.toggle('hidden',s!=='lost');$('attemptInfo').classList.toggle('hidden',won);
 $('attemptInfo').textContent=t('attempt').replace('{n}',attemptRecord?.number||1)+' · '+t('statTime')+' '+formatTime(elapsed);
 $('shareFallback').classList.add('hidden');$('shareStatus').textContent='';
 if(won)renderRunRecord();
}
async function copyRunResult(){
 let value=fullShareText();
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);$('shareStatus').textContent=t('copied');return true}}catch(e){}
 // A selectable result remains available where clipboard permissions are blocked.
 let box=$('shareText');box.value=value;$('shareFallback').classList.remove('hidden');try{box.focus();box.select();if(document.execCommand&&document.execCommand('copy')){$('shareStatus').textContent=t('copied');return true}}catch(e){}
 $('shareStatus').textContent=t('copyManual');return false;
}
async function shareRunResult(){
 try{if(typeof navigator.share==='function'){await navigator.share({title:'BUZZ! Mosquito Mission',text:resultText(),url:GAME_LINK});return}}catch(e){if(e.name==='AbortError')return}
 await copyRunResult();
}
let phase='regular',victimBoss=null,swarmBoss=null,bossBlood=0,bossGoal=0,bossIntroUntil=0;

let venue='living',fogColor='#bbdad4',floorColor='#e3c8a0',npcs=[],obstacles=[],state='menu',stageIndex=0,runVenues=[],blood=0,totalBlood=0,goal=.55,elapsed=0,lastZap=false,clock=0,calloutUntil=0,calloutKey='',muted=localStorage.getItem('buzz-muted')==='1',activeBite=null,activeZone=null,transition=null,biteZoom=0,sipTimer=0,fx=[];
let gameMode='mosquito',human=null,enemyBugs=[],humanTool=0,humanAmmo=[],humanPoint={down:false,target:null,x:0,y:0,id:null},killedCount=0,totalKills=0,humanLastBug=null;
const player={p:[2.5,2.3,3.8],yaw:0,vel:[0,0,0],dash:0,dashCool:0,wet:0,guard:0,dodgesLeft:2,dodgeSpeech:0,dodgeLine:-1};
function local(pos,yaw,x,y,z){let c=Math.cos(yaw),s=Math.sin(yaw);return [pos[0]+c*x+s*z,pos[1]+y,pos[2]-s*x+c*z]}
function at(pos,yaw,x,y,z,s,c,type='box'){draw(type,local(pos,yaw,x,y,z),s,c,yaw)}
function shadow(x,z,w,d,c='#b6b1a3'){cyl([x,.018,z],[w,.025,d],c)}
function plant(x,z,scale=1){let p=[x,0,z];shadow(x,z,1.1*scale,1.1*scale);draw('taper',[x,.35*scale,z],[.75*scale,.7*scale,.75*scale],'#c47b60');cyl([x,.71*scale,z],[.78*scale,.12*scale,.78*scale],'#e09a71');cyl([x,.785*scale,z],[.62*scale,.025,.62*scale],'#705744');for(let i=0;i<6;i++){let a=i*TAU/6;let top=[x+Math.cos(a)*.35*scale,(1.25+(i%3)*.19)*scale,z+Math.sin(a)*.35*scale];link([x,.76*scale,z],top,.05*scale,'#487c4d');ball(top,[.43*scale,.73*scale,.28*scale],i%2?'#6daf74':'#398a60',a,0,a*.12)}}
function chair(x,z,yaw=0,c='#e4a65b'){const p=[x,0,z];for(let a of [-1,1])for(let b of [-1,1])at(p,yaw,a*.37,.45,b*.37,[.095,.88,.095],P.darkwood);at(p,yaw,0,.94,0,[.92,.16,.92],c);at(p,yaw,0,1.42,-.41,[.88,.95,.12],c);at(p,yaw,0,1.75,-.43,[.98,.12,.15],P.darkwood)}
function table(x,z,w,d,yaw=0,h=1.45,c='#b77f50'){const p=[x,0,z];for(let a of [-1,1])for(let b of [-1,1])at(p,yaw,a*(w*.5-.18),h*.5,b*(d*.5-.18),[.15,h,.15],P.darkwood);at(p,yaw,0,h,0,[w,.15,d],c)}
function sofa(x,z,yaw=0,c='#83b5a8'){const p=[x,0,z];at(p,yaw,0,.37,0,[4.15,.65,1.65],'#466d68');at(p,yaw,0,.78,.17,[3.76,.42,1.4],c);at(p,yaw,0,1.37,-.63,[4.05,1.08,.5],c);for(let a of [-1,1]){at(p,yaw,a*1.9,.96,.06,[.45,.73,1.73],c);at(p,yaw,a*1.65,.13,.58,[.23,.2,.23],P.darkwood);at(p,yaw,a*1.4,1.28,-.25,[.78,.73,.26],a<0?'#ffd289':'#f19684','ball')}for(let i=-1;i<=1;i++)at(p,yaw,i*1.18,.99,.12,[1.14,.12,1.2],'#a4d2c3')}
function bookshelf(x,z,yaw=0,w=2.25){const p=[x,0,z];at(p,yaw,0,1.55,-.24,[w,3.1,.17],P.darkwood);for(let a of [-1,1])at(p,yaw,a*w*.49,1.55,0,[.13,3.1,.62],P.wood);for(let j=0;j<4;j++){at(p,yaw,0,.13+j*.96,0,[w,.14,.68],P.wood);if(j===3)continue;for(let i=0;i<6;i++){let h=.49+(i%3)*.12;at(p,yaw,-w*.39+i*w*.142,.25+j*.96+h/2,.02,[w*.115,h,.39],['#d97f70','#f6cf76','#81ada9','#86a4ce','#d6a883','#ece0bd'][(i+j)%6])}}}
function windowAt(x,z,w=3.5){box([x,2.85,z],[w,2.16,.13],'#6a8f91');box([x,2.85,z+.09],[w-.19,1.98,.10],'#b9dfe1');for(let i=-1;i<=1;i++)box([x+i*(w/2-.04),2.85,z+.17],[.13,2.14,.12],'#f7ecd1');box([x,2.85,z+.17],[w,.13,.12],'#f7ecd1');box([x,1.76,z+.21],[w+.18,.16,.3],'#fff1d3');box([x,3.94,z+.17],[w,.13,.12],'#f7ecd1');for(let a of [-1,1]){box([x+a*(w*.52),2.8,z+.24],[.48,2.23,.20],'#e6a17c');for(let i=0;i<3;i++)box([x+a*(w*.52)+(i-1)*.135,2.8,z+.36],[.05,2.22,.025],'#b76f5c')}}
function framed(x,y,z,w,h,c){box([x,y,z],[w+.14,h+.14,.12],P.darkwood);box([x,y,z+.065],[w,h,.07],'#fff2d6');ball([x-w*.13,y,z+.12],[w*.42,h*.51,.03],c);ball([x+w*.17,y-h*.12,z+.125],[w*.35,h*.37,.03],'#ffc575')}
function rug(x,z,w,d,c='#ea947f'){box([x,.028,z],[w,.035,d],c);box([x,.051,z],[w-.22,.017,d-.22],'#f7c098');box([x,.064,z],[w-.48,.018,d-.48],c);for(let i=-1;i<=1;i++)box([x+i*w*.25,.078,z],[.085,.013,d-.50],'#f5b998')}
function counter(x,z,w,d=1.5,h=1.85,c='#b4b9ae'){box([x,h/2,z],[w,h,d],c);box([x,h+.04,z],[w+.12,.18,d+.12],'#f5e9d4');for(let i=0;i<Math.round(w/.85);i++){let px=x-w/2+.43+i*.85;box([px,h*.52,z+d/2+.025],[.75,h*.79,.06],c);box([px,h*.78,z+d/2+.08],[.38,.065,.09],'#5d6963')}}
function lamp(x,z){cyl([x,.1,z],[.8,.14,.8],'#6e7774');cyl([x,1.55,z],[.08,2.85,.08],'#6e7774');draw('taper',[x,3.05,z],[1.03,.64,1.03],'#f4d39a');cyl([x,2.7,z],[.63,.06,.63],'#fff2bb')}
function tree(x,z,s=1){shadow(x,z,2.8*s,2.4*s,'#80ae87');draw('taper',[x,1.33*s,z],[.4*s,2.66*s,.42*s],'#8e7052');for(let i=0;i<6;i++){let a=i*TAU/6;ball([x+Math.cos(a)*.66*s,(2.75+(i%2)*.38)*s,z+Math.sin(a)*.66*s],[1.9*s,1.8*s,1.7*s],['#66aa70','#8fc47f','#4c9a65'][i%3])}ball([x,3.63*s,z],[1.9*s,1.6*s,1.9*s],'#9bd082')}
function bench(x,z,yaw=0){const p=[x,0,z];for(let a of [-1,1]){at(p,yaw,a*.95,.37,0,[.16,.74,.83],'#546b69');at(p,yaw,a*.95,1.12,-.39,[.14,1.28,.13],'#546b69')}for(let i=0;i<3;i++)at(p,yaw,0,.79,-.31+i*.31,[2.6,.12,.27],'#c89966');for(let i=0;i<2;i++)at(p,yaw,0,1.14+i*.31,-.42,[2.6,.24,.12],'#d5a36e')}
function flowerbed(x,z,w,d){box([x,.17,z],[w,.34,d],'#a57b60');box([x,.36,z],[w-.15,.1,d-.15],'#614e3e');for(let i=0;i<Math.floor(w*4);i++){let xx=x-w/2+.25+i*.23,zz=z+Math.sin(i*2)*d*.25;link([xx,.37,zz],[xx,.78+(i%3)*.09,zz],.052,'#4b9d5c');ball([xx,.82+(i%3)*.09,zz],[.18,.18,.18],['#f0a49e','#ffe39a','#f9d4e3'][i%3])}}
// A roomy 26 × 19 game field. Furniture keeps its familiar scale;
// the extra space is genuine flyable room and escape lanes.
const WORLD_X=13.0,WORLD_Z=9.5,PLAYER_X=12.55,PLAYER_Z=9.04,NPC_X=12.23,NPC_Z=8.78;
function cover(x,z,hx,hz,h){obstacles.push([x,z,hx,hz,h])}
function setupEnvironment(v){
 baking=true;staticData=[];obstacles=[];
 let outdoor=v==='garden'||v==='playground';
 fogColor=outdoor?'#b6dfd2':'#c5ded8';floorColor=outdoor?'#a8ce94':v==='class'?'#d3c6ab':v==='kitchen'?'#d4ded0':'#e4c7a0';
 box([0,-.29,0],[WORLD_X*2+.5,.50,WORLD_Z*2+.4],outdoor?'#6d9c79':'#9d8267');
 box([0,-.035,0],[WORLD_X*2,.10,WORLD_Z*2],floorColor);
 if(outdoor){
  for(let x=-12;x<=12;x+=2)for(let z=-8.8;z<=8.8;z+=1.7){let a=Math.sin(x*5+z*11);if(a>.1)box([x,.028,z],[.28,.02,.15],'#81b57b',a*2)}
  for(let x=-12.5;x<13;x+=1.25)box([x,.54,-9.05],[.15,1.08,.15],'#e8e2c3');
  for(let z=-8.5;z<=8.9;z+=1.25)box([-12.65,.54,z],[.15,1.08,.15],'#e8e2c3');
  for(let y of [.4,.86]){box([0,y,-9.05],[25.5,.12,.13],'#f4edcf');box([-12.65,y,0],[.13,.12,18.2],'#f4edcf')}
  tree(-11,-6.9,1);cover(-11,-6.9,.62,.62,3.6);tree(10.9,-7.0,1.05);cover(10.9,-7.0,.65,.65,3.8);tree(-10.9,6.5,.90);cover(-10.9,6.5,.64,.64,3.2);
  flowerbed(0,-8.35,6.5,.9);bench(-8.8,-5.05,.15);bench(8.8,-5.1,-.15);
  if(v==='garden'){
   for(let i=0;i<16;i++){let x=-11.5+i*1.52;box([x,.027,1.9+Math.sin(i*.43)*.74],[1.36,.045,1.32],'#d5ccaa',Math.sin(i)*.12)}
   let x=-.8,z=-4.6; cyl([x,.25,z],[2.7,.5,2.7],'#798f91');cyl([x,.56,z],[2.45,.16,2.45],'#93cbd1');cyl([x,.95,z],[.25,.85,.25],'#e6e3c9');cyl([x,1.37,z],[.85,.14,.85],'#d6e5d3');
   for(let i=0;i<7;i++){let a=i*TAU/7;ball([x+Math.cos(a)*.30,1.6+Math.sin(i)*.15,z+Math.sin(a)*.30],[.10,.25,.10],'#acd9e2')}
   cover(x,z,1.42,1.42,.66);tree(9.8,4.7,.90);cover(9.8,4.7,.62,.62,3.25);flowerbed(5.9,6.5,4.2,1.1);flowerbed(-6.6,5.4,3.8,1);
   bench(.3,7.6,Math.PI);flowerbed(-11,0,2.1,1);
  }else{
   box([-.1,.035,-3.3],[13.0,.04,6.6],'#d5ba92');
   const sx=5.5,sz=-5.4;for(let a of [-1,1])for(let b of [-1,1])link([sx+a*1.5,.1,sz+b*.85],[sx+a*1.5,3,sz],.16,'#729ea2');
   link([sx-1.65,3,sz],[sx+1.65,3,sz],.19,'#e4a25f');
   for(let a of [-1,1]){let x=sx+a*.85;link([x-.3,2.96,sz],[x-.3,.94,sz],.04,'#657b74');link([x+.3,2.96,sz],[x+.3,.94,sz],.04,'#657b74');box([x,.91,sz],[.76,.13,.5],'#e27c62')}
   cover(sx,sz,1.7,.88,1.05);
   const dx=-5.8,dz=-4.0;for(let a of [-1,1])for(let b of [-1,1])box([dx+a*.6,.95,dz+b*.6],[.16,1.9,.16],'#e07e6a');
   box([dx,1.95,dz],[1.45,.18,1.45],'#e6cb85');for(let i=0;i<6;i++)box([dx,1.9-i*.28,dz+.65+i*.42],[1.4,.18,.48],'#81bfc4');for(let i=0;i<5;i++)box([dx,1.83-i*.34,dz-.8-i*.18],[1,.085,.18],'#a27b5b');
   cover(dx,dz,.8,.8,2.1);ball([5.8,.36,5.6],[.68,.68,.68],'#ed826e');ball([-7.8,.25,4.8],[.49,.49,.49],'#e6cd65');
   box([9.8,.12,3.3],[3.0,.24,2.85],'#c49e72');box([9.8,.25,3.3],[2.7,.08,2.55],'#e3cda1');flowerbed(0,8.0,4.8,.85);
  }
 }else{
  if(v==='kitchen'||v==='class')for(let i=-12;i<=12;i++)for(let z=-9;z<=9;z++)box([i,.025,z],[.975,.025,.975],(i+z)%2===0?(v==='kitchen'?'#e5e9d9':'#d9cdb9'):(v==='kitchen'?'#cddbc9':'#cbbfa9'));
  if(v==='living'||v==='bed'){
   for(let i=-12.5;i<13;i+=.8)box([i,.022,0],[.025,.014,19.0],'#c5a681');
   for(let i=-12.2;i<13;i+=1.6)for(let z=-8;z<9;z+=3.1)box([i,.023,z+((i+13)%3)*.35],[.76,.013,.022],'#bc9e79');
  }
  const wall=v==='kitchen'?'#e7e9d8':v==='class'?'#dbe3cc':v==='bed'?'#dfcfcf':'#e8d9b7';
  box([0,2.17,-9.42],[26,4.35,.23],wall);box([-12.93,2.17,0],[.22,4.35,19],wall);
  box([0,.18,-9.27],[25.8,.35,.13],'#a68a6c');box([-12.78,.18,0],[.13,.35,18.5],'#a68a6c');
  box([0,4.37,-9.41],[26,.14,.29],'#fff3d8');box([-12.94,4.37,0],[.29,.14,19],'#fff3d8');
  windowAt(5.2,-9.26,3.7);
  if(v!=='class'&&v!=='kitchen')windowAt(-6.5,-9.26,3.5);
  if(v!=='class'){framed(-1.5,2.9,-9.25,1.6,1.2,'#77bcb0');framed(.75,3.12,-9.25,1.2,.9,'#ef947d')}
  if(v==='living'){
   rug(-2.4,-1.15,8.5,5.6,'#d99b83');
   sofa(-3.9,-6.5,0,'#82b7a8');cover(-3.9,-6.5,2.2,.98,1.94);
   sofa(-10.5,-1.7,Math.PI/2,'#dfad75');cover(-10.5,-1.7,.98,2.2,1.94);
   table(-3.4,-3.8,2.4,1.25,0,.78,'#b7865f');cover(-3.4,-3.8,1.28,.70,.94);
   box([-3.45,.91,-3.8],[.69,.12,.52],'#769ab0');cyl([-4.05,.94,-3.8],[.33,.22,.33],'#f6e5bc');cyl([-4.05,1.06,-3.8],[.24,.03,.24],'#704835');
   counter(8.2,-7.15,3.9,1.1,.94,'#bd8f67');box([8.2,1.95,-7.46],[3.13,1.92,.2],'#293d40');box([8.2,1.95,-7.34],[2.89,1.69,.045],'#79a5b4');box([8.2,.99,-7.4],[1.3,.1,.65],'#484d4b');cover(8.2,-7.15,2.05,.75,2.95);
   bookshelf(-11.8,-7.45,Math.PI/2,2.4);cover(-11.8,-7.45,.55,1.26,3.15);lamp(11.1,-7.5);plant(10.8,5.75,1.18);
   table(-8.8,6.5,1.7,1.1,0,.86,'#c58e6b');cover(-8.8,6.5,.94,.62,.95);plant(-10.5,6.5,.95);
  }
  if(v==='bed'){
   rug(1.6,.9,7.1,5.7,'#b3b3d5');const bedp=[-6.7,0,-5.9];
   at(bedp,0,0,.38,0,[3.4,.64,4.0],'#ad845d');at(bedp,0,0,.78,0,[3.25,.38,3.92],'#fff2db');at(bedp,0,0,1.0,.55,[3.2,.25,2.78],'#99b6cb');at(bedp,0,0,1.4,-1.92,[3.48,2.08,.21],'#a97b58');
   for(let a of [-1,1])at(bedp,0,a*.81,1.1,-1.34,[1.32,.35,.84],'#f9e7ce','ball');for(let i=0;i<5;i++)at(bedp,0,0,1.14,-.35+i*.57,[3.18,.035,.075],'#c8d9e4');
   cover(-6.7,-5.9,1.85,2.1,1.15);counter(-9.2,-7.1,1.16,1.2,1.05,'#d6a47b');lamp(-9.65,-6.4);
   bookshelf(8.5,-8.15,0,2.6);cover(8.5,-8.15,1.4,.48,3.15);
   table(-10.6,-.5,2.9,1.35,Math.PI/2,1.4,'#c99875');cover(-10.6,-.5,.77,1.53,1.5);chair(-9.5,-.4,-Math.PI/2,'#a5bbc5');
   counter(9.8,4.0,2.5,1.25,1.7,'#cda480');cover(9.8,4.0,1.35,.72,1.9);plant(11.4,6.4,1.1);
  }
  if(v==='class'){
   box([-2.3,2.5,-9.25],[7.0,2.3,.15],'#576f60');box([-2.3,2.5,-9.14],[6.74,2.04,.05],'#48685a');box([-2.3,1.36,-9.03],[7.15,.16,.21],'#b58c62');
   for(let i=0;i<3;i++)box([-5.1+i*.85,2.95-i*.26,-9.10],[.72,.035,.025],'#f7efd0');
   table(-2.5,-6.45,2.8,1.2,0,1.55,'#ae7e57');cover(-2.5,-6.45,1.5,.69,1.67);chair(-2.5,-7.25,0,'#afc1be');
   for(let a of [-1,1])for(let b=0;b<3;b++){let x=a*7.5,z=-2.7+b*4.2;table(x,z,2.1,1.15,0,1.42,'#c89966');cover(x,z,1.15,.68,1.50);chair(x,z+.99,Math.PI,'#bcd0a4');box([x,1.53,z],[.52,.085,.42],b?'#a0b9cb':'#e2ae7e')}
   bookshelf(-11.8,-6.6,Math.PI/2,2.4);cover(-11.8,-6.6,.5,1.28,3.16);plant(11.1,-6.4,1.0);
  }
  if(v==='kitchen'){
   counter(-5.5,-8.1,8.1,1.65,1.65,'#94b3a6');cover(-5.5,-8.1,4.2,.96,1.84);
   counter(-11.55,-3.6,1.8,4.3,1.65,'#94b3a6');cover(-11.55,-3.6,1.0,2.24,1.84);
   for(let i=0;i<5;i++){box([-8.8+i*1.55,3.2,-8.94],[1.42,1.4,.74],'#d4dfc2');box([-8.8+i*1.55,3.2,-8.52],[1.29,1.24,.11],'#dfe8ca');box([-8.8+i*1.55,2.77,-8.41],[.5,.075,.13],'#809080')}
   box([8.4,1.9,-8.1],[2.02,3.8,1.8],'#e4e5dc');box([8.4,2.7,-7.15],[1.94,2.08,.1],'#f0efe5');box([8.4,.85,-7.15],[1.94,1.43,.1],'#f0efe5');box([7.65,2.45,-7.03],[.11,.85,.13],'#9faeaa');cover(8.4,-8.1,1.12,1.0,3.8);
   box([-4.7,1.8,-8.1],[2.1,.06,1.15],'#849696');for(let a of [-1,1])for(let b of [-1,1])ring([-4.7+a*.49,1.85,-8.1+b*.3],[.48,.14,.48],'#3a4848');
   box([-7.7,1.83,-8.10],[1.4,.07,.94],'#839b9e');box([-7.7,1.88,-8.1],[1.08,.07,.67],'#4c6568');link([-7.7,1.84,-8.5],[-7.7,2.37,-8.5],.09,'#9cb4b2');link([-7.7,2.37,-8.5],[-7.7,2.37,-8.15],.09,'#9cb4b2');
   counter(.7,-3.4,3.1,1.45,1.48,'#8cb6ad');cover(.7,-3.4,1.64,.82,1.68);box([.6,1.61,-3.4],[.8,.06,.53],'#b88965');cyl([1.5,1.72,-3.35],[.35,.23,.35],'#e2b46f');
   table(-7.5,3.6,2.9,1.7,0,1.4,'#b99673');cover(-7.5,3.6,1.53,.94,1.5);chair(-7.5,4.95,Math.PI,'#edbc89');chair(-7.5,2.25,0,'#edbc89');
   cyl([-7.5,1.52,3.6],[.71,.07,.71],'#f5ead2');for(let i=0;i<4;i++)ball([-7.78+i*.18,1.69,3.6],[.25,.25,.25],['#df8266','#edb85d','#82ac72'][i%3]);plant(10.6,5.9,1.25);
  }
 }
 bakeEnd();
}

const skins=['#f6c8a4','#e9ad86','#edc3a2','#d99b77','#f4c7a5','#f6d2b1','#e5b898','#edc5a3'];
const hairs=['#393045','#31415f','#c2c1ca','#735039','#344d49','#7c526c','#b1aec2','#47445e'];
const irises=['#b878aa','#5483c4','#746b91','#bc9154','#60a295','#a273b3','#8a7c9d','#5375ac'];
const shirts=['#f3c6cb','#e6effd','#c7d0a3','#f7d691','#7fb9ae','#edf3fc','#dca4b5','#bfd4ee'];
const pants=['#48516c','#3e4a69','#7b6f65','#5c7295','#4e6968','#3c4e77','#88758e','#455e85'];
let placedMark=[];
function makeNPC(id,x,z,activity,kind,yaw=.3){
  let size=id===2||id===6?.91:id===3||id===5?.76:1;
  let n={id,p:[x,0,z],home:[x,0,z],yaw,activity,kind,scale:size,skin:skins[id],hair:hairs[id],shirt:shirts[id],pants:pants[id],alert:0,mode:'idle',wind:0,cool:0,wtime:rand(0,5),step:rand(0,TAU),bubble:null,bubbleTill:0,anger:0,aim:null,marker:null,walk:false,ear:false,hitUsed:false,shorts:[1,3,4,5,7].includes(id),earPingAt:0,lastAlertSound:0,visible:false,lastKnown:null,lastSeen:-99,searchTime:0,searchYaw:0,giveUp:0,biteFeel:0,wasStealth:false,cutPose:null};
  const m=document.createElement('div');m.className='marker';m.innerHTML='<div class="alert-burst hidden">!</div><div class="bubble hidden"></div><div class="marker-name"></div><div class="marker-meter"><div></div></div>';$('markers').append(m);n.marker=m;return n;
}
function populate(v){
  $('markers').innerHTML='';npcs=[];
  const layouts={
  living:[[-1.5,1.1,'stand',0],[6.2,2.8,'walk',1],[-7.1,1.7,'sit',2],[5.2,-3.3,'stand',7]],
  bed:[[-1.8,.8,'stand',0],[6.1,2.6,'walk',1],[-8,1.3,'sit',6],[6.2,-4.4,'stand',5]],
  class:[[-1,-4.1,'stand',2],[3.9,1.6,'walk',3],[-4.4,4.8,'sit',5],[.8,6.4,'play',7]],
  kitchen:[[-1.8,.9,'stand',0],[7.2,-2.8,'walk',4],[-6.3,5.6,'sit',6],[2.8,-5.1,'stand',1]],
  garden:[[-4.3,2,'walk',4],[5.1,-1.8,'stand',6],[-8.8,-4.35,'sit',2],[7.2,5.8,'play',3]],
  playground:[[-.4,1.6,'walk',0],[6.9,2.8,'play',3],[-8.8,-4.35,'sit',6],[-5.6,6.4,'play',5]]
  };
  const arr=layouts[v];const extra=personalityShuffle(v==='living'||v==='bed'||v==='class'?['book','paper','spray']:['water','spray','book'])[0];
  let types=personalityShuffle(['chase','racket','flee',extra]);
  // Adults carry the comic tools; younger NPCs chase, flee or use hand swats.
  for(let i=0;i<arr.length;i++){if([3,5].includes(arr[i][3])&&['racket','paper','spray','book','water'].includes(types[i])){let j=arr.findIndex((a,j)=>![3,5].includes(a[3])&&!['racket','paper','spray','book','water'].includes(types[j]));if(j>=0)[types[i],types[j]]=[types[j],types[i]];else types[i]='chase'}}
  arr.forEach((a,i)=>npcs.push(makeNPC(a[3],a[0],a[1],a[2],types[i],rand(-.65,.65))));
  if(!npcs.some(n=>n.kind==='racket')){let n=npcs.find(n=>n.scale>=.8&&n.kind!=='flee');if(n)n.kind='racket'}
  if(!npcs.some(n=>n.kind==='chase')){let n=npcs.find(n=>n.kind==='flee')||npcs.find(n=>n.kind!=='racket');if(n)n.kind='chase'}

}
function personalityShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function seated(n){return n.activity==='sit'&&n.mode==='idle'&&len(sub(n.p,n.home))<.27}
function headLocal(n){return seated(n)?2.35:2.88}
function headPos(n){return local(n.p,n.yaw,0,headLocal(n)*n.scale,0)}
function bodySpots(n){
  let sit=seated(n),sh=sit?1.82:2.28,hy=headLocal(n),walk=n.walk||n.activity==='play'&&n.mode==='idle',step=walk?Math.sin(n.step*1.25)*.27:0;
  const spot=(name,id,x,y,z,nx,nz)=>({name,id,skin:local(n.p,n.yaw,x*n.scale,y*n.scale,z*n.scale),p:local(n.p,n.yaw,(x+nx*.27)*n.scale,y*n.scale,(z+nz*.27)*n.scale)});
  let a=[spot('neck','neck',0,sh+.10,.19,0,1),spot('neck','neckBack',0,sh+.10,-.18,0,-1)];
  for(let side of [-1,1]){
    let armY=sh-.67,armZ=sit?.48:walk?side*step:.12,armX=side*.72;
    if(side===1&&n.mode==='wind'){armY=sh+.56;armZ=.08;armX=.68}
    if(side===1&&n.mode==='strike'){armY=sh+.08;armZ=.94;armX=.31}
    if(side===1&&n.mode==='chase'){armY=sh-.02;armZ=.60;armX=.58}
    if(n.mode==='flee'){armY=sh+.24;armZ=.18;armX=side*.88}
    a.push(spot('arm','arm'+side,armX,armY,armZ,side,0));
    if(n.shorts){a.push(spot('leg','leg'+side,side*.28,sit?.58:.62,sit?.79:step*side*.5,side*.8,.55))}
    else a.push(spot('leg','leg'+side,side*.27,sit?.28:.29,sit?.82:step*side+.13,side*.7,.6));
  }
  return a;
}
function getSpot(n,id){let all=bodySpots(n);return all.find(z=>z.id===id)||all[0]}
function closestSpot(n,from=player.p){let spots=bodySpots(n);return spots.reduce((a,b)=>len(sub(b.p,from))<len(sub(a.p,from))?b:a)}
function bitePos(n){return closestSpot(n).p}
function weapon(n){return ['racket','paper','spray','book','water'].includes(n.kind)?n.kind:'hand'}
function aggressive(n){return ['chase','racket','paper','spray','book','water'].includes(n.kind)}
function reachOf(n){return n.kind==='spray'||n.kind==='water'?3.65:n.kind==='racket'?2.65:n.kind==='paper'||n.kind==='book'?2.45:2.05}

function earPos(n,side){return local(n.p,n.yaw,side*.55*n.scale,headLocal(n)*n.scale,.03*n.scale)}
// Smooth custom character geometry. The head, hair and garment are single surfaces;
// each arm and leg is one tapered, animated mesh with material bands.
function surfaceMesh(fn,nu=26,nv=16){
 let data=[],P=(u,v)=>fn((u%1+1)%1,clamp(v,0,1)),N=(u,v)=>{let p=P(u,v),du=sub(P(u+.0005,v),P(u-.0005,v)),dv=sub(P(u,v+.0005),P(u,v-.0005)),n=unit(cross(du,dv));return len(n)<.2?unit([p[0],p[1],p[2]]):n};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){let u=i/nu,w=(i+1)/nu,v=j/nv,t=(j+1)/nv,a=P(u,v),b=P(w,v),c=P(w,t),d=P(u,t),na=N(u,v),nb=N(w,v),nc=N(w,t),nd=N(u,t);tri(data,a,b,c,na,nb,nc);tri(data,a,c,d,na,nc,nd)}
 return data
}
const spow=(n,p)=>Math.sign(n)*Math.pow(Math.abs(n),p);
function headR(v){let r=Math.pow(Math.max(.00002,Math.sin(Math.PI*v)),.58);return [.56*r*(.83+.19*v),.515*r]}
function headSurface(u,v){let a=u*TAU,r=headR(v);return [spow(Math.sin(a),.88)*r[0],-.585+1.21*v,spow(Math.cos(a),.88)*r[1]]}
function faceZ(x,y){let v=clamp((y+.585)/1.21,.012,.988),r=headR(v);let q=clamp(Math.abs(x)/r[0],0,.998);return r[1]*Math.pow(Math.sqrt(Math.max(.002,1-Math.pow(q,2/.88))),.88)}
mesh('chibiHead',surfaceMesh(headSurface,34,23));
function capSurface(style,u,v){
 let a=u*TAU,front=clamp((Math.cos(a)+.14)/1.14,0,1),bob=style==='bob'||style==='long',old=style==='old',back=style==='long'?-.57:bob?-.41:old?-.20:-.25;
 let spikes=(.5+.5*Math.sin(a*(style==='spike'?7:5)+style.length*.8));let bangs=style==='old'?.29:style==='spike'?.25:.23;
 let edge=lerp(back,bangs+(spikes-.45)*.16,Math.pow(front,.82)),y=lerp(edge,.745,v);
 let rr=Math.pow(Math.max(.00002,Math.sin(Math.PI*clamp((y+.67)/1.415,0,1))),.52),x=spow(Math.sin(a),.89)*(.615*rr),z=spow(Math.cos(a),.90)*(.565*rr);
 if(style==='spike'){let bump=(Math.sin(a*6)*.5+.5)*Math.sin(v*Math.PI)*.055;x*=1+bump;z*=1+bump;y+=Math.max(0,Math.sin(a*5))*Math.sin(v*Math.PI)*.045}
 return [x,y,z];
}
for(let k of ['short','bob','long','spike','old'])mesh('hair-'+k,surfaceMesh((u,v)=>capSurface(k,u,v),38,17));
// Whole torso: smooth Japanese-style tunic, compact chibi proportions.
const torsoProfile=[[0,.27,.19],[.065,.435,.31],[.23,.45,.325],[.57,.405,.31],[.78,.45,.305],[.90,.34,.25],[1,.155,.15]];
function profileAt(v,side){for(let i=1;i<torsoProfile.length;i++)if(v<=torsoProfile[i][0]){let a=torsoProfile[i-1],b=torsoProfile[i],f=(v-a[0])/(b[0]-a[0]);return lerp(a[side],b[side],f*f*(3-2*f))}return torsoProfile.at(-1)[side]}
mesh('chibiTorso',surfaceMesh((u,v)=>[spow(Math.sin(u*TAU),.86)*profileAt(v,1),v-.5,spow(Math.cos(u*TAU),.86)*profileAt(v,2)],26,18));
const dynMesh=gl.createBuffer();
function coloredMesh(data,{outline=0,flat=false}={}){
 if(!data.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,dynMesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
 gl.uniformMatrix4fv(loc.uModel,false,identity);gl.uniformMatrix3fv(loc.uNormal,false,inorm);
 gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(loc.aNormal,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(loc.aColor,3,gl.FLOAT,false,36,24);
 if(outline>0){gl.disableVertexAttribArray(loc.aColor);gl.vertexAttrib3fv(loc.aColor,[.105,.10,.145]);gl.uniform1f(loc.uExtrude,outline);gl.uniform1f(loc.uFlat,1);gl.cullFace(gl.FRONT);gl.drawArrays(gl.TRIANGLES,0,data.length/9);gl.cullFace(gl.BACK);gl.uniform1f(loc.uExtrude,0)}
 gl.enableVertexAttribArray(loc.aColor);gl.uniform1f(loc.uFlat,flat?1:0);gl.drawArrays(gl.TRIANGLES,0,data.length/9);gl.uniform1f(loc.uFlat,0)
}
const pushVertex=(out,p,n,c)=>out.push(...p,...n,...c);
function sweepLimb(points,f,s){
 let path=[];
 for(let j=0;j<points.length-1;j++){let a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(j+2,points.length-1)];for(let k=0;k<2;k++){let t=k/2,t2=t*t,t3=t2*t;let p=b[0].map((x,i)=>.5*(2*x+(-a[0][i]+c[0][i])*t+(2*a[0][i]-5*x+4*c[0][i]-d[0][i])*t2+(-a[0][i]+3*x-3*c[0][i]+d[0][i])*t3));path.push({p:f(...p),r:lerp(b[1],c[1],t)*s,c:rgb(b[2])})}}
 let last=points.at(-1);path.push({p:f(...last[0]),r:last[1]*s,c:rgb(last[2])});
 const n=10,rings=[];
 for(let j=0;j<path.length;j++){let q=path[j],up=unit(sub(path[Math.min(j+1,path.length-1)].p,path[Math.max(0,j-1)].p)),a=unit(cross(Math.abs(up[2])>.9?[1,0,0]:[0,0,1],up)),b=cross(up,a),ring=[];for(let i=0;i<n;i++){let angle=i*TAU/n,nor=add(mul(a,Math.cos(angle)),mul(b,Math.sin(angle)));ring.push({p:add(q.p,mul(nor,q.r)),n:nor})}rings.push(ring)}
 let data=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=rings[j][i],b=rings[j][(i+1)%n],c=rings[j+1][(i+1)%n],d=rings[j+1][i],col=path[j].c;for(let q of [a,b,c,a,c,d])pushVertex(data,q.p,q.n,col)}
 coloredMesh(data,{outline:.012*s});
}
function faceArt(n,f,hy,angry,surprise,blink,search){
 let data=[],normal=[Math.sin(n.yaw),0,Math.cos(n.yaw)];
 function poly(points,c,offset=.023){let col=rgb(c);let center=points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);let q=(p)=>f(p[0],hy+p[1],faceZ(p[0],p[1])+offset);for(let i=0;i<points.length;i++)for(let p of [center,points[i],points[(i+1)%points.length]])pushVertex(data,q(p),normal,col)}
 function oval(x,y,w,h,c,offset=.024,slant=0){let pts=[];for(let i=0;i<18;i++){let a=i*TAU/18;let dx=Math.cos(a)*w/2,dy=Math.sin(a)*h/2;pts.push([x+dx*Math.cos(slant)-dy*Math.sin(slant),y+dx*Math.sin(slant)+dy*Math.cos(slant)])}poly(pts,c,offset)}
 let iris=['#744d79','#4c75ad','#716883','#947046','#4b9887','#9568a1','#7a6b92','#5478a7'][n.id];
 for(let side of [-1,1]){
  let x=side*.223,y=.005,h=blink?.027:surprise?.295:.274;
  oval(x,y,.317,h+.022,'#262439',.022,side*.045);
  if(!blink){oval(x,y-.012,.284,h,'#fffaf0',.031,side*.045);oval(x+side*.004,y-.014,.175,h*.92,iris,.044);oval(x+side*.004,y+.012,.101,h*.61,'#2e2845',.055);oval(x-.036,y+.055,.068,.073,'#fffdf6',.068);oval(x+.046,y-.061,.027,.028,'#fffdf6',.068)}
  // Thin swept upper lash and angled eyebrows stay flush to the face.
  poly([[x-.164,y+h*.31],[x-.09,y+h*.49],[x+.085,y+h*.52],[x+.158,y+h*.30],[x+.097,y+h*.40],[x-.10,y+h*.40]],'#29253b',.064);
  let angle=angry?side*.25:search?-side*.17:side*.04;
  oval(x,y+.205,.22,.034,n.hair,.032,angle);
  oval(side*.355,-.17,.15,.056,'#ea9c9c',.029,side*.05)
 }
 oval(0,-.088,.052,.035,'#cd9586',.027);
 if(n.cutPose==='cheer'){oval(0,-.253,.258,.163,'#873d51',.03);poly([[-.102,-.194],[.103,-.194],[.080,-.230],[-.079,-.230]],'#fff5e2',.046);oval(.012,-.293,.116,.040,'#f3989b',.047)}else if(angry||surprise||search){oval(0,-.268,.195,.134,'#6f364c',.027);poly([[-.074,-.217],[.069,-.217],[.066,-.24],[-.069,-.24]],'#fff4e6',.04)}
 else oval(0,-.252,.121,.043,'#a1586a',.027);
 if(n.id===2||n.id===6){for(let side of [-1,1]){let x=side*.223,y=.005;for(let i=0;i<22;i++){let a=i*TAU/22,b=(i+1)*TAU/22;poly([[x+Math.cos(a)*.18,y+Math.sin(a)*.175],[x+Math.cos(b)*.18,y+Math.sin(b)*.175],[x+Math.cos(b)*.167,y+Math.sin(b)*.162],[x+Math.cos(a)*.167,y+Math.sin(a)*.162]],'#574c60',.087)}}poly([[-.06,.018],[.06,.018],[.06,.034],[-.06,.034]],'#574c60',.084)}
 gl.disable(gl.CULL_FACE);coloredMesh(data,{flat:true});gl.enable(gl.CULL_FACE);
}
function npcDraw(n,time){
 let sitting=seated(n),s=n.scale,yaw=n.yaw,root=n.cutPose==='cheer'?[n.p[0],n.p[1]+Math.max(0,Math.sin(time*8))*.19,n.p[2]]:n.p,hip=sitting?1.0:1.18,sh=sitting?1.82:2.28,hy=headLocal(n),walking=n.walk||n.activity==='play'&&n.mode==='idle',step=walking?Math.sin(n.step*1.25)*.27:0;
 let f=(x,y,z)=>local(root,yaw,x*s,y*s,z*s),shape=(type,x,y,z,sx,sy,sz,c,pitch=0,roll=0)=>draw(type,f(x,y,z),[sx*s,sy*s,sz*s],c,yaw,pitch,roll);
 let wind=n.mode==='wind',strike=n.mode==='strike',chase=n.mode==='chase',flee=n.mode==='flee',search=n.mode==='search';
 shadow(root[0],root[2],1.37*s,1.02*s,venue==='garden'||venue==='playground'?'#82b18a':'#baa991');
 if(n.activity==='sit'&&venue!=='garden'&&venue!=='playground')chair(n.home[0],n.home[2]-.18,0,'#b58f68');
 // Draw continuous bent legs (pants, skin, socks, and shoes are bands on the mesh).
 for(let side of [-1,1]){
  let x=side*.235,z=step*side,upper=n.pants,lower=n.shorts?n.skin:n.pants,shoe='#39374f';
  let points=sitting?[
   [[x,hip+.13,-.02],.137,upper],[[x,hip,.22],.175,upper],[[x,.96,.60],.151,lower],[[x,.59,.70],.133,lower],[[x,.34,.75],.106,n.skin],[[x,.25,.77],.112,'#fff2e9'],[[x,.16,.81],.14,shoe],[[x,.135,1.02],.106,shoe],[[x,.135,1.11],.009,shoe]
  ]:[
   [[x,hip+.14,0],.142,upper],[[x,hip-.08,z*.12],.174,upper],[[x,.70,z*.46],.149,lower],[[x,.48,z*.79],.128,lower],[[x,.33,z],.104,n.skin],[[x,.25,z],.109,'#fff2e9'],[[x,.155,z+.07],.14,shoe],[[x,.13,z+.29],.105,shoe],[[x,.13,z+.38],.009,shoe]];
  sweepLimb(points,f,s);
 }
 // One mesh for each arm, sleeve and rounded hand.
 let hands={};
 for(let side of [-1,1]){
  let start=[side*.42,sh-.13,0],elbow=[side*.66,sh-.50,.055],hand=[side*.63,sh-.86,.16];
  if(sitting){elbow=[side*.65,sh-.54,.13];hand=[side*.34,hip+.23,.70]}
  if(walking&&!sitting){elbow=[side*.60,sh-.48,side*step*.65];hand=[side*.58,sh-.85,side*step*1.40]}
  if(flee){elbow=[side*.77,sh-.07,.08];hand=[side*.84,sh+.53,.22]}
  if(chase&&side===1){elbow=[.65,sh-.14,.38];hand=[.46,sh+.12,.81]}
  if(search&&side===-1){elbow=[-.72,sh+.12,.12];hand=[-.44,hy+.08,.42]}
  if(wind&&side===1){elbow=[.76,sh+.25,-.10];hand=[.55,sh+.87,.13]}
  if(strike&&side===1){let a=n.aim||player.p,d=sub(a,root),ax=(Math.cos(yaw)*d[0]-Math.sin(yaw)*d[2])/s,az=(Math.sin(yaw)*d[0]+Math.cos(yaw)*d[2])/s,ay=clamp(d[1]/s,.30,hy+1);hand=[clamp(ax,-.55,.80),clamp(ay,sh-1.3,sh+.92),clamp(az-(weapon(n)==='hand'?0:.6),.28,weapon(n)==='hand'?1.45:1.04)];elbow=[.50,lerp(sh-.10,hand[1],.46),hand[2]*.46]}
  if(n.cutPose==='cheer'){elbow=[side*.78,sh+.14,.12];hand=[side*.68,sh+.72+.14*Math.sin(time*8+side),.23]}
  if(n.ear&&side===-1&&!wind&&!strike&&n.cutPose!=='cheer'){elbow=[-.74,sh+.16,.05];hand=[-.53,hy-.08,.15]}
  let shoulderInner=[side*.25,sh-.12,0],sleeve=start.map((v,i)=>lerp(v,elbow[i],.52)),beforeHand=elbow.map((v,i)=>lerp(v,hand[i],.82)),tip=add(hand,mul(unit(sub(hand,elbow)),.13));
  sweepLimb([[shoulderInner,.075,n.shirt],[start,.171,n.shirt],[sleeve,.151,n.skin],[elbow,.121,n.skin],[beforeHand,.10,n.skin],[hand,.145,n.skin],[tip,.009,n.skin]],f,s);
  hands[side]=hand;
 }
 // Smooth single garment hides limb joins. No individual torso or shoulder pellets.
 outlinePass=true;
 shape('chibiTorso',0,(hip+sh)/2-.03,0,1.0,sh-hip+.28,1.0,n.shirt);
 outlinePass=false;
 // Minimal apparel flat front trim. Sailor collar and neck ribbon for school / casual characters.
 if([1,5,7].includes(n.id)){
   shape('box',0,sh-.14,-.31,.72,.25,.032,n.pants);
   for(let side of [-1,1]){shape('box',side*.205,sh-.28,.326,.19,.37,.031,n.pants,0,side*.56);shape('box',side*.205,sh-.28,.351,.039,.32,.014,'#fef7ed',0,side*.56)}
   shape('box',0,sh-.45,.352,.11,.295,.028,'#c96179',0,.12);
 }else if(n.id===0||n.id===6){shape('box',0,sh-.40,.327,.043,.64,.022,'#fff0e8');for(let i=0;i<2;i++)shape('box',0,sh-.32-i*.24,.348,.065,.06,.022,'#c27286')}
 else{shape('box',0,sh-.22,.315,.27,.037,.022,'#f5ead7')}
 // Neck is mostly enclosed; head is a custom continuous rounded anime shape.
 shape('cyl',0,sh+.12,0,.27,.34,.29,n.skin);
 outlinePass=true;shape('chibiHead',0,hy,0,1,1,1,n.skin);outlinePass=false;
 for(let side of [-1,1]){shape('ball',side*.51,hy-.055,.01,.227,.255,.205,n.skin)}
 let style=n.id===2||n.id===6?'old':n.id===0?'long':n.id===5?'bob':n.id===3||n.id===7?'spike':'short';
 outlinePass=true;shape('hair-'+style,0,hy,0,1,1,1,n.hair);outlinePass=false;
 let angry=wind||chase||strike||n.cutPose==='taunted',surprise=n.cutPose!=='cheer'&&n.alert>.4,blink=Math.sin(time*.91+n.id*1.25)>.997&&!angry;
 faceArt(n,f,hy,angry,surprise,blink,search);
 // Comic tools visibly follow the animated hand and aim at the locked target.
 let hand=hands[1],q=f(...hand);
 if(n.kind==='racket'){
   let dir=wind?unit(sub(f(.48,sh+1.6,.14),q)):strike?unit(sub(n.aim||f(.08,sh+.22,2.2),q)):unit(sub(f(.77,sh+.42,.34),q)),end=add(q,mul(dir,.73*s));
   link(q,end,.135*s,'#37465a');let c=add(end,mul(dir,.38*s)),front=[Math.sin(yaw),0,Math.cos(yaw)],x=unit(cross(dir,front));if(len(x)<.1)x=[1,0,0];let z=unit(cross(x,dir));
   draw('ring',c,[.96*s,.105*s,1.02*s],wind?'#ff9b39':'#ed8456',0,0,0,[x,z,dir]);
   for(let i=-2;i<=2;i++){let r=i*.13*s,span=Math.sqrt(Math.max(0,.42*.42*s*s-r*r));link(add(add(c,mul(x,r)),mul(dir,-span)),add(add(c,mul(x,r)),mul(dir,span)),.021*s,'#a5b9b8');link(add(add(c,mul(dir,r)),mul(x,-span)),add(add(c,mul(dir,r)),mul(x,span)),.021*s,'#a5b9b8')}
 }else if(n.kind==='book'){shape('box',hand[0],hand[1]+.27,hand[2]+.21,.64,.73,.16,'#5376b2',wind?.3:strike?1.05:0,.12);shape('box',hand[0],hand[1]+.27,hand[2]+.30,.52,.64,.055,'#f3e8cd',wind?.3:strike?1.05:0,.12)}else if(n.kind==='paper'){
   let dir=wind?unit(sub(f(.55,sh+1.8,.15),q)):strike?unit(sub(n.aim||f(0,sh+.1,2.3),q)):unit(sub(f(.65,sh+.15,.8),q)),end=add(q,mul(dir,.92*s));
   link(q,end,.255*s,'#eae4d5');link(add(q,mul(dir,.17*s)),add(q,mul(dir,.24*s)),.26*s,'#475773');link(add(q,mul(dir,.69*s)),add(q,mul(dir,.74*s)),.26*s,'#a4acac')
 }else if(n.kind==='spray'||n.kind==='water'){shape('cyl',hand[0],hand[1]+.22,hand[2],.27,.53,.27,n.kind==='water'?'#70bde6':'#81c3b2');shape('cyl',hand[0],hand[1]+.26,hand[2],.28,.17,.28,'#f3d98c');shape('cyl',hand[0],hand[1]+.53,hand[2],.16,.12,.16,'#f9efde');shape('box',hand[0],hand[1]+.53,hand[2]+.10,.091,.07,.11,'#566c74')}
 if(n.boss){shape('box',0,hy+.26,.43,.84,.12,.12,'#ffce53');shape('box',0,hy+.26,.51,.21,.14,.04,'#ef6558');ring([n.p[0],.131,n.p[2]],[2.09,.15,2.09],'#e3a238');}
 if(n.ear&&!wind){let e=earPos(n,dot(sub(player.p,n.p),[Math.cos(yaw),0,-Math.sin(yaw)])>0?1:-1);for(let i=0;i<2;i++){let wave=.17+((time*1.8+i*.5)%1)*.5;ring(e,[wave,.11,wave],'#f4c968',yaw,Math.PI/2)}}
 if(wind||strike)ring([n.p[0],.126,n.p[2]],[reachOf(n)*2,.43,reachOf(n)*2],'#ef6656');
}

function bugDraw(time,entity=player){
  let ai=entity!==player,biting=ai?entity.mode==='bite':!!activeBite,tool=ai?entity.killedBy:transition?.tool,p=entity.p,y=entity.yaw,dead=ai?entity.dead:transition&&transition.type==='death'&&['dying','lost'].includes(state),age=dead?clamp(clock-(ai?entity.deadAt:transition.start),0,3):0,flap=dead?Math.sin(time*(age<.55?28:0))*.25:Math.sin(time*84),hover=dead?0:Math.sin(time*13)*.018;let o=[p[0],p[1]+hover,p[2]],s=ai?entity.k.size:state==='menu'?.92:.54,flatten=dead&&age>1.02?(tool==='spray'?.68:.22):1;
  if(biting&&!ai)s=.56+blood*.03;
  if(dead&&tool==='racket'&&age<.65){s*=1+.16*Math.sin(age*61);y+=Math.sin(age*47)*.25}
  const pos=(x,y2,z)=>local(o,y,x*s,y2*s*flatten,z*s),shape=(type,x,y2,z,sx,sy,sz,c,pitch=0,roll=0)=>draw(type,pos(x,y2,z),[sx*s,sy*s*flatten,sz*s],dead&&tool==='racket'&&age>.65&&type==='ball'?'#332f37':c,y,pitch,roll);
  shadow(p[0],p[2],.46,.39,venue==='garden'||venue==='playground'?'#79ab83':'#b5a793');
  if(!ai&&!dead&&gameMode==='mosquito'&&player.guard>0&&['play','paused'].includes(state)){
   let life=player.guard/1.20;for(let i=1;i<=3;i++){let trail=add(o,mul(player.dashDir||[Math.sin(y),0,Math.cos(y)],-i*.36*life));draw('ring',trail,[.37+i*.08,.04,.37+i*.08],'#a687e4',y,Math.PI/2)}
   for(let i=0;i<5;i++){let a=time*8+i*TAU/5;ball(add(o,[Math.cos(a)*.38,Math.sin(a*1.5)*.18,Math.sin(a)*.38]),[.075,.075,.075],i%2?'#d8baff':'#fff1a2')}
  }
  if(ai&&!dead){
   if(entity.mode==='perfect'){for(let i=1;i<=3;i++){let d=i*.26,trail=local(o,y,0,0,-d);draw('ring',trail,[.34+i*.06,.045,.34+i*.06],'#bc8afa',0,Math.PI/2)}}
   if(entity.boost>0)ring([p[0],.11,p[2]],[1.04,.18,1.04],entity.rage?'#ff5754':'#b16adf');
   if(entity.k.armor&&entity.guardOff<=clock&&entity.stun<=0){shape('ball',0,.15,-.22,.42,.22,.64,'#b9ab84')}
   if(entity.rage){shape('ball',0,.22,-.19,.24,.16,.35,'#f45b61');ring([p[0],.13,p[2]],[1.45,.15,1.45],'#fa7769')}
 }
 if(ai&&entity.boss&&!dead){ring([p[0],.102,p[2]],[1.22,.16,1.22],'#e8a849');shape('ball',0,.34,.23,.23,.20,.25,'#ffc953');for(let j=-1;j<=1;j++)shape('cone',j*.115,.48,.23,.16,.26,.16,'#ffd96e');}if(!dead)ring([p[0],.076,p[2]],[.72,.18,.72],biting?'#fa6660':ai&&entity.stun>0?'#73cdf4':'#fff0a2');
  shape('ball',0,0,-.17,.34,.35,.72,biting?'#c94f50':ai?entity.k.color:'#343441',.18);
  for(let i=0;i<3;i++)shape('ball',0,.01,-.03-i*.17,.36-i*.022,.34-i*.02,.10,i===1?'#f2c65f':'#6a6670');
  shape('ball',0,.04,.22,.40,.43,.45,'#343441');
  for(let side of [-1,1]){
    shape('ball',side*.158,.09,.37,.23,.25,.15,'#ef6460');shape('ball',side*.17,.11,.434,.11,.12,.055,'#3c2930');shape('ball',side*.14,.16,.464,.045,.05,.025,'#fff4d9');
    link(pos(side*.10,.19,.32),pos(side*.30,.45,.54),.035*s,'#3b3c43');
    shape('ball',side*.31,.45,.55,.075,.075,.075,'#393a42');
    shape('ball',side*.45,.04+flap*.12,-.13,.79,.06,.37,'#d6f4ed',.18,side*(flap*.6));
    shape('ball',side*.55,.04+flap*.12,-.16,.68,.022,.08,'#9ccfcd',.18,side*(flap*.6));
    for(let j=0;j<3;j++){let a=pos(side*.15,-.11,.12-j*.17),b=pos(side*.34,-.29,.23-j*.20),c=pos(side*.47,-.50,.36-j*.26);link(a,b,.035*s,'#44404a');link(b,c,.028*s,'#44404a')}
  }
  link(pos(0,-.025,.38),pos(0,-.075,.92),.045*s,'#343441','cone');
  if(dead&&age>.7){for(let side of [-1,1]){shape('box',side*.17,.11,.47,.19,.046,.022,'#fff3d8',0,.64);shape('box',side*.17,.11,.48,.19,.046,.022,'#fff3d8',0,-.64)}}
  if((ai&&entity.stun>0)||(!ai&&player.wet>0)){for(let i=0;i<3;i++){let a=time*5+i*2.1;shape('ball',Math.cos(a)*.42,-.24+Math.sin(a)*.15,Math.sin(a)*.35,.12,.18,.12,'#78d4f8')}}
  if(biting){for(let i=0;i<3;i++){let a=time*6+i*2;shape('ball',Math.sin(a)*.20,.05+i*.095,.58,.10,.12,.1,'#ff6c60')}}
}
const touchGesture={id:null,x:0,y:0,time:0,max:0,fired:false,attempted:false,lastTap:null};
const dpadGestures=new Map();let lastDpadTap=null;
const mobileJoystick={id:null,x:0,y:0,cx:0,cy:0,radius:32};
const savedMobile=(key,values,fallback)=>{try{let v=localStorage.getItem('buzz-mobile-'+key);return values.includes(v)?v:fallback}catch{return fallback}};
const mobileSettings={layout:savedMobile('layout',['joystick','classic','easy'],'joystick'),zoom:savedMobile('zoom',['wide','normal','close'],'normal'),opacity:savedMobile('opacity',['light','balanced','solid'],'balanced'),hud:savedMobile('hud',['compact','full'],'compact')};
const keys=new Set(), pointer={down:false,x:0,y:0,target:null,zone:null,id:null}, altitude={value:2.10}, isTouch=()=>matchMedia('(pointer:coarse)').matches||innerWidth<760;
function applyMobileSettings(){
 game.dataset.mobileLayout=mobileSettings.layout;game.dataset.mobileOpacity=mobileSettings.opacity;game.dataset.mobileHud=mobileSettings.hud;
 const open=mobileSettings.hud==='full';$('hudToggle').textContent=open?'−':'+';$('hudToggle').title=t(open?'hudCollapse':'hudExpand');$('hudToggle').setAttribute?.('aria-expanded',String(open));$('hudToggle').setAttribute?.('aria-label',t(open?'hudCollapse':'hudExpand'));
 $('mobileJoystick').setAttribute?.('aria-label',t('moveJoystick'));
 for(let key of ['layout','zoom','opacity'])for(let b of document.querySelectorAll('[data-mobile-'+key+']')){let active=b.getAttribute('data-mobile-'+key)===mobileSettings[key];b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}
}
function chooseMobileSetting(key,value){
 const allowed={layout:['joystick','classic','easy'],zoom:['wide','normal','close'],opacity:['light','balanced','solid'],hud:['compact','full']};
 if(!allowed[key]?.includes(value))return;
 if(key==='layout'){resetTouchGestures();keys.clear();pointer.down=false;pointer.target=null;humanPoint.down=false;humanPoint.target=null}
 mobileSettings[key]=value;try{localStorage.setItem('buzz-mobile-'+key,value)}catch{}applyMobileSettings()
}
function showMobileSettings(){if(state==='menu'||state==='paused')$('mobileSettings').classList.remove('hidden')}
function hideMobileSettings(){$('mobileSettings').classList.add('hidden')}
$('mobileSettingsMenu').onclick=showMobileSettings;$('mobileSettingsPause').onclick=showMobileSettings;$('closeMobileSettings').onclick=hideMobileSettings;$('doneMobileSettings').onclick=hideMobileSettings;
$('hudToggle').onclick=()=>chooseMobileSetting('hud',mobileSettings.hud==='compact'?'full':'compact');
for(let key of ['layout','zoom','opacity'])for(let b of document.querySelectorAll('[data-mobile-'+key+']'))b.onclick=()=>chooseMobileSetting(key,b.getAttribute('data-mobile-'+key));
let audio=null,buzz=null,buzzGain=null,buzz2=null,noiseData=null,musicStep=0,musicNext=0,musicMode='',oldBite=false,nearNPC=null,nearZone=null,earNPC=null;
function soundInit(){try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();
 buzz=audio.createOscillator();buzz.type='sawtooth';buzz.frequency.value=195;
 buzz2=audio.createOscillator();buzz2.type='triangle';buzz2.frequency.value=384;
 let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=780;
 buzzGain=audio.createGain();buzzGain.gain.value=0;
 let g2=audio.createGain();g2.gain.value=.28;buzz.connect(filter);buzz2.connect(g2).connect(filter);filter.connect(buzzGain).connect(audio.destination);buzz.start();buzz2.start();
 noiseData=audio.createBuffer(1,audio.sampleRate*.65|0,audio.sampleRate);let a=noiseData.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 }if(audio.state==='suspended')audio.resume();
 }catch(e){}
}
function tone(freq,to,dur,type='triangle',gain=.05,delay=0){if(muted||!audio||audio.state!=='running')return;let o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(Math.max(32,freq),at);o.frequency.exponentialRampToValueAtTime(Math.max(32,to),at+dur);g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(gain,at+.014);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+dur+.02)}
function beep(freq=340,dur=.12,type='triangle',gain=.045){tone(freq,Math.max(45,freq*.6),dur,type,gain)}
function noise(dur=.15,cut=1100,gain=.09,delay=0,high=false){if(muted||!audio||!noiseData||audio.state!=='running')return;let n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),at=audio.currentTime+delay;n.buffer=noiseData;f.type=high?'highpass':'lowpass';f.frequency.setValueAtTime(cut,at);g.gain.setValueAtTime(gain,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);n.connect(f).connect(g).connect(audio.destination);n.start(at);n.stop(at+dur)}
let stingAt=-10;
function discoverySting(full=false){
 if(!audio||muted||audio.state!=='running')return;
 let now=audio.currentTime;if(!full&&now-stingAt<.30)return;stingAt=now;
 // An original clipped attack: low drum, bright FM-like brass hit and a falling comic tail.
 noise(.075,2300,full?.16:.10,0,true);tone(149,58,.17,'triangle',full?.13:.08);
 tone(739,659,.16,'sawtooth',full?.069:.045,.018);tone(1109,1047,.15,'square',full?.045:.029,.018);
 tone(554,554,.12,'triangle',full?.082:.052,.15);tone(830,622,.27,'triangle',full?.070:.045,.256);
}
function sfx(k){
 if(k==='perfectDodge'){tone(420,1760,.14,'triangle',.08);noise(.14,2200,.07,0,true);tone(1220,750,.15,'sine',.05,.14)}
 if(k==='bugRecover'){tone(420,630,.15,'sine',.07);tone(630,970,.19,'triangle',.06,.15)}
 if(k==='bossIntro'){[196,196,233,294,392].forEach((v,i)=>{tone(v,v*.92,.21,'sawtooth',.056,i*.17);tone(v*2,v*1.8,.16,'triangle',.046,i*.17)});noise(.26,700,.07,.68)}
 if(k==='bossHit'){noise(.14,1900,.11);tone(250,105,.22,'triangle',.12);tone(710,470,.14,'square',.035,.11)}
 if(k==='glance'){tone(800,1090,.16,'sine',.047);tone(1190,900,.15,'triangle',.033,.09)}
 if(k==='spotted'){discoverySting(true)}
 if(k==='search'){tone(420,315,.22,'triangle',.052);tone(315,510,.22,'sine',.049,.19);tone(510,430,.18,'triangle',.036,.38)}
 if(k==='giveup'){tone(520,430,.21,'sine',.05);tone(420,350,.20,'triangle',.04,.18);tone(330,260,.25,'triangle',.055,.34)}
 if(k==='sneak'){tone(880,660,.07,'sine',.07);tone(1174,920,.11,'triangle',.045,.10);tone(460,180,.20,'sine',.065,.21);noise(.09,950,.04,.26)}

 if(k==='alert'){discoverySting(false)}
 if(k==='ear'){tone(240,330,.24,'sawtooth',.038);tone(750,1250,.13,'triangle',.043,.12)}
 if(k==='bite'){tone(520,210,.18,'sine',.07);tone(290,470,.11,'triangle',.045,.12);noise(.08,850,.035)}
 if(k==='sip'){tone(640,225,.13,'sine',.075);tone(390,190,.18,'triangle',.050,.045);tone(200,450,.11,'sine',.044,.13);noise(.12,720,.044,.02)}
 if(k==='dash'){noise(.24,1500,.075,0,true);tone(240,620,.21,'triangle',.05)}
 if(k==='wind'){noise(.2,1800,.085,0,true);tone(170,330,.3,'triangle',.06);tone(330,580,.22,'square',.040,.17);tone(330,840,.22,'sawtooth',.035,.28)}
 if(k==='miss'){noise(.18,1600,.07,0,true);tone(480,230,.21,'triangle',.055)}
 if(k==='hand'||k==='paper'){noise(.13,k==='paper'?2900:750,.23,0,k==='paper');tone(k==='paper'?190:120,45,.28,'triangle',.15);tone(740,190,.25,'sine',.045,.13)}
 if(k==='racket'){noise(.4,2600,.19,0,true);for(let i=0;i<5;i++)tone(200+i*240,80+i*30,.11,'sawtooth',.075,i*.073);tone(1060,85,.65,'square',.037,.25)}
 if(k==='spray'){noise(.59,3100,.16,0,true);tone(340,85,.7,'triangle',.055,.15)}
 if(k==='loss'){[440,392,330,196].forEach((v,i)=>tone(v,v*.82,.28,'triangle',.055,i*.19))}
 if(k==='clear'){[523,659,784,1047,784,1047].forEach((v,i)=>tone(v,v*.96,.24,'triangle',.078,i*.12))}
}
function musicClear(){sfx('clear')}
const hz=n=>440*Math.pow(2,(n-69)/12);
// An original bouncy pizzicato-style score: cheeky stealth, quicker during pursuit.
const stealthTune=[64,67,71,67,62,65,69,65,60,64,67,72,71,67,65,62];
const chaseTune=[60,60,63,67,65,63,62,62,60,60,67,63,65,66,67,70];
function musicTick(){
 if(!audio||audio.state!=='running'||muted||state!=='play'){musicNext=0;return}
 let mode=phase==='boss'?'chase':(gameMode==='human'&&enemyBugs.some(b=>!b.dead&&b.mode==='bite')||npcs.some(n=>n.mode==='chase'||n.mode==='wind'||n.mode==='strike'))?'chase':npcs.some(n=>n.mode==='search')?'search':'stealth',now=audio.currentTime;
 if(!musicNext){musicNext=now;musicStep=0;musicMode=mode}
 if(musicMode!==mode){musicStep=0;musicMode=mode;musicNext=now}
 if(now+0.02<musicNext)return;
 let i=musicStep++%16,fast=mode==='chase',m=fast?chaseTune:stealthTune,beat=fast?.169:mode==='search'?.31:.255,delay=Math.max(0,musicNext-now);
 if(i%4===0){let bass=fast?[36,39,41,43][Math.floor(i/4)]:[40,38,36,43][Math.floor(i/4)];tone(hz(bass),hz(bass),beat*.84,'triangle',fast?.037:.021,delay);tone(hz(bass+12),hz(bass+12)*.98,beat*.55,'sine',.012,delay)}
 if(mode!=='search'||i%2===0){let note=m[i];tone(hz(note),hz(note)*.995,beat*.64,'triangle',fast?.024:.018,delay);tone(hz(note+12),hz(note+12)*.98,beat*.25,'sine',.006,delay)}
 if(i%2===0){tone(fast?110:95,45,.07,'sine',fast?.029:.017,delay)}
 if(i%4===2)noise(.06,2100,fast?.020:.012,delay,true);
 if(i%2===1)noise(.041,4100,fast?.013:.009,delay,true);
 musicNext=Math.max(now,musicNext)+beat;
}

$('sound').onclick=()=>{muted=!muted;localStorage.setItem('buzz-muted',muted?'1':'0');$('sound').textContent=muted?'♩':'♫';$('sound').title=t(muted?'soundOff':'soundOn');if(!muted){soundInit();beep(560,.13)}};
$('sound').textContent=muted?'♩':'♫';
function buzzAudio(){if(!audio||!buzzGain)return;let g=!muted?(state==='play'?(gameMode==='human'?(human&&enemyBugs.some(b=>!b.dead&&len(sub(b.p,player.p))<3)?.022:.006):earNPC?.063:activeBite?.003:.023):state==='clearing'&&gameMode==='mosquito'?.026:0):0;let f=earNPC?255:player.dash>0?305:193+Math.sin(clock*16)*11;buzzGain.gain.setTargetAtTime(g,audio.currentTime,.065);buzz.frequency.setTargetAtTime(f,audio.currentTime,.065);if(buzz2)buzz2.frequency.setTargetAtTime(f*1.96,audio.currentTime,.065)}

function speak(n,key,duration=1.45){n.bubble=key;n.bubbleTill=clock+duration}
function comic(key,dur=1){calloutKey=key;calloutUntil=clock+dur;$('callout').textContent=t(key);$('callout').classList.remove('hidden');$('callout').style.animation='none';void $('callout').offsetWidth;$('callout').style.animation=''}
function setState(s){if(s==='play'&&state==='paused')last=performance.now();state=s;game.classList.toggle('menu',s==='menu');$('menu').classList.toggle('hidden',s!=='menu');$('venuePreview').classList.toggle('hidden',s!=='menu');let playing=s==='play'||s==='paused';for(let id of ['hud','controls','touch','pause','playerTag'])$(id).classList.toggle('hidden',!playing);$('hint').classList.add('hidden');$('pauseModal').classList.toggle('hidden',s!=='paused');$('result').classList.toggle('hidden',!['lost','clear','won'].includes(s));$('helpModal').classList.add('hidden');hideMobileSettings();if(s!=='play'){resetTouchGestures();keys.clear();pointer.down=false;pointer.target=null;pointer.zone=null;activeBite=null;activeZone=null;game.classList.remove('speed');$('biteFocus').classList.add('hidden');$('biteSpot').classList.add('hidden');}game.classList.toggle('cinematic',s==='dying'||s==='clearing');if(s!=='play'){humanPoint.down=false;humanPoint.target=null}modeUI();if(s!=='dying'&&s!=='clearing'){$('impact').classList.add('hidden');$('cutDialogue').classList.add('hidden');$('skipCut').classList.add('hidden');}else{$('cutDialogue').classList.remove('hidden');$('mosqSpeech').classList.add('hidden');$('npcSpeech').classList.add('hidden');$('skipCut').classList.add('hidden');}
}
function changeVenue(v){resetTouchGestures();player.dashDir=null;player.dodgesLeft=2;player.guard=0;player.dodgeSpeech=0;player.dodgeLine=-1;$('dodgeBubble').classList.add('hidden');phase='regular';victimBoss=null;swarmBoss=null;bossBlood=0;bossGoal=0;bossIntroUntil=0;$('bossBanner').classList.add('hidden');human=null;enemyBugs=[];venue=v;setupEnvironment(v);populate(v);$('previewName').textContent=t(v);player.p=[[3.5,2.1,6.4],[9.25,2.1,7.8],[-4.5,2.1,7.6],[9.2,2.1,-.2]].find(p=>!npcs.some(n=>seesPlayer(n,p)))||[9.25,2.1,7.8];player.yaw=-2.1;player.vel=[0,0,0];player.dash=0;player.dashCool=0;player.wet=0;altitude.value=2.1;nearNPC=null;nearZone=null;earNPC=null;activeBite=null;activeZone=null;transition=null;fx=[];biteZoom=0;oldBite=false;camTarget=[0,1.0,0];camEye=[10,10,14];}
function mainMenu(){setState('menu');changeVenue(venues[Math.floor(Math.random()*venues.length)]);$('callout').classList.add('hidden');calloutUntil=0;}
function startRun(){soundInit();beep(660,.15);runVenues=personalityShuffle(venues).slice(0,LEVEL_COUNT);stageIndex=0;totalBlood=0;totalKills=0;freshRunRecord();stageStart();}
function bossSpawnPoint(){
 let ref=gameMode==='human'&&human?human.p:player.p,best=null,bestScore=-Infinity;
 for(let x=-10;x<=10;x+=1.25)for(let z=-7.5;z<=7.5;z+=1.25){let p=[x,0,z],d=Math.hypot(x-ref[0],z-ref[2]);if(d<4.5||d>12||roomCollision(null,p)||obstacles.some(o=>Math.abs(x-o[0])<o[2]+.7&&Math.abs(z-o[1])<o[3]+.7)||npcs.some(n=>len(sub(n.p,p))<2.2))continue;let score=9-Math.abs(d-7)+Math.random()*2;if(score>bestScore){best=p;bestScore=score}}
 return best||[-9.5,0,6.5];
}
function beginBoss(){
 if(phase!=='regular'||state!=='play')return;
 phase='boss';bossBlood=0;bossGoal=(gameMode==='human'?[.40,.45,.58,.52,.73]:[.18,.24,.28,.31,.38])[stageIndex];
 bossIntroUntil=clock+3.8;activeBite=null;activeZone=null;oldBite=false;pointer.target=null;pointer.zone=null;pointer.down=false;
 let pos=bossSpawnPoint();
 // Regular NPCs stay active; those who were standing or seated begin patrolling.
 for(let n of npcs){if(n.activity==='stand'||n.activity==='sit'){n.home=n.p.slice();n.activity='walk'}}
 if(gameMode==='human'){
  let k=SWARM_BOSSES[stageIndex],b=makeEnemy(k,[pos[0],2.4,pos[2]],enemyBugs.length,true);
  enemyBugs.push(b);swarmBoss=b;chooseBugTarget(b);humanAmmo[3]++;humanAmmo[4]++;updateToolUI();
 }else{
  let k=VICTIM_BOSSES[stageIndex],n=makeNPC(k.id,pos[0],pos[2],'walk',k.kind,rand(-Math.PI,Math.PI));Object.assign(n,{boss:true,spec:k,scale:k.scale,shirt:k.color,pants:'#303249',dodgeCool:2.5,dodgeTime:0});n.marker.classList.add('boss-marker');npcs.push(n);victimBoss=n;speak(n,'bossTaunt',2.8);
 }
 $('callout').classList.add('hidden');calloutUntil=0;sfx('bossIntro');updateHUD();
}
function livesHUD(){
 const show=gameMode==='mosquito'&&['play','paused'].includes(state),lives=player.dodgesLeft+1;
 $('mosquitoLives').classList.toggle('hidden',!show);
 $('lifeHearts').textContent='♥ '.repeat(lives)+'♡ '.repeat(3-lives);$('lifeCount').textContent=lives+' / 3';
 $('mosquitoLives').classList.toggle('last-life',lives===1);$('mosquitoLives').classList.toggle('dodged',player.guard>0);
}
function bossHUD(){
 livesHUD();
 const h=gameMode==='human',b=phase==='boss',spec=h?swarmBoss?.k:victimBoss?.spec;
 $('phaseLabel').textContent=t(b?'bossPhase':'normalPhase');$('phaseLabel').dataset.compact=t(b?'phaseBossShort':'phaseRegularShort');$('phaseLabel').classList.toggle('boss-phase',b);
 $('bossPanel').classList.toggle('hidden',!b);game.classList.toggle('boss-active',b&&(state==='play'||state==='paused'));
 $('bloodLabel').textContent=t(b?(h?'bossEnemyBlood':'bossBlood'):(h?'enemyBlood':'blood'));$('bloodLabel').dataset.compact=t(b?'bossBloodShort':h?'enemyBloodShort':'bloodShort');
 let value=b?bossBlood:blood,limit=b?bossGoal:goal;$('blood').textContent=value.toFixed(2);$('goal').textContent=limit.toFixed(2);$('fill').style.width=(clamp(value/limit,0,1)*100)+'%';
 if(b&&spec){$('bossName').textContent=t(spec.name);$('bossTrait').textContent=t(spec.trait);$('bossHPRow').classList.toggle('hidden',!h);if(h){$('bossHPText').textContent=swarmBoss.hp+' / '+swarmBoss.maxHp;$('bossHPFill').style.width=(swarmBoss.hp/swarmBoss.maxHp*100)+'%'}$('bossBannerTitle').textContent=t('bossIncoming');$('bossBannerName').textContent=t(spec.name);$('bossBannerTrait').textContent=t(spec.trait)+(h?' · '+t('bossStock'):'');}
 $('bossBanner').classList.toggle('hidden',!(b&&state==='play'&&clock<bossIntroUntil));
}
function stageStart(){blood=0;elapsed=0;goal=(gameMode==='human'?[1.22,1.38,1.48,1.57,1.75]:[.46,.57,.65,.73,.82])[stageIndex];changeVenue(runVenues[stageIndex]);if(gameMode==='human')setupHuman();beginAttempt();setState('play');comic(attemptRecord?.number>1?'newStage':stageIndex===0?(gameMode==='human'?'hunt':'startComic'):'newStage',1.35);updateHUD();}
function particleBurst(type,p,count=18){
 for(let i=0;i<count;i++){let a=rand(0,TAU),speed=rand(.55,2.35),u=type==='spray'?rand(.15,.65):rand(.4,2.4);fx.push({type,p:p.slice(),v:[Math.cos(a)*speed,u,Math.sin(a)*speed],start:clock,life:(type==='spray'||type==='water')?1.1:type==='confetti'?2.25:rand(.46,1.1),c:type==='confetti'?['#ff766d','#ffda71','#8ad7bf','#a4b4ef'][i%4]:type==='racket'?'#fff294':type==='spray'?'#a8d5af':type==='water'?'#81d2f7':type==='perfect'?['#d8baff','#fff1a2','#a4f0df'][i%3]:'#fff1bb',s:rand(.07,.17),a})}
 if(fx.length>80)fx.splice(0,fx.length-80)
}
function effectDraw(){fx=fx.filter(f=>clock-f.start<f.life);for(let f of fx){let age=clock-f.start,fade=1-age/f.life,q=add(f.p,mul(f.v,age));q[1]-=(f.type==='confetti'?.6:f.type==='spray'?.08:1.55)*age*age;if(q[1]<.07)q[1]=.07;
 if(f.type==='racket'){let d=[Math.cos(f.a+age*12),.6,Math.sin(f.a+age*12)];link(q,add(q,mul(d,.18+fade*.25)),.038,'#fff1a2');link(add(q,mul(d,.18)),add(q,[.23,.28,-.14]),.025,'#8dcaff')}
 else if(f.type==='spray'||f.type==='water'){let r=f.s+age*.28;ball(q,[r,r*.8,r],f.c)}
 else if(f.type==='confetti'){draw('box',q,[f.s*.70,.035,f.s*1.5],f.c,age*7+f.a,age*5,age*5)}
 else {draw('cone',q,[f.s*fade,.24*fade,f.s*fade],f.c,f.a,Math.PI*.55,age*8);ball(q,[.07,.07,.07],f.c)}
 }}
function cinematic(key,sub,style){
 $('impact').classList.remove('hidden','win','zap','spray','paper','hand');$('impact').classList.add(style);$('impactWord').textContent=t(key);$('impactSub').textContent=t(sub);$('impact').style.animation='none';void $('impact').offsetWidth;$('impact').style.animation='';
}
function cutLine(type,tr=transition){
 if(!tr)return '';
 let list=type==='taunt'?I[lang].tauntLines:type==='retort'?I[lang].retortLines:(I[lang].cheerLines[tr.tool]||I[lang].cheerLines.hand);
 return list[(type==='taunt'?tr.tauntIndex:type==='retort'?tr.retortIndex:tr.cheerIndex)%list.length]||list[0];
}
function reactionSfx(kind){
 // Original nonverbal reactions: playful squeaks, celebratory claps, and comic surprise.
 if(kind==='taunt'){tone(1000,1500,.10,'triangle',.065);tone(1420,1050,.11,'sine',.058,.13);tone(1140,1640,.13,'triangle',.052,.27)}
 else if(kind==='cheer'){for(let i=0;i<3;i++){noise(.085,1600,.075,i*.11);tone(480+i*105,650+i*120,.15,'sine',.045,i*.12)}tone(960,1280,.22,'triangle',.042,.35)}
 else {tone(630,320,.23,'sine',.068);tone(355,260,.14,'triangle',.052,.16);noise(.06,900,.045)}
}
function cutTalk(id,text,name){
 const el=$(id);el.querySelector('.cut-speaker').textContent=name;el.querySelector('.cut-text').textContent=text;el.classList.remove('hidden');reactionSfx(id==='mosqSpeech'?'taunt':transition?.type==='death'||transition?.type==='humanClear'?'cheer':'surprise')
}
function hideCutTalk(){for(let id of ['mosqSpeech','npcSpeech'])$(id).classList.add('hidden')}
function closeCut(){
 if(!transition)return;
 if(state==='dying'){setState('lost');showResult('lost',transition.tool)}
 else if(state==='clearing'){setState(stageIndex===LEVEL_COUNT-1?'won':'clear');showResult(state)}
}
$('skipCut').onclick=closeCut;$('shareResults').onclick=shareRunResult;$('copyResults').onclick=copyRunResult;
function victoryEar(tr){
 const n=tr.actor;if(!n)return tr.pos;
 return local(n.p,n.yaw,tr.side*.83*n.scale,(headLocal(n)+.08)*n.scale,.055*n.scale)
}
function aimYaw(a,b){return Math.atan2(b[0]-a[0],b[2]-a[2])}
function finishStage(){
 if(state!=='play')return;saveAttempt(true);totalBlood+=blood+bossBlood;
 let actor=victimBoss||activeBite||closest().n||npcs[0],side=actor&&dot(sub(player.p,actor.p),[Math.cos(actor.yaw),0,-Math.sin(actor.yaw)])<0?-1:1;
 transition={type:'clear',start:clock,pos:player.p.slice(),yaw:player.yaw,actor,side,actorYaw:actor?actor.yaw:0,tauntIndex:Math.floor(rand(0,4)),retortIndex:Math.floor(rand(0,4)),phase:0};
 if(actor){actor.mode='idle';actor.walk=false;actor.alert=0;actor.ear=false;actor.cutPose=null}
 setState('clearing');$('callout').classList.add('hidden');sfx('dash');
}
function perfectEscapeDirection(n){
 // Choose a usable path away from the attacker, including at venue edges.
 let p=player.p,away=n?unit([p[0]-n.p[0],0,p[2]-n.p[2]]):unit([-p[0],0,-p[2]]);if(len(away)<.01)away=[1,0,0];
 let best=away,bestScore=-Infinity,angle=Math.atan2(away[0],away[2]);
 for(let i=0;i<12;i++){let a=angle+i*TAU/12,d=[Math.sin(a),0,Math.cos(a)],next=[clamp(p[0]+d[0]*4.4,-PLAYER_X,PLAYER_X),p[1],clamp(p[2]+d[2]*4.4,-PLAYER_Z,PLAYER_Z)],travel=Math.hypot(next[0]-p[0],next[2]-p[2]),dist=n?Math.hypot(next[0]-n.p[0],next[2]-n.p[2]):travel;
  let crowd=npcs.reduce((v,q)=>Math.min(v,Math.hypot(next[0]-q.p[0],next[2]-q.p[2])),5),score=travel*1.2+dist*.7+crowd*.32+dot(d,away)*.35;
  if(score>bestScore){bestScore=score;best=d}
 }
 return best;
}
function playerPerfectDodge(n){
 if(player.guard>0)return true;
 if(player.dodgesLeft<=0)return false;
 player.dodgesLeft--;player.guard=1.20;player.dodgeSpeech=1.95;
 // Avoid hearing the same quip twice in consecutive dodges.
 let lines=I[lang].dodgeLines,idx=Math.floor(rand(0,lines.length-(player.dodgeLine>=0?1:0)));if(idx>=player.dodgeLine&&player.dodgeLine>=0)idx++;player.dodgeLine=idx;
 activeBite=null;activeZone=null;oldBite=false;pointer.down=false;pointer.target=null;pointer.zone=null;player.wet=0;
 player.dash=.48;player.dashCool=Math.max(.95,player.dashCool);player.dashDir=perfectEscapeDirection(n);player.vel=mul(player.dashDir,8.5);player.yaw=Math.atan2(player.dashDir[0],player.dashDir[2]);
 altitude.value=clamp(player.p[1]+.28,.45,4.1);game.classList.add('speed');recordStat('dodges');recordStat('playerPerfectDodges');
 particleBurst('perfect',player.p,22);sfx('perfectDodge');sfx('dash');comic('playerPerfectDodge',.75);
 $('dodgeQuote').textContent=lines[player.dodgeLine];$('dodgeBubble').classList.remove('hidden');livesHUD();
 return true;
}
function die(tool,n){
 if(state!=='play')return;if(typeof tool==='boolean')tool=tool?'racket':'hand';
 if(gameMode==='mosquito'&&playerPerfectDodge(n))return;
 saveAttempt(false,tool);let actor=n||closest().n;lastZap=tool;
 transition={type:'death',tool,start:clock,pos:player.p.slice(),yaw:player.yaw,attacker:actor||null,actor,actorYaw:actor?actor.yaw:0,cheerIndex:Math.floor(rand(0,3)),phase:0};
 setState('dying');let dir=actor?unit([player.p[0]-actor.p[0],0,player.p[2]-actor.p[2]]):[.5,0,.5];transition.dir=dir;
 particleBurst(tool==='racket'?'racket':tool==='spray'?'spray':'impact',player.p,tool==='racket'?30:tool==='spray'?35:18);
 sfx(tool==='book'?'paper':tool);let word=tool==='racket'?'zapped':tool==='paper'||tool==='book'?'bonk':tool==='spray'?'sprayed':'splat';
 cinematic(word,tool==='racket'?'zapEffect':'swatEffect',tool==='racket'?'zap':tool==='book'?'paper':tool);game.classList.add('flash');setTimeout(()=>game.classList.remove('flash'),190);
}
function animateTransition(dt){
 if(!transition)return;if(gameMode==='human')return animateHumanCut(dt);let tr=transition,age=clock-tr.start,p=tr.pos;
 if(age>1.25)$('skipCut').classList.remove('hidden');
 if(tr.type==='death'){
   let airborne=tr.tool==='racket'?Math.max(0,age-.50):tr.tool==='spray'?Math.max(0,age-.27):age;
   let fall=clamp(airborne/1.02,0,1),swing=tr.tool==='spray'?Math.sin(age*13)*.37*(1-fall):0;
   player.p=[clamp(p[0]+tr.dir[0]*Math.min(1.0,age*.86)+swing,-PLAYER_X,PLAYER_X),Math.max(.10,p[1]*(1-fall*fall)+Math.sin(fall*Math.PI)*.25),clamp(p[2]+tr.dir[2]*Math.min(1.0,age*.86)-swing,-PLAYER_Z,PLAYER_Z)];
   player.yaw=tr.yaw+Math.min(1,airborne/1.15)*(tr.tool==='spray'?TAU*2:TAU*.8);
   if(tr.tool==='racket'&&age<.54&&Math.random()<dt*10)particleBurst('racket',player.p,4);
   if(tr.actor&&age>.60){tr.actor.mode='cheer';tr.actor.cutPose='cheer';tr.actor.alert=0;tr.actor.ear=false;tr.actor.walk=false;tr.actor.yaw=tr.actorYaw+Math.sin(age*4)*.12}
   if(age>1.2&&tr.phase<1){tr.phase=1;$('impact').classList.add('hidden');cutTalk('npcSpeech',cutLine('cheer'),tr.actor?(tr.actor.boss?t(tr.actor.spec.name):t('person')[tr.actor.id]):t('stage'));sfx('clear')}
   if(age>3.5&&tr.phase<2){tr.phase=2;hideCutTalk();sfx('loss')}
   if(age>=4.3)closeCut();
 }else{
   let n=tr.actor,ear=victoryEar(tr),before=player.p.slice();
   if(age<1.16){let q=clamp(age/1.16,0,1),ease=q*q*(3-2*q);player.p=p.map((x,i)=>lerp(x,ear[i],ease));player.p[1]=clamp(player.p[1]+Math.sin(q*Math.PI)*.56,.55,4.28);player.yaw=aimYaw(before,player.p)}
   else if(age<3.58){
     if(n){n.cutPose='taunted';n.ear=true;n.alert=.9;n.yaw=tr.actorYaw+Math.sin(age*9)*.09;ear=victoryEar(tr)}
     player.p=[ear[0]+Math.sin(age*12)*.045,ear[1]+Math.sin(age*8)*.064,ear[2]+Math.cos(age*10)*.045];player.yaw=n?aimYaw(player.p,earPos(n,tr.side)):tr.yaw;
     if(age>=1.16&&tr.phase<1){tr.phase=1;cutTalk('mosqSpeech',cutLine('taunt'),t('mosquitoName'));sfx('ear')}
     if(age>=2.58&&tr.phase<2){tr.phase=2;hideCutTalk();cutTalk('npcSpeech',cutLine('retort'),n?(n.boss?t(n.spec.name):t('person')[n.id]):t('stage'))}
   }else{
     if(tr.phase<3){tr.phase=3;hideCutTalk();if(n)n.ear=false;tr.escape=player.p.slice();musicClear();particleBurst('confetti',player.p,44);cinematic(stageIndex===LEVEL_COUNT-1?'win':'complete','clearTransition','win')}
     let q=clamp((age-3.58)/1.35,0,1),dir=n?[Math.sin(n.yaw)+Math.cos(n.yaw)*tr.side,0,Math.cos(n.yaw)-Math.sin(n.yaw)*tr.side]:[1,0,1];dir=unit(dir);let at=tr.escape||ear;player.p=[clamp(at[0]+dir[0]*q*2.9,-PLAYER_X,PLAYER_X),clamp(at[1]+q*.72,.45,4.2),clamp(at[2]+dir[2]*q*2.9,-PLAYER_Z,PLAYER_Z)];player.yaw=Math.atan2(dir[0],dir[2]);
   }
   if(age>=5.0)closeCut();
 }
}

function showResult(s,tool='hand'){
 renderRecordPanel(s);
 if(gameMode==='human'){
  $('resultTitle').textContent=t(s==='lost'?'humanLost':s==='clear'?'humanClear':'humanWin');$('resultKicker').textContent=t('stage')+' '+(stageIndex+1)+' / '+LEVEL_COUNT;$('resultDesc').textContent=t(s==='lost'?'humanLostDesc':s==='clear'?'humanClearDesc':'humanWinDesc');$('resultMetricLabel').textContent=t('stopped');$('resultBlood').textContent=s==='won'?String(recordSummary().events.kills):killedCount+' / '+enemyBugs.length;$('resultStage').textContent=(stageIndex+1)+' / '+LEVEL_COUNT;$('resultArt').textContent=s==='lost'?'✖':s==='clear'?'★':'♛';let quote=cutLine(s==='lost'?'taunt':'cheer');$('resultQuote').classList.toggle('hidden',!quote);$('resultQuote').textContent='「'+quote+'」';$('resultBtn').textContent=t(s==='lost'?'retryStage':s==='clear'?'next':'playAgain');$('resultBtn').onclick=s==='lost'?stageStart:s==='clear'?()=>{stageIndex++;stageStart()}:startRun;return
 }

 if(typeof tool==='boolean')tool=tool?'racket':'hand';let desc=tool==='racket'?'deadZap':tool==='paper'?'deadPaper':tool==='book'?'deadBook':tool==='spray'?'deadSpray':'dead';
 $('resultTitle').textContent=t(s==='lost'?'gameOver':s==='clear'?'complete':'win');$('resultKicker').textContent=t('stage')+' '+(stageIndex+1)+' / '+LEVEL_COUNT;$('resultDesc').textContent=t(s==='lost'?desc:s==='clear'?'clearDesc':'winDesc');let quote=transition?cutLine(s==='lost'?'cheer':'taunt'):'';$('resultQuote').classList.toggle('hidden',!quote);$('resultQuote').textContent=quote?'「'+quote+'」':'';$('resultBlood').textContent=(s==='won'?recordSummary().blood:blood+bossBlood).toFixed(2)+' mL';$('resultStage').textContent=(stageIndex+1)+' / '+LEVEL_COUNT;$('resultArt').textContent=s==='lost'?(tool==='racket'?'ϟ':tool==='spray'?'☁':'✖'):s==='clear'?'★':'♛';$('resultBtn').textContent=t(s==='lost'?'retryStage':s==='clear'?'next':'playAgain');$('resultBtn').onclick=s==='lost'?stageStart:s==='clear'?()=>{stageIndex++;stageStart()}:startRun;
}

$('start').onclick=startRun;$('helpStart').onclick=startRun;$('menuBtn').onclick=mainMenu;$('quit').onclick=mainMenu;$('reroll').onclick=()=>{let a=venues.filter(v=>v!==venue);changeVenue(a[Math.floor(Math.random()*a.length)])};$('how').onclick=()=>$('helpModal').classList.remove('hidden');$('closeHelp').onclick=()=>$('helpModal').classList.add('hidden');$('pause').onclick=()=>setState(state==='play'?'paused':'play');$('resume').onclick=()=>setState('play');
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(gameMode==='human'&&state==='play'&&!e.repeat){if(['1','2','3','4','5'].includes(k)){e.preventDefault();selectTool(Number(k)-1);return}if(k==='q'||k==='e'){e.preventDefault();selectTool(humanTool+(k==='q'?-1:1));return}}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e','f','shift',' '].includes(k)){if(state==='play'){e.preventDefault();keys.add(k);if(k==='shift'&&gameMode!=='human')dash();}}if(k==='escape'){if(state==='play')setState('paused');else if(state==='paused')setState('play')}});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&state==='play')setState('paused')});window.addEventListener('orientationchange',()=>{resetTouchGestures();keys.clear();pointer.down=false;pointer.target=null;humanPoint.down=false;humanPoint.target=null});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();pointer.down=false;if(state==='play')setState('paused')});
// Keep a swipe's direction through pointer release; the keyboard/desktop dash is unchanged.
function releaseJoystick(){mobileJoystick.id=null;mobileJoystick.x=0;mobileJoystick.y=0;$('joystickKnob').style.transform='translate(-50%,-50%)';$('mobileJoystick').classList.remove('held')}
function updateJoystick(e){
 if(mobileJoystick.id!==e.pointerId)return;
 let dx=e.clientX-mobileJoystick.cx,dy=e.clientY-mobileJoystick.cy,r=mobileJoystick.radius,d=Math.hypot(dx,dy),ratio=d>r?r/d:1;
 $('joystickKnob').style.transform='translate(calc(-50% + '+dx*ratio+'px),calc(-50% + '+dy*ratio+'px))';
 let force=clamp((d/r-.13)/.87,0,1);mobileJoystick.x=d?dx/d*force:0;mobileJoystick.y=d?dy/d*force:0;
}
function startJoystick(e){
 if(state!=='play'||mobileSettings.layout!=='joystick'||mobileJoystick.id!==null||e.button>0)return;
 const rect=$('mobileJoystick').getBoundingClientRect();Object.assign(mobileJoystick,{id:e.pointerId,cx:rect.left+rect.width/2,cy:rect.top+rect.height/2,radius:Math.max(16,rect.width*.31)});
 e.preventDefault();e.stopPropagation();try{$('mobileJoystick').setPointerCapture(e.pointerId)}catch{}
 pointer.down=false;pointer.target=null;pointer.zone=null;humanPoint.down=false;humanPoint.target=null;$('mobileJoystick').classList.add('held');updateJoystick(e);soundInit()
}
function joystickEnd(e){if(mobileJoystick.id===e.pointerId)releaseJoystick()}
$('mobileJoystick').addEventListener('pointerdown',startJoystick);
$('mobileJoystick').addEventListener('pointermove',updateJoystick);
for(let type of ['pointerup','pointercancel','lostpointercapture'])$('mobileJoystick').addEventListener(type,joystickEnd);
function resetTouchGestures(){releaseJoystick();touchGesture.id=null;touchGesture.lastTap=null;touchGesture.fired=false;touchGesture.attempted=false;dpadGestures.clear();lastDpadTap=null}
function eventTime(e){return Number.isFinite(e.timeStamp)?e.timeStamp:performance.now()}
function screenDashDirection(dx,dy){let r=unit([camRight[0],0,camRight[2]]),f=unit([camForward[0],0,camForward[2]]);return unit(add(mul(r,dx),mul(f,-dy)))}
function tapDashDirection(x,y){
 let p=gameMode==='human'&&human?human.p:player.p,h=gameMode==='human'?.2:p[1],target=pickPlane(x,y,h);
 if(target){let d=[target[0]-p[0],0,target[2]-p[2]];if(len(d)>.22)return unit(d)}
 let pos=project(p);if(pos&&Math.hypot(x-pos[0],y-pos[1])>12)return screenDashDirection(x-pos[0],y-pos[1]);
 return null;
}
function startHumanDash(direction=null){
 if(state!=='play'||!human||human.dashCool>0)return false;
 recordStat('dashes');human.sprint=.54;human.dashCool=1.03;human.dashDir=direction&&len(direction)>.01?unit(direction):null;sfx('dash');
 if(human.dashDir){humanPoint.down=false;humanPoint.target=null;game.classList.add('speed')}
 return true;
}
function dash(direction=null){
 if(state!=='play'||player.dashCool>0)return false;
 recordStat('dashes');player.dash=.43;player.dashCool=.95;player.dashDir=direction&&len(direction)>.01?unit(direction):null;activeBite=null;sfx('dash');game.classList.add('speed');
 if(pointer.target||player.dashDir){pointer.target=null;pointer.zone=null;pointer.down=false}
 return true;
}
function gestureDash(direction){
 // If a double tap lands exactly on the player, keep a natural escape/forward direction.
 let dir=direction&&len(direction)>.01?direction:null;
 if(!dir&&gameMode==='human'&&human)dir=[Math.sin(human.yaw),0,Math.cos(human.yaw)];
 const ok=gameMode==='human'?startHumanDash(dir):dash(dir);
 if(ok){pointer.down=false;pointer.target=null;pointer.zone=null;humanPoint.down=false;humanPoint.target=null}
 return ok;
}
function beginTouchGesture(e){
 if(e.pointerType!=='touch')return 'normal';
 if(touchGesture.id!==null&&touchGesture.id!==e.pointerId)return 'ignore';
 let now=eventTime(e),last=touchGesture.lastTap,double=last&&now-last.time>=0&&now-last.time<=330&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<=34;
 Object.assign(touchGesture,{id:e.pointerId,x:e.clientX,y:e.clientY,time:now,max:0,fired:false,attempted:false,lastTap:null});
 if(double){touchGesture.attempted=true;if(gestureDash(tapDashDirection(e.clientX,e.clientY))){touchGesture.fired=true;return 'dash'}}
 return 'normal';
}
function moveTouchGesture(e){
 if(e.pointerType!=='touch'||touchGesture.id!==e.pointerId)return false;
 if(touchGesture.fired)return true;
 let dx=e.clientX-touchGesture.x,dy=e.clientY-touchGesture.y,d=Math.hypot(dx,dy),ms=Math.max(1,eventTime(e)-touchGesture.time);
 touchGesture.max=Math.max(touchGesture.max,d);
 // A deliberate fast swipe starts one dash. Slow steering or a tiny finger movement does not.
 if(!touchGesture.attempted&&d>=44&&ms<=440&&d/ms>=.19){
  touchGesture.attempted=true;
  if(gestureDash(screenDashDirection(dx,dy))){touchGesture.fired=true;return true}
 }
 return false;
}
function endTouchGesture(e){
 if(e.pointerType!=='touch'||touchGesture.id!==e.pointerId)return;
 let travel=Math.max(touchGesture.max,Math.hypot(e.clientX-touchGesture.x,e.clientY-touchGesture.y)),ms=eventTime(e)-touchGesture.time;
 if(e.type==='pointerup'&&!touchGesture.fired&&!touchGesture.attempted&&ms>=0&&ms<=240&&travel<=15)touchGesture.lastTap={x:e.clientX,y:e.clientY,time:eventTime(e)};
 else touchGesture.lastTap=null;
 touchGesture.id=null;touchGesture.fired=false;touchGesture.attempted=false;
}
const directionKeys={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
function dpadStart(e,key){
 if(e.pointerType!=='touch'||!directionKeys[key])return;
 let now=eventTime(e),last=lastDpadTap,double=last&&last.key===key&&now-last.time>=0&&now-last.time<=330;
 let fired=double&&gestureDash(screenDashDirection(...directionKeys[key]));dpadGestures.set(e.pointerId,{key,time:now,fired:!!fired});lastDpadTap=null;
}
function dpadEnd(e,key){
 let first=dpadGestures.get(e.pointerId);if(!first)return;
 if(e.type==='pointerup'&&first.key===key&&!first.fired&&eventTime(e)-first.time<=240)lastDpadTap={key,time:eventTime(e)};
 dpadGestures.delete(e.pointerId);
}
document.querySelectorAll('[data-key]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{if(state!=='play')return;e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch{};let key=b.dataset.key;
  if(gameMode==='human'&&['q','e'].includes(key)){selectTool(humanTool+(key==='q'?-1:1));return}
  dpadStart(e,key);keys.add(key);if(key==='shift'){let dir=Math.hypot(mobileJoystick.x,mobileJoystick.y)>.01?screenDashDirection(mobileJoystick.x,mobileJoystick.y):null;if(gameMode==='human')startHumanDash(dir);else dash(dir)}
 });
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>b.addEventListener(type,e=>{dpadEnd(e,b.dataset.key);keys.delete(b.dataset.key)}))
});
function targetAt(x,y){let best=null,bd=Infinity;for(let n of npcs){let h=project(headPos(n)),b=project(local(n.p,n.yaw,0,1.55*n.scale,0)),floor=project(n.p);if(!h||!b||!floor)continue;let r=Math.max(isTouch()?42:32,Math.abs(floor[1]-h[1])*.40),dx=x-b[0],dy=Math.min(Math.abs(y-b[1]),Math.abs(y-h[1]),Math.abs(y-(b[1]+floor[1])*.5));if(Math.hypot(dx,dy)<r&&Math.hypot(dx,dy)<bd){best=n;bd=Math.hypot(dx,dy)}}return best}
function screenSpot(n,x,y){let all=bodySpots(n);return all.reduce((a,b)=>{let pa=project(a.skin),pb=project(b.skin);if(!pa)return b;if(!pb)return a;return Math.hypot(pb[0]-x,pb[1]-y)<Math.hypot(pa[0]-x,pa[1]-y)?b:a})}
canvas.addEventListener('pointerdown',e=>{
 if(state!=='play')return;e.preventDefault();soundInit();
 let action=beginTouchGesture(e);if(action==='ignore')return;
 if(action==='dash'){try{canvas.setPointerCapture(e.pointerId)}catch{};return}
 if(gameMode==='human'){humanDown(e);return}
 if(e.button===2){dash();return}
 pointer.down=true;pointer.id=e.pointerId;pointer.x=e.clientX;pointer.y=e.clientY;pointer.target=targetAt(pointer.x,pointer.y);pointer.zone=pointer.target?screenSpot(pointer.target,pointer.x,pointer.y).id:null;try{canvas.setPointerCapture(e.pointerId)}catch{}
});
canvas.addEventListener('pointermove',e=>{
 if(state!=='play'||moveTouchGesture(e))return;
 if(gameMode==='human'){humanMovePointer(e);return}
 if(!pointer.down||e.pointerId!==pointer.id)return;
 pointer.x=e.clientX;pointer.y=e.clientY;
 if(pointer.target){let p=project(headPos(pointer.target))||[pointer.x,pointer.y];if(Math.hypot(pointer.x-p[0],pointer.y-p[1])>115)pointer.target=null}
});
['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,e=>{
 endTouchGesture(e);
 if(gameMode==='human'){humanUp(e);return}
 if(e.pointerId===pointer.id){pointer.down=false;pointer.target=null;pointer.id=null}
}));
// Long presses on the Mobile Safari/Chrome game surface must not select HUD text
// or show a touch callout. Keep normal selection inside manually copyable results.
function allowTextSelection(target){return !!target?.closest?.('textarea,input,[contenteditable="true"],#shareFallback')}
function preventGameSelection(e){if(!allowTextSelection(e.target))e.preventDefault()}
game.addEventListener('selectstart',preventGameSelection);
game.addEventListener('contextmenu',preventGameSelection);
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(state==='play'){e.preventDefault();if(gameMode==='human'){selectTool(humanTool+Math.sign(e.deltaY));return}altitude.value=clamp(altitude.value-Math.sign(e.deltaY)*.27,.42,4.1);pointer.target=null}}, {passive:false});
const mouseLegend=document.createElement('span');mouseLegend.style.cssText='font-weight:800;font-size:11px;color:#74735f;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:7px;background:#fff6dfdb;padding:4px 9px;border-radius:5px;white-space:nowrap;';mouseLegend.textContent=t('mouse');$('controls').append(mouseLegend);window._mouseLegend=mouseLegend;
function roomCollision(n,p){if(p[0]<-NPC_X||p[0]>NPC_X||p[2]<-NPC_Z||p[2]>NPC_Z)return true;return obstacles.some(r=>Math.abs(p[0]-r[0])<r[2]&&Math.abs(p[2]-r[1])<r[3]);}
function lineBlocked(a,b){let d=sub(b,a);for(let r of obstacles){
 let lo=.07,hi=.97,bounds=[[r[0]-r[2],r[0]+r[2]],[0,r[4]],[r[1]-r[3],r[1]+r[3]]],valid=true;
 for(let i=0;i<3;i++){if(Math.abs(d[i])<.0001){if(a[i]<bounds[i][0]||a[i]>bounds[i][1]){valid=false;break}}else{let t1=(bounds[i][0]-a[i])/d[i],t2=(bounds[i][1]-a[i])/d[i];lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi){valid=false;break}}}if(valid&&hi>=lo)return true;
 }return false;}
const VISION_HALF=.73;
function sightRange(n){return (n.mode==='search'?4.5:aggressive(n)?4.55:3.75)*(n.spec?.sight||1)}
function seesPlayer(n,p=player.p){
 let h=headPos(n),d=sub(p,h),horizontal=Math.hypot(d[0],d[2]);if(horizontal>sightRange(n)||p[1]>h[1]+1.25||p[1]<.3)return false;
 let align=horizontal<.001?1:(d[0]*Math.sin(n.yaw)+d[2]*Math.cos(n.yaw))/horizontal;
 return align>=Math.cos(VISION_HALF)&&!lineBlocked(local(n.p,n.yaw,0,h[1],.24*n.scale),p)
}
function behind(n,p=player.p){let d=sub(p,n.p),l=Math.hypot(d[0],d[2]);return l>.05&&(d[0]*Math.sin(n.yaw)+d[2]*Math.cos(n.yaw))/l<-.23}
function stealthAttack(n){return n&&behind(n)&&!n.visible&&n.mode!=='wind'&&n.mode!=='strike'&&n.mode!=='chase'&&!n.ear;}
function startSearch(n){n.mode='search';n.searchTime=rand(2.9,4.3);n.searchYaw=n.yaw;n.alert=.57;n.walk=false;speak(n,'searchComic',1.5);sfx('search');comic('lostSight',.62)}

function npcMove(n,dir,speed,dt){let d=unit([dir[0],0,dir[2]]);if(len(d)<.01)return;let next=add(n.p,mul(d,speed*dt));if(roomCollision(n,next)){let a=[-d[2],0,d[0]],b=[d[2],0,-d[0]],q=add(n.p,mul(a,speed*dt));if(roomCollision(n,q)){q=add(n.p,mul(b,speed*dt));if(roomCollision(n,q))return;d=b}else d=a;next=q}
 n.p=next;n.yaw=Math.atan2(d[0],d[2]);n.walk=true;n.step+=dt*speed*6;
}
function facePlayer(n){let dx=player.p[0]-n.p[0],dz=player.p[2]-n.p[2];let target=Math.atan2(dx,dz);let delta=((target-n.yaw+Math.PI*3)%TAU)-Math.PI;n.yaw+=delta*.15}
function windup(n){
 n.mode='wind';n.wind=n.kind==='racket'?1.40:n.kind==='spray'||n.kind==='water'?1.32:n.kind==='paper'||n.kind==='book'?1.25:1.18;n.wind*=n.spec?.wind||1;n.aim=player.p.slice();n.hitUsed=false;n.walk=false;
 speak(n,n.kind==='racket'?'zap':n.kind==='paper'?'windPaper':n.kind==='book'?'windBook':n.kind==='water'?'windWater':n.kind==='spray'?'windSpray':'swat',1.7);sfx('wind');comic('run',.85);
}
function npcUpdate(n,dt,biting){
 n.walk=false;n.cool=Math.max(0,n.cool-dt);n.wtime+=dt;n.giveUp=Math.max(0,n.giveUp-dt);
 if(n.boss){n.dodgeCool=Math.max(0,n.dodgeCool-dt);if(n.mode==='dodge'){n.dodgeTime-=dt;npcMove(n,n.dodgeDir,3.85,dt);if(n.dodgeTime<=0){n.mode='idle';n.alert=.35;n.cool=.45}return}
  if(n.spec.dodge&&n.dodgeCool<=0&&n.mode!=='wind'&&n.mode!=='strike'&&biting===n&&n.biteFeel>.35){let d=sub(n.p,player.p);n.dodgeDir=unit([d[2],0,-d[0]]);if(len(n.dodgeDir)<.05)n.dodgeDir=[1,0,0];n.mode='dodge';n.dodgeTime=.62;n.dodgeCool=4.5;n.biteFeel=0;activeBite=null;activeZone=null;oldBite=false;player.wet=0;speak(n,'bossDodge',1.2);comic('bossDodge',.8);sfx('miss');return}}
 let hd=headPos(n),earD=Math.min(len(sub(player.p,earPos(n,1))),len(sub(player.p,earPos(n,-1)))),bodyD=Math.hypot(n.p[0]-player.p[0],n.p[2]-player.p[2]);
 let inEar=earD<.80*n.scale+.15&&n.mode!=='wind'&&n.mode!=='strike';n.ear=inEar;let wasVisible=n.visible;n.visible=seesPlayer(n);
 if(inEar){earNPC=n;if(clock>n.earPingAt){n.earPingAt=clock+2.1;sfx('ear');speak(n,'hear',1.4)}}
 let isBiting=biting===n; n.biteFeel=isBiting?n.biteFeel+dt:Math.max(0,n.biteFeel-dt*.76);
 let silent=isBiting&&stealthAttack(n),felt=isBiting&&(!silent||n.biteFeel>1.4);
 if(n.visible||inEar||felt){n.lastKnown=player.p.slice();n.lastSeen=clock}
 if(n.visible&&!wasVisible&&n.mode==='idle'&&n.giveUp<=0){speak(n,'notice',.85);sfx('glance')}
 if(n.mode==='idle'||n.mode==='chase'||n.mode==='flee'||n.mode==='search'){
   let rate=inEar?1.27:isBiting?(silent?.20+Math.min(.25,n.biteFeel*.055):.81):n.visible?(bodyD<1.8?.72:.43):n.mode==='chase'||n.mode==='search'?-.04:-.50;
   if(n.giveUp>0&&rate>0&&!inEar&&!felt)rate*=.16;if(n.cool>0&&rate>0)rate*=.58;
   if(rate>0)rate*=n.spec?.alert||1;let prev=n.alert;n.alert=clamp(n.alert+rate*dt,0,1.5);
   if(prev<.30&&n.alert>=.30){recordStat('alerts');speak(n,inEar?'hear':'notice',1.4);sfx('alert')}
   if(n.mode==='search'&&(n.visible||inEar||felt)&&n.alert>.40){n.mode='chase';n.anger=7;speak(n,'spotted',1.3);sfx('spotted')}
   if(n.alert>=.68&&n.cool<=0){
     if(n.kind==='flee'&&n.mode==='idle'){n.mode='flee';n.anger=2.5;speak(n,'evade',1.8);sfx('alert')}
     else if(aggressive(n)&&n.mode==='idle'){n.mode='chase';n.anger=8;speak(n,'angry',1.7);sfx('spotted');n.giveUp=0;n.lastKnown=n.lastKnown||player.p.slice()}
     else if(n.kind==='calm'&&bodyD<reachOf(n)&&player.p[1]<hd[1]+1.0&&(n.visible||inEar||felt)){windup(n)}
   }
 }
 if(n.mode==='wind'){
   n.wind-=dt;if(n.wind>.46&&(n.visible||inEar||felt||clock-n.lastSeen<.22)){facePlayer(n);n.aim=player.p.slice()}
   if(n.wind<=0){
     n.mode='strike';n.wind=.38;
     let distance=len(sub(n.aim,player.p)),reach=Math.hypot(n.p[0]-player.p[0],n.p[2]-player.p[2]),tool=weapon(n),radius=tool==='racket'?1.09:tool==='spray'||tool==='water'?1.48:tool==='paper'||tool==='book'?.94:.75;
     if(tool==='spray'||tool==='water'){let dir=unit(sub(n.aim,n.p));for(let i=0;i<4;i++)particleBurst(tool,add(n.p,mul(dir,.55+i*.60)),8)}
     if(distance<radius&&reach<reachOf(n)+.38&&player.p[1]<headPos(n)[1]+1.1&&!lineBlocked(headPos(n),player.p)){if(tool==='water'){if(player.guard>0)return;player.wet=2.8;activeBite=null;activeZone=null;particleBurst('water',player.p,12);sfx('spray');comic('waterHit',.85);return}else{die(tool,n);return}}
     if(tool==='racket'){particleBurst('racket',n.aim,10);sfx('racket')}else if(tool==='spray'||tool==='water')sfx('spray');else{particleBurst('impact',n.aim,7);sfx('miss')}recordStat('dodges');comic('escapeComic',.75)
   }
 }else if(n.mode==='strike'){
   n.wind-=dt;if(n.wind<=0){n.cool=aggressive(n)?.78:1.25;n.alert=aggressive(n)?.72:.20;if(aggressive(n)){n.mode='chase';n.anger=7;n.lastKnown=n.lastKnown||n.aim.slice()}else n.mode='idle'}
 }else if(n.mode==='chase'){
   n.anger-=dt;let knows=n.visible||inEar||felt;
   if(knows){n.anger=Math.max(n.anger,3.7);if(bodyD>Math.max(1.05,reachOf(n)*.57))npcMove(n,sub(player.p,n.p),(n.kind==='chase'?2.58:n.kind==='racket'?2.37:2.24)*(n.spec?.speed||1),dt);else facePlayer(n);if(n.cool<=0&&bodyD<reachOf(n)&&player.p[1]<headPos(n)[1]+1.1)windup(n)}
   else if(n.lastKnown&&clock-n.lastSeen<2.5&&n.anger>0){let d=sub(n.lastKnown,n.p);if(Math.hypot(d[0],d[2])>.45)npcMove(n,d,2.05*(n.spec?.speed||1),dt);else startSearch(n)}
   else startSearch(n)
 }else if(n.mode==='search'){
   n.searchTime-=dt;n.yaw=n.searchYaw+Math.sin((n.searchTime+1.0)*1.85)*1.95;
   if(n.searchTime<=0){if(Math.random()<.78||n.anger<0){recordStat('escapes');n.mode='idle';n.alert=.06;n.cool=1.1;n.giveUp=rand(4.5,7.5);n.lastKnown=null;n.biteFeel=0;speak(n,'giveup',1.8);sfx('giveup')}else{n.searchTime=2; n.searchYaw+=Math.PI*.9;n.anger=-1}}
 }else if(n.mode==='flee'){n.anger-=dt;npcMove(n,sub(n.p,player.p),2.30,dt);if(n.anger<=0){n.mode='idle';n.cool=1.35;n.alert=.1;n.giveUp=2.7}}
 else if(n.activity==='walk'||n.activity==='play'){let radius=n.activity==='play'?1.25:1.9;let target=[n.home[0]+Math.cos(n.wtime*.44+n.id)*radius,0,n.home[2]+Math.sin(n.wtime*.44+n.id)*radius*.65];if(len(sub(target,n.p))>.12)npcMove(n,sub(target,n.p),n.activity==='play'?1.3:.8,dt)}
 else if(n.activity==='sit'&&len(sub(n.p,n.home))>.2&&n.cool<=0&&n.alert<.15){npcMove(n,sub(n.home,n.p),.85,dt)}
}

function closest(onlyBoss=false){let nearest=null,zone=null,dist=Infinity;for(let n of (onlyBoss&&victimBoss?[victimBoss]:npcs)){let z=closestSpot(n),d=len(sub(player.p,z.p));if(d<dist){nearest=n;zone=z;dist=d}}return {n:nearest,d:dist,zone}}
function movePlayer(dt){
  let from=player.p.slice();player.guard=Math.max(0,player.guard-dt);player.dodgeSpeech=Math.max(0,player.dodgeSpeech-dt);player.wet=Math.max(0,player.wet-dt);let v=[0,0,0],r=unit([camRight[0],0,camRight[2]]),f=unit([camForward[0],0,camForward[2]]);
  let forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
  const analog=!forward&&!side&&mobileJoystick.id!==null;
  if(analog){forward=-mobileJoystick.y;side=mobileJoystick.x}
  const analogSpeed=analog?Math.min(1,Math.hypot(forward,side)):1;
  if(forward||side){v=add(mul(f,forward),mul(r,side));if(pointer.down){pointer.down=false;pointer.target=null}}
  if(keys.has('q'))altitude.value=clamp(altitude.value+dt*2.2,.45,4.1);if(keys.has('e'))altitude.value=clamp(altitude.value-dt*2.2,.45,4.1);
  if(pointer.down){
    let p=pointer.target?getSpot(pointer.target,pointer.zone).p:pickPlane(pointer.x,pointer.y,player.p[1]);
    if(p){let d=sub(p,player.p);v=[d[0],0,d[2]];if(pointer.target){altitude.value=clamp(p[1],.5,4.1)}if(Math.hypot(v[0],v[2])<.12)v=[0,0,0]}
  }
  if(keys.has('shift')&&player.dashCool<=0)dash();player.dash=Math.max(0,player.dash-dt);player.dashCool=Math.max(0,player.dashCool-dt);
  if(player.dash<=0){game.classList.remove('speed');player.dashDir=null}
  const wanting=(keys.has('f')||keys.has(' ')||(pointer.down&&pointer.target))&&player.dash<=0;
  let c=closest(phase==='boss');nearNPC=c.d<.94?c.n:null;nearZone=nearNPC?c.zone:null;
  let forced=pointer.target?getSpot(pointer.target,pointer.zone):null,n=forced&&len(sub(player.p,forced.p))<.98?pointer.target:nearNPC;
  let zone=forced&&n===pointer.target?forced:nearZone;
  if(wanting&&activeBite&&activeZone&&!(forward||side)){let next=getSpot(activeBite,activeZone.id);if(len(sub(player.p,next.p))<1.20){n=activeBite;zone=next}}
  if(wanting&&n&&zone&&n.mode!=='dodge'&&(phase==='regular'||n===victimBoss)&&(!pointer.target||n===pointer.target)&&!(forward||side)){
    activeBite=n;activeZone=zone;let delta=sub(zone.p,player.p);player.p=add(player.p,mul(delta,Math.min(1,dt*14)));player.yaw=Math.atan2(zone.skin[0]-zone.p[0],zone.skin[2]-zone.p[2]);if(phase==='boss')bossBlood=Math.min(bossGoal,bossBlood+dt*.161*(n.spec?.skinRate||1));else blood=Math.min(goal,blood+dt*.161);altitude.value=player.p[1];
    if(!oldBite){let sneak=stealthAttack(n);recordStat('bites');if(sneak)recordStat('stealth');comic(sneak?'stealthBite':'biteComic',.70);sfx(sneak?'sneak':'bite');sipTimer=.27}sipTimer-=dt;if(sipTimer<0){sfx('sip');sipTimer=.47}
  }else{
    activeBite=null;activeZone=null;

    if(player.dash>0&&player.dashDir)v=player.dashDir.slice();let d=len(v);if(d>.001)v=mul(v,1/d);
    // Dash without a direction goes away from the closest human.
    if(player.dash>0&&d<.01){let n=closest().n;if(n){v=unit([player.p[0]-n.p[0],0,player.p[2]-n.p[2]]);if(len(v)<.01)v=r}else v=r}
    let speed=(player.dash>0?10.1:3.58)*(player.wet>0?.59:1),vertical=clamp((altitude.value-player.p[1])*6,-2.8,2.8);
    let desired=mul(v,speed*(player.dash>0?1:analogSpeed));desired[1]=vertical;player.vel=player.vel.map((x,i)=>lerp(x,desired[i],Math.min(1,dt*12)));
    player.p=add(player.p,mul(player.vel,dt));player.p[0]=clamp(player.p[0],-PLAYER_X,PLAYER_X);player.p[2]=clamp(player.p[2],-PLAYER_Z,PLAYER_Z);player.p[1]=clamp(player.p[1],.40,4.2);
    if(d>.01||player.dash>0){let ya=Math.atan2(v[0],v[2]),di=((ya-player.yaw+Math.PI*3)%TAU)-Math.PI;player.yaw+=di*Math.min(1,dt*13)}
  }
  oldBite=!!activeBite;recordStat('distance',len(sub(player.p,from)));
}
function updateHUD(){if(gameMode==='human'&&human)return humanHUD();bossHUD();
 $('attemptTag').textContent=t('attempt').replace('{n}',attemptRecord?.number||1);$('attemptTag').dataset.compact='×'+(attemptRecord?.number||1);$('level').textContent=t('stage')+' '+String(stageIndex+1).padStart(2,'0')+' / '+String(LEVEL_COUNT).padStart(2,'0');$('venue').textContent=t(venue);let sec=Math.floor(elapsed);$('timer').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
 let danger=npcs.some(n=>(n.mode==='wind'||n.mode==='strike')&&Math.hypot(n.p[0]-player.p[0],n.p[2]-player.p[2])<4.2),chase=npcs.some(n=>n.mode==='chase'),alert=npcs.some(n=>n.alert>.30);
 let inSight=npcs.some(n=>n.visible),search=npcs.some(n=>n.mode==='search'),sneak=activeBite&&stealthAttack(activeBite);let status=player.guard>0?'playerPerfectDodge':danger?'danger':player.wet>0?'wet':earNPC?'ear':chase?'chasing':sneak?'stealthBite':inSight?'inSight':search?'searching':'hidden';$('status').textContent=t(status);let box=$('status').parentElement;box.classList.toggle('guarded',player.guard>0);box.classList.toggle('danger',danger&&player.guard<=0);box.classList.toggle('alert',!danger&&player.guard<=0&&(alert||earNPC||chase||inSight));$('obj').textContent=t(player.guard>0?'escapeNow':danger?'run':player.wet>0?'wetHint':earNPC?'earHint':sneak?'stealthHint':activeBite?'sipping':search?'searchHint':inSight?'seenHint':phase==='boss'?'bossTarget':nearNPC?'rearHint':'near');$('hint').classList.toggle('hidden',!nearNPC||state!=='play'||!!activeBite);$('hintText').textContent=t(isTouch()?'biteTouch':'biteHint')+(nearZone?' · '+t(nearZone.name):'');
 $('biteFocus').classList.toggle('hidden',!activeBite||state!=='play');if(activeBite&&activeZone)$('biteFocus').textContent=(stealthAttack(activeBite)?t('stealthBite'):t('closeUp'))+'  /  '+t(activeZone.name);
}
function placeMarker(m,p){
 // Markers grow with localized text. Keep the complete bubble inside the viewport.
 let w=canvas.clientWidth,h=canvas.clientHeight,mw=Math.min(m.offsetWidth||100,w*.64),mh=Math.min(m.offsetHeight||45,h*.42);
 let x=clamp(p[0],mw/2+19,w-mw/2-19),y=clamp(p[1],mh+35,h-12);m.style.left=x+'px';m.style.top=y+'px';
}
function markersUpdate(){
 let bubble=$('dodgeBubble'),visible=gameMode==='mosquito'&&state==='play'&&player.dodgeSpeech>0;
 bubble.classList.toggle('hidden',!visible);
 if(visible){let p=project(add(player.p,[0,.5,0]));if(p){$('dodgeQuote').textContent=I[lang].dodgeLines[player.dodgeLine];placeMarker(bubble,[p[0],p[1]-32])}else bubble.classList.add('hidden')}
 if(gameMode==='human'&&human)return humanMarkers();
 for(let n of npcs){let m=n.marker;if(!['play','paused'].includes(state)){m.style.display='none';continue}let p=project(add(headPos(n),[0,.89*n.scale,0]));if(!p||p[0]<0||p[0]>canvas.clientWidth||p[1]<0||p[1]>canvas.clientHeight){m.style.display='none';continue}m.style.display='flex';m.classList.toggle('warning',n.alert>.30||n.visible);m.classList.toggle('searching',n.mode==='search');m.classList.toggle('attack',n.mode==='wind'||n.mode==='strike');m.querySelector('.marker-name').textContent=n.boss?'★ '+t(n.spec.name):t('person')[n.id]+' · '+t(n.kind);m.querySelector('.marker-meter div').style.width=clamp(n.alert/1.0,0,1)*100+'%';let b=m.querySelector('.bubble');b.classList.toggle('hidden',!n.bubble||n.bubbleTill<clock);if(n.bubble)b.textContent=t(n.bubble);
 let alert=m.querySelector('.alert-burst');alert.classList.toggle('hidden',n.alert<.29&&n.mode!=='search'&&n.mode!=='chase'&&n.mode!=='wind'&&n.mode!=='strike'&&!n.ear);alert.textContent=n.mode==='search'?'?':n.mode==='wind'||n.mode==='strike'?'!!':n.ear?'!?':'!';placeMarker(m,p);
 }
 let p=project(add(player.p,[0,activeBite?.32:.39,0]));if(p){$('playerTag').style.left=p[0]+'px';$('playerTag').style.top=p[1]+'px';}
 let z=activeZone||nearZone,marker=$('biteSpot');
 if(z&&state==='play'){let q=project(z.skin);if(q){marker.style.left=q[0]+'px';marker.style.top=q[1]+'px';marker.classList.remove('hidden');marker.classList.toggle('attached',!!activeBite);marker.querySelector('span').textContent=t(z.name)}else marker.classList.add('hidden')}else marker.classList.add('hidden');
}

const radar=$('map').getContext('2d');
function drawRadar(){if(gameMode==='human'&&human)return humanRadar();let w=180,h=122;radar.clearRect(0,0,w,h);radar.fillStyle='#e6e1c9';radar.fillRect(0,0,w,h);radar.strokeStyle='#babaa4';radar.strokeRect(4,4,w-8,h-8);for(let i=1;i<6;i++){radar.beginPath();radar.moveTo(w*i/6,4);radar.lineTo(w*i/6,h-4);radar.stroke();}for(let i=1;i<4;i++){radar.beginPath();radar.moveTo(4,h*i/4);radar.lineTo(w-4,h*i/4);radar.stroke()}const map=p=>[6+(p[0]+WORLD_X)/(2*WORLD_X)*(w-12),6+(p[2]+WORLD_Z)/(2*WORLD_Z)*(h-12)];for(let o of obstacles){let a=map([o[0]-o[2],0,o[1]-o[3]]),b=map([o[0]+o[2],0,o[1]+o[3]]);radar.fillStyle=o[4]>2?'#888c84aa':'#b8b9a7a0';radar.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);}for(let n of npcs){let p=map(n.p),angle=Math.atan2(Math.cos(n.yaw),Math.sin(n.yaw)),c=n.mode==='chase'||n.mode==='wind'?'#ef59485c':n.visible||n.mode==='search'?'#f2ac426b':'#53bc8b52';radar.fillStyle=c;radar.beginPath();radar.moveTo(p[0],p[1]);radar.arc(p[0],p[1],sightRange(n)*(w-12)/(2*WORLD_X),angle-VISION_HALF,angle+VISION_HALF);radar.closePath();radar.fill();radar.fillStyle=n.boss?'#a73ab6':n.alert>.6?'#f15a50':n.kind==='racket'?'#ffb04b':'#719a83';radar.strokeStyle='#303930';radar.lineWidth=1.5;radar.beginPath();radar.arc(p[0],p[1],n.boss?7:5,0,TAU);radar.fill();radar.stroke()}let p=map(player.p);radar.fillStyle='#ffec7a';radar.strokeStyle='#22251f';radar.lineWidth=2;radar.beginPath();radar.arc(p[0],p[1],5,0,TAU);radar.fill();radar.stroke();radar.beginPath();radar.moveTo(p[0],p[1]);radar.lineTo(p[0]+Math.sin(player.yaw)*9,p[1]+Math.cos(player.yaw)*9);radar.stroke()}
function updateCamera(dt){
 resize();let menu=state==='menu',portrait=aspect<.95,mobile=isTouch()&&['play','paused'].includes(state);fov=portrait?.99:.78;
 const zooming=state==='play'&&activeBite&&activeZone;
 biteZoom=lerp(biteZoom,zooming?1:0,Math.min(1,dt*(zooming?4.0:6.5)));
 let target=menu?(portrait?[0,1,0]:[-4.2,1.3,3.0]):[player.p[0]*(portrait?.92:.76),1.25+player.p[1]*.17,player.p[2]*(portrait?.92:.76)];
 let offset=menu?(portrait?[18.5,16,24]:[17.3,14.8,23.5]):(portrait?[9.0,8.8,12.3]:[9.3,9.5,12.9]);
 if(mobile){
    // Follow the actor rather than the venue center, with a clear region above both thumbs.
    target=player.p.slice();let scale={wide:1.25,normal:1.07,close:.82}[mobileSettings.zoom];offset=mul(offset,scale);
 }
 if(zooming){
    let spot=activeZone.skin,away=unit(sub(activeZone.p,spot)),front=[Math.sin(activeBite.yaw),0,Math.cos(activeBite.yaw)],dir=unit(add(mul(away,1.0),mul(front,.60)));
    let closeTarget=add(spot,[0,.10,0]),closeOffset=[dir[0]*3.65,portrait?1.12:1.22,dir[2]*3.65];
    target=target.map((x,i)=>lerp(x,closeTarget[i],biteZoom));offset=offset.map((x,i)=>lerp(x,closeOffset[i],biteZoom));fov=lerp(fov,portrait?.94:.70,biteZoom);
 }else if(transition&&['dying','clearing','lost','clear','won'].includes(state)){
    let tr=transition,age=clock-tr.start,n=tr.actor,q=clamp(age*.95,0,1),p=player.p;
    if(tr.type==='humanClear'||tr.type==='humanLost'){let mid=add(headPos(n),[0,-.30,0]);target=target.map((x,i)=>lerp(x,mid[i],q));offset=offset.map((x,i)=>lerp(x,[3.5,2.0,4.8][i],q))}else if(tr.type==='clear'&&n&&age<3.65){let head=headPos(n),front=[Math.sin(n.yaw),0,Math.cos(n.yaw)],side=[Math.cos(n.yaw)*tr.side,0,-Math.sin(n.yaw)*tr.side],dir=unit(add(mul(front,1),mul(side,.9)));let mid=mul(add(head,victoryEar(tr)),.5);target=target.map((x,i)=>lerp(x,mid[i],q));offset=offset.map((x,i)=>lerp(x,[dir[0]*3.65,1.35,dir[2]*3.65][i],q));fov=lerp(fov,portrait?.92:.70,q)}
    else if(tr.type==='death'&&n&&age>1.04){let mid=mul(add(p,add(headPos(n),[0,-.60,0])),.5);target=target.map((x,i)=>lerp(x,mid[i],q));offset=offset.map((x,i)=>lerp(x,[3.4,2.6,4.8][i],q))}
    else{target=target.map((x,i)=>lerp(x,[p[0],Math.max(.45,p[1]),p[2]][i],q));offset=offset.map((x,i)=>lerp(x,[3.7,2.6,5.1][i],q))}
    if(state==='dying'&&age<.22){offset[0]+=Math.sin(clock*64)*.10;offset[1]+=Math.cos(clock*66)*.12}

 }else if(biteZoom>.01){let current=sub(camEye,camTarget);offset=offset.map((x,i)=>lerp(x,current[i],biteZoom*.42))}
 camTarget=camTarget.map((x,i)=>lerp(x,target[i],Math.min(1,dt*5.2)));let oldOffset=sub(camEye,camTarget);let realOffset=oldOffset.map((x,i)=>lerp(x,offset[i],Math.min(1,dt*(zooming?5.4:5.8))));camEye=add(camTarget,realOffset);
 camForward=unit(sub(camTarget,camEye));camRight=unit(cross(camForward,[0,1,0]));camUp=cross(camRight,camForward);
 // Off-axis framing shifts the actor upward without changing steering direction.
 let wantedShift=mobile?(portrait?.20:.12)*(1-biteZoom):0;
 viewShift=mobile?lerp(viewShift,wantedShift,Math.min(1,dt*8)):0;
 let projection=perspective(fov,aspect,.1,100);projection[9]=-viewShift;vp=mm(projection,look(camEye,camTarget));
}

function visionLimit(n,angle,r){
 let sx=Math.sin(angle),sz=Math.cos(angle),px=n.p[0],pz=n.p[2],d=r;
 if(sx>.001)d=Math.min(d,(WORLD_X-.08-px)/sx);if(sx<-.001)d=Math.min(d,(-WORLD_X+.08-px)/sx);if(sz>.001)d=Math.min(d,(WORLD_Z-.08-pz)/sz);if(sz<-.001)d=Math.min(d,(-WORLD_Z+.08-pz)/sz);
 let height=Math.min(headPos(n)[1],player.p[1]);
 for(let o of obstacles){if(o[4]<height-.04)continue;let lo=.16,hi=d;let possible=true;for(let [pos,dir,center,half] of [[px,sx,o[0],o[2]],[pz,sz,o[1],o[3]]]){if(Math.abs(dir)<.0001){if(pos<center-half||pos>center+half){possible=false;break}}else{let a=(center-half-pos)/dir,b=(center+half-pos)/dir;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo){possible=false;break}}}if(possible)d=Math.min(d,lo)}
 return Math.max(.09,d)
}
function visionDraw(){
 if(gameMode==='human'||!['play','paused'].includes(state))return;
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
 for(let n of npcs){
  let range=sightRange(n),hot=n.mode==='wind'||n.mode==='strike'||n.mode==='chase',c=rgb(hot?'#ef4a52':n.visible||n.alert>.3||n.mode==='search'?'#f4b232':'#41b996'),p=[n.p[0],.111,n.p[2]],N=28,points=[],fill=[],edge=[],up=[0,1,0];
  for(let i=0;i<=N;i++){let a=n.yaw-VISION_HALF+2*VISION_HALF*i/N;let d=visionLimit(n,a,range);points.push([p[0]+Math.sin(a)*d,p[1],p[2]+Math.cos(a)*d])}
  for(let i=0;i<N;i++){let a=points[i],b=points[i+1],ia=add(p,mul(sub(a,p),.977)),ib=add(p,mul(sub(b,p),.977));for(let q of [p,a,b])pushVertex(fill,q,up,c);for(let q of [ia,a,b,ia,b,ib])pushVertex(edge,add(q,[0,.002,0]),up,c)}
  for(let i of [0,N]){let a=points[i],b=points[i===0?1:N-1];for(let q of [p,a,add(a,mul(sub(b,a),.7))])pushVertex(edge,add(q,[0,.002,0]),up,c)}
  gl.uniform1f(loc.uAlpha,hot?.33:n.visible?.27:.19);coloredMesh(fill,{flat:true});gl.uniform1f(loc.uAlpha,.86);coloredMesh(edge,{flat:true});
 }
 gl.uniform1f(loc.uAlpha,1);gl.uniform1f(loc.uFlat,0);gl.enable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND)
}
function positionCutTalk(){
 if(!transition||!['dying','clearing'].includes(state))return;let tr=transition;
 for(let id of ['mosqSpeech','npcSpeech']){let el=$(id);let anchor=id==='mosqSpeech'?add(gameMode==='human'&&tr.bug?tr.bug.p:player.p,[0,.30,0]):tr.actor?add(headPos(tr.actor),[0,.48,0]):add(player.p,[0,1.45,0]),p=project(anchor);if(p){let margin=Math.min(canvas.clientWidth*.47,(el.offsetWidth||180)/2+15),minY=Math.min(canvas.clientHeight*.65,(el.offsetHeight||100)+35);el.style.left=clamp(p[0],margin,canvas.clientWidth-margin)+'px';el.style.top=clamp(p[1],minY,canvas.clientHeight-45)+'px'}}
}
function render(){let c=rgb(fogColor);gl.clearColor(...c,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(loc.uVP,false,vp);gl.uniform3fv(loc.uFog,c);renderStatic();visionDraw();for(let n of npcs)npcDraw(n,clock);if(gameMode==='human'&&human){if(state==='play'||state==='paused')ring([human.p[0],.123,human.p[2]],[HUMAN_TOOLS[humanTool].range*2,.29,HUMAN_TOOLS[humanTool].range*2],'#86d6d2');npcDraw(human,clock);for(let b of enemyBugs)bugDraw(clock,b)}else bugDraw(clock);effectDraw();}
let last=performance.now(),hudTick=0;
function frame(now){let realDt=Math.max(0,(now-last)/1000),dt=Math.min(realDt,.075);last=now;clock+=dt;if(state==='play'){elapsed+=realDt;earNPC=null;if(gameMode==='human')updateHumanMode(dt);else{movePlayer(dt);for(let n of npcs){if(state!=='play')break;npcUpdate(n,dt,activeBite)}if(state==='play'){if(phase==='regular'&&blood>=goal)beginBoss();else if(phase==='boss'&&bossBlood>=bossGoal)finishStage();}}hudTick+=dt;if(hudTick>.08){updateHUD();drawRadar();hudTick=0}}
 else if(state==='dying'||state==='clearing'){animateTransition(dt)}
 else if(state==='menu'){player.p=[2.55+Math.sin(clock*.65)*.65,2.95+Math.sin(clock*1.7)*.13,3.25+Math.cos(clock*.65)*.40];player.yaw=clock*.65+.4;for(let n of npcs){n.walk=n.activity==='walk'||n.activity==='play';n.step+=dt*2.9}}
 if(calloutUntil<clock)$('callout').classList.add('hidden');if(clock>=bossIntroUntil)$('bossBanner').classList.add('hidden');updateCamera(dt);render();markersUpdate();positionCutTalk();buzzAudio();musicTick();requestAnimationFrame(frame)}
// Alternate game mode: protect the humans from a swarm before the shared blood limit fills.
const HUMAN_TOOLS=[
 {key:'hand',model:'calm',range:1.95,radius:.79,cool:.48,wind:.13,ammo:Infinity},
 {key:'book',model:'book',range:2.45,radius:1.02,cool:.68,wind:.15,ammo:Infinity},
 {key:'racket',model:'racket',range:2.85,radius:1.23,cool:.94,wind:.18,ammo:Infinity},
 {key:'water',model:'water',range:3.55,radius:1.55,cool:.72,wind:.14,ammo:5},
 {key:'spray',model:'spray',range:3.85,radius:1.85,cool:1.15,wind:.18,ammo:3}
];
const BUG_TYPES=[
 {name:'weakBug',hp:1,speed:1.82,rate:.022,evade:.30,perfect:.12,boostRate:1.7,boostTime:2.8,size:.64,color:'#626277'},
 {name:'swiftBug',hp:2,speed:3.12,rate:.030,evade:1.25,perfect:.28,boostRate:2,boostTime:3.1,quick:true,size:.54,color:'#6b4f91'},
 {name:'greedyBug',hp:3,speed:2.39,rate:.040,evade:.40,perfect:.17,boostRate:2.1,boostTime:3.4,size:.70,color:'#ac5357'},
 {name:'sneakyBug',hp:2,speed:2.75,rate:.032,evade:.86,perfect:.25,boostRate:1.95,boostTime:3.1,shadow:true,size:.57,color:'#3f7772'},
 {name:'normalBug',hp:2,speed:2.48,rate:.029,evade:.57,perfect:.19,boostRate:1.85,boostTime:3,size:.60,color:'#4b5368'}
];
function makeEnemy(k,p,i,boss=false){
 const hp=k.hp+(!boss&&stageIndex>=3&&k.hp>1?1:0);
 let b={i,k,p,yaw:rand(-Math.PI,Math.PI),boss,hp,maxHp:hp,mode:'approach',target:null,zone:null,feedTime:0,wait:0,stun:0,evade:0,dead:false,deadAt:0,deathPos:null,killedBy:null,hitAt:-99,perfectUntil:-99,perfectCool:-99,boost:0,healProgress:0,healAt:-99,rage:false,guardOff:-99,marker:document.createElement('div')};
 b.marker.className='marker enemy-marker'+(boss?' boss-marker':'');b.marker.innerHTML='<div class="marker-name"></div><div class="bug-hp"><div class="marker-meter"><div></div></div><span class="bug-hp-number"></span></div>';$('markers').append(b.marker);
 return b;
}
function gameModeSelect(mode){if(state!=='menu')return;gameMode=mode;modeUI()}
function modeUI(){
 let h=gameMode==='human',playing=state==='play'||state==='paused';game.classList.toggle('human-playing',h&&playing);
 $('modeMosquito').classList.toggle('active',!h);$('modeHuman').classList.toggle('active',h);$('menuIntro').textContent=t(h?'humanIntro':'intro');
 $('menuNum1').textContent=String(LEVEL_COUNT).padStart(2,'0');$('menuTxt1').textContent=t('stages');$('menuNum2').textContent=h?'3–4 + 1':'3';$('menuTxt2').textContent=t(h?'swarm':'life');
 $('toolBar').classList.toggle('hidden',!h||!playing);$('humanCounter').classList.toggle('hidden',!h||!playing);
 bossHUD();$('resultMetricLabel').textContent=t(h?'stopped':'blood');
 $('controlHeight').textContent=t(h?'tools':'height');$('controlBite').textContent=t(h?'attack':'bite');$('touchBite').textContent=t(h?'attackShort':'biteShort');$('touchQ').textContent=h?'◀':'↑';$('touchE').textContent=h?'▶':'↓';
 if(window._mouseLegend)window._mouseLegend.textContent=t(h?'humanMouse':'mouse');
 let names=h?['humanHelp1','humanHelp2','humanHelp3','humanHelp4']:['help1','help2','help3','help4'];
 for(let i=0;i<4;i++){let a=$('hTitle'+i),b=$('hDesc'+i);a.textContent=t(names[i]);b.textContent=t(names[i]+'d')+(i===0&&isTouch()?' '+t('touchDashNew'):'')}
 if(h)updateToolUI()
}
$('modeMosquito').onclick=()=>gameModeSelect('mosquito');$('modeHuman').onclick=()=>gameModeSelect('human');
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>selectTool(Number(b.dataset.tool)));
function updateToolUI(){for(let btn of document.querySelectorAll('[data-tool]')){let i=+btn.dataset.tool,a=humanAmmo[i];btn.classList.toggle('active',i===humanTool);btn.classList.toggle('empty',a===0);btn.querySelector('.tool-stock').textContent=a===Infinity||a==null?'∞':String(a);btn.title=t(HUMAN_TOOLS[i].key+'Tool')}}
function selectTool(i){if(gameMode!=='human'||!human||state!=='play'||human.pending)return;humanTool=(i+HUMAN_TOOLS.length)%HUMAN_TOOLS.length;human.kind=HUMAN_TOOLS[humanTool].model;beep(430+humanTool*80,.08,'triangle',.04);updateToolUI()}
function setupHuman(){
 humanTool=0;humanAmmo=HUMAN_TOOLS.map(t=>t.ammo);humanPoint={down:false,target:null,x:0,y:0,id:null};enemyBugs=[];killedCount=0;humanLastBug=null;
 let extra=npcs.pop();if(extra)extra.marker.style.display='none';
 human=makeNPC(1,player.p[0],player.p[2],'stand','calm',-2.1);human.marker.style.display='none';human.id=1;human.scale=1.06;human.cd=0;human.sprint=0;human.dashDir=null;human.dashCool=0;human.pending=null;human.attackTime=0;human.cutPose=null;
 player.p=add(human.p,[0,1.6,0]);
 let slots=[[-10.5,-6.1],[-8.7,5.6],[9.8,-4.6],[8.8,6.6],[.2,-6.4],[.5,5.0]],kinds=stageIndex===0?[0,4,2]:stageIndex===1?[0,1,3]:stageIndex===2?[1,2,3,4]:stageIndex===3?[1,2,2,3]:[1,1,2,3];
 kinds=personalityShuffle(kinds);
 for(let i=0;i<kinds.length;i++){let k=BUG_TYPES[kinds[i]],p=[slots[i][0]+rand(-.7,.7),rand(1.45,3.15),slots[i][1]+rand(-.55,.55)];if(obstacles.some(o=>Math.abs(p[0]-o[0])<o[2]&&Math.abs(p[2]-o[1])<o[3]&&p[1]<o[4]))p[1]=3.7;
  enemyBugs.push(makeEnemy(k,p,i));

 }
 for(let b of enemyBugs)chooseBugTarget(b);
 modeUI()
}
function chooseBugTarget(b){
 let candidates=[human,...npcs].filter(n=>n),ordered=candidates.slice().sort((a,c)=>len(sub(a.p,b.p))-len(sub(c.p,b.p))),target=ordered[Math.random()<.80?0:Math.min(1,ordered.length-1)];
 if(b.boss||b.boost>0||b.k.shadow&&len(sub(human.p,b.p))<4.5){
  let score=n=>len(sub(n.p,b.p))-(b.k.shadow?.92:.68)*len(sub(n.p,human.p))+(n===human?2.6:0);target=candidates.slice().sort((a,c)=>score(a)-score(c))[0];
 }
 b.target=target;let spots=bodySpots(target);
 b.zone=b.k.shadow?'neckBack':spots.reduce((a,z)=>len(sub(z.p,b.p))<len(sub(a.p,b.p))?z:a).id;b.mode='approach';
}
function perfectDodge(b,tool){
 if(b.dead||b.stun>0||b.mode==='stun')return false;
 // While in the short evade animation, the bug is completely untouchable.
 if(b.perfectUntil>clock)return true;
 if(clock<b.perfectCool)return false;
 let chance=clamp(b.k.perfect+(b.boss?0:stageIndex*.022)+(b.rage?.09:0),0,.53);
 if(tool==='water')chance*=.58;else if(tool==='spray')chance*=.80;
 if(Math.random()>=chance)return false;
 let away=unit([b.p[0]-human.p[0],0,b.p[2]-human.p[2]]);if(len(away)<.01)away=[1,0,0];let side=Math.random()<.5?1:-1,sideDir=[away[2]*side,0,-away[0]*side],d=unit(add(mul(away,.72),mul(sideDir,1.15)));
 let dist=b.k.quick?4.1:3.2,escape=[clamp(b.p[0]+d[0]*dist,-PLAYER_X+.2,PLAYER_X-.2),clamp(b.p[1]+rand(-.35,.55),.65,3.45),clamp(b.p[2]+d[2]*dist,-PLAYER_Z+.2,PLAYER_Z-.2)];
 if(len(sub(escape,b.p))<.65)escape=[clamp(b.p[0]-d[0]*dist,-PLAYER_X+.2,PLAYER_X-.2),clamp(b.p[1]+.35,.65,3.45),clamp(b.p[2]-d[2]*dist,-PLAYER_Z+.2,PLAYER_Z-.2)];
 b.mode='perfect';b.escape=escape;b.evade=b.k.quick?.62:.46;b.perfectUntil=clock+b.evade;b.perfectCool=clock+(b.k.quick?1.72:2.35);b.boost=Math.max(b.boost,b.k.boostTime);recordStat('perfectDodges');recordStat('bugEvades');particleBurst('confetti',b.p,8);sfx('perfectDodge');return true;
}
function addEnemyBlood(b,dt){
 let rate=b.k.rate*(b.rage?1.24:1)*(1+stageIndex*.025),base=rate*dt,bonus=rate*Math.min(b.boost,dt)*(b.k.boostRate-1),room=b.boss?bossGoal-bossBlood:goal-blood;
 let gain=Math.min(Math.max(0,room),base+bonus);if(b.boss)bossBlood=Math.min(bossGoal,bossBlood+gain);else blood=Math.min(goal,blood+gain);
 recordStat('boostBlood',Math.max(0,gain-Math.min(base,gain)));b.boost=Math.max(0,b.boost-dt);
 if(b.k.heal&&b.hp<b.maxHp){b.healProgress+=dt;if(b.healProgress>=b.k.heal){b.healProgress-=b.k.heal;b.hp++;b.healAt=clock;recordStat('heals');comic('bugRecover',.7);sfx('bugRecover')}}
}
function enemyMove(b,to,dt,speed){let d=sub(to,b.p),dist=len(d);b.p=add(b.p,mul(unit(d),Math.min(dist,speed*dt)));b.p[0]=clamp(b.p[0],-PLAYER_X+0.2,PLAYER_X-.2);b.p[2]=clamp(b.p[2],-PLAYER_Z+.2,PLAYER_Z-.2);b.p[1]=clamp(b.p[1],.55,3.95);if(Math.hypot(d[0],d[2])>.015)b.yaw=Math.atan2(d[0],d[2])}
function updateEnemy(b,dt){
 if(b.dead){let a=clock-b.deadAt,q=clamp(a/1.0,0,1);b.p=[b.deathPos[0]+Math.sin(q*Math.PI)*.23,b.deathPos[1]*(1-q*q)+.08*q,b.deathPos[2]+Math.cos(q*Math.PI)*.12];b.yaw+=dt*(q<1?7:0);return}
 b.stun=Math.max(0,b.stun-dt);b.evade=Math.max(0,b.evade-dt);let range=Math.hypot(b.p[0]-human.p[0],b.p[2]-human.p[2]),threat=human.mode==='wind'||human.mode==='strike'||humanPoint.target===b||human.walk&&range<1.7;
 if(b.stun>0){b.mode='stun';b.p[1]=lerp(b.p[1],.72,dt*2.5);return}
 if(b.mode==='stun'){b.mode='approach';chooseBugTarget(b)}
 if(b.mode==='perfect'){enemyMove(b,b.escape,dt,b.k.speed*(b.k.quick?2.15:2.0));if(b.evade<=0){chooseBugTarget(b)}return}
 if(threat&&range<(b.boss?3.15:2.7)&&b.evade<=0&&Math.random()<b.k.evade*dt){recordStat('bugEvades');let dir=unit([b.p[0]-human.p[0],0,b.p[2]-human.p[2]]);if(len(dir)<.1)dir=[1,0,0];b.escape=[clamp(b.p[0]+dir[0]*3.3+rand(-.8,.8),-PLAYER_X,PLAYER_X),rand(1.3,3.5),clamp(b.p[2]+dir[2]*3.3+rand(-.8,.8),-PLAYER_Z,PLAYER_Z)];b.mode='evade';b.evade=rand(.75,1.45)}
 if(b.mode==='evade'){enemyMove(b,b.escape,dt,b.k.speed*(b.boss?1.72:1.43)*(b.rage?1.10:1));if(b.evade<=0){chooseBugTarget(b)}return}
 if(b.mode==='roam'){b.wait-=dt;enemyMove(b,b.roam,dt,b.k.speed*.85);if(b.wait<=0)chooseBugTarget(b);return}
 if(!b.target)b.target=human;
 let z=getSpot(b.target,b.zone),speed=b.k.speed*(b.rage?1.16:1)*(b.boost>0?(b.boss?1.24:1.12):1);
 if(b.mode==='bite'){
  b.p=b.p.map((x,i)=>lerp(x,z.p[i],Math.min(1,dt*12)));b.yaw=aimYaw(b.p,z.skin);addEnemyBlood(b,dt);humanLastBug=b;b.feedTime-=dt;b.target.ear=z.name==='neck';b.target.alert=.63;
  if(b.feedTime<=0){b.mode='roam';b.wait=b.boss?rand(.42,.85):rand(.62,1.23);b.roam=[clamp(b.p[0]+rand(-3.1,3.1),-PLAYER_X,PLAYER_X),rand(1.3,3.8),clamp(b.p[2]+rand(-3.1,3.1),-PLAYER_Z,PLAYER_Z)]}
 }else{enemyMove(b,z.p,dt,speed);if(len(sub(b.p,z.p))<(b.boss?.44:.30)){b.mode='bite';b.feedTime=b.boss?rand(4.5,6.5):b.k.name==='greedyBug'?rand(4.4,6.1):rand(3.4,4.9);if(b.target===human||range<3.2)sfx('sip')}}
}
function targetEnemyAt(x,y){let best=null,bd=isTouch()?49:41;for(let b of enemyBugs){if(b.dead)continue;let p=project(b.p);if(!p)continue;let d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=b}}return best}
function nearestEnemy(){let best=null,dist=Infinity;for(let b of enemyBugs){if(b.dead)continue;let d=Math.hypot(b.p[0]-human.p[0],b.p[2]-human.p[2]);if(d<dist){best=b;dist=d}}return {b:best,d:dist}}
function humanDown(e){if(state!=='play')return;humanPoint.down=true;humanPoint.id=e.pointerId;humanPoint.x=e.clientX;humanPoint.y=e.clientY;humanPoint.target=targetEnemyAt(e.clientX,e.clientY);if(e.button===2){humanPoint.down=false;humanAttack(humanPoint.target);return}try{canvas.setPointerCapture(e.pointerId)}catch{}}
function humanMovePointer(e){if(!humanPoint.down||e.pointerId!==humanPoint.id)return;humanPoint.x=e.clientX;humanPoint.y=e.clientY;}
function humanUp(e){if(e.pointerId===humanPoint.id){humanPoint.down=false;humanPoint.target=null;humanPoint.id=null}}
function humanAttack(target){
 if(!human||human.cd>0||human.pending||state!=='play')return;
 let tool=HUMAN_TOOLS[humanTool];if(humanAmmo[humanTool]===0){comic('noAmmo',.8);beep(130,.10,'triangle',.045);human.cd=.30;return}
 let n=target&&!target.dead?target:nearestEnemy().b,aim=n? n.p.slice():local(human.p,human.yaw,0,2.0,tool.range*.75);
 if(n&&Math.hypot(aim[0]-human.p[0],aim[2]-human.p[2])>tool.range+.85)aim=local(human.p,aimYaw(human.p,aim),0,2.1,tool.range*.8);
 recordStat('shots');recordTool(tool.key);if(Number.isFinite(humanAmmo[humanTool]))humanAmmo[humanTool]--;updateToolUI();human.yaw=aimYaw(human.p,aim);human.aim=aim;human.mode='wind';human.walk=false;human.attackTime=tool.wind;human.cd=tool.cool;human.pending={tool,aim,dir:unit([aim[0]-human.p[0],0,aim[2]-human.p[2]])};sfx('wind')
}
function swatEnemy(b,tool){
 if(b.dead||b.perfectUntil>clock)return false;
 let feeding=b.mode==='bite',damage=['racket','spray'].includes(tool)?2:1,protectedArmor=b.k.armor&&b.guardOff<=clock&&b.stun<=0;
 if(protectedArmor)damage=Math.min(1,damage);
 let dealt=Math.min(damage,b.hp);b.hp=Math.max(0,b.hp-damage);b.hitAt=clock;
 recordStat('damage',dealt);if(feeding)recordStat('interrupts');if(b.boss)recordStat('bossHits');
 if(b.hp>0){
  if(b.k.rage&&!b.rage&&b.hp<=b.maxHp/2){b.rage=true;comic('bossRage',1.05);sfx('bossIntro')}
  if(b.stun>0){b.mode='stun';b.evade=.65}
  else if(b.boss||b.k.quick||stageIndex>=3){let dir=unit([b.p[0]-human.p[0],0,b.p[2]-human.p[2]]);if(len(dir)<.01)dir=[1,0,0];let dist=b.boss?3.4:1.95,alternate=rand(-1.1,1.1);b.escape=[clamp(b.p[0]+dir[0]*dist+dir[2]*alternate,-PLAYER_X+.2,PLAYER_X-.2),clamp(b.p[1]+.32,.7,3.6),clamp(b.p[2]+dir[2]*dist-dir[0]*alternate,-PLAYER_Z+.2,PLAYER_Z-.2)];if(len(sub(b.escape,b.p))<.5)b.escape=[clamp(b.p[0]-dir[2]*dist,-PLAYER_X+.2,PLAYER_X-.2),clamp(b.p[1]+.32,.7,3.6),clamp(b.p[2]+dir[0]*dist,-PLAYER_Z+.2,PLAYER_Z-.2)];b.mode='evade';b.evade=b.boss?.72:.42}
  else{b.stun=.29;b.mode='stun';b.evade=.65}particleBurst(tool==='racket'?'racket':'impact',b.p,8);sfx('bossHit');return 'hurt'
 }
 recordStat('kills');b.dead=true;b.killedBy=tool;b.deadAt=clock;b.deathPos=b.p.slice();b.mode='dead';killedCount++;totalKills++;humanLastBug=b;particleBurst(tool==='racket'?'racket':tool==='spray'?'spray':'impact',b.p,tool==='racket'?12:9);return true;
}
function humanStrike(){
 let act=human.pending;if(!act)return;human.pending=null;human.mode='strike';human.attackTime=.29;let hits=0,wet=0,dodged=0,hurt=0,bossHurt=false,rageNow=false,armorBreak=false,key=act.tool.key,cone=key==='spray'||key==='water';
 if(cone){for(let i=1;i<=4;i++)particleBurst(key==='water'?'water':'spray',add([human.p[0],1.75,human.p[2]],mul(act.dir,.70*i)),5)}
 for(let b of enemyBugs){if(b.dead)continue;let d=sub(b.p,human.p),h=Math.hypot(d[0],d[2]),align=h<.001?1:dot([d[0]/h,0,d[2]/h],act.dir);if(h>act.tool.range||b.p[1]>3.75)continue;
  let hit=cone?align>.46:len(sub(b.p,act.aim))<act.tool.radius||(align>.81&&h<act.tool.range*.65&&Math.abs(b.p[1]-act.aim[1])<1.2);
  if(hit){
   if(perfectDodge(b,key)){dodged++;continue}
   if(key==='water'){if(b.mode==='bite')recordStat('interrupts');recordStat('water');b.stun=b.boss?b.k.stunTime:2.6;if(b.k.armor){b.guardOff=clock+b.stun;armorBreak=true}b.mode='stun';wet++}
   else{let wasRage=b.rage,result=swatEnemy(b,key);if(result)hits++;if(result==='hurt'){hurt++;if(b.boss)bossHurt=true}if(!wasRage&&b.rage)rageNow=true}
  }
 }
 if(hits||wet)recordStat('hits');if(key==='water'||key==='spray')sfx('spray');else if(hits)sfx(key==='book'?'paper':key);else if(key==='racket')sfx('racket');else sfx('miss');
 if(dodged)comic('perfectDodge',.86);else if(rageNow)comic('bossRage',1);else if(armorBreak)comic('armorBroken',.75);else if(bossHurt)comic('bossHit',.72);else if(hurt)comic('bugHurt',.66);else if(hits)comic(key==='racket'?'zapped':key==='book'?'bonk':key==='spray'?'sprayed':'splat',.6);else if(wet)comic('waterHit',.75);else comic('missHuman',.5)
}
function updateHumanMode(dt){
 let from=human.p.slice();human.cd=Math.max(0,human.cd-dt);human.sprint=Math.max(0,human.sprint-dt);human.dashCool=Math.max(0,human.dashCool-dt);human.walk=false;
 if(human.attackTime>0){human.attackTime-=dt;if(human.attackTime<=0){if(human.pending)humanStrike();else human.mode='idle'}}
 let r=unit([camRight[0],0,camRight[2]]),f=unit([camForward[0],0,camForward[2]]),w=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),a=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),v=add(mul(f,w),mul(r,a));
 const analog=!w&&!a&&mobileJoystick.id!==null;
 if(analog){w=-mobileJoystick.y;a=mobileJoystick.x;v=add(mul(f,w),mul(r,a))}
 let analogSpeed=analog?Math.min(1,Math.hypot(w,a)):1;
 let trg=humanPoint.target;if(trg&&trg.dead){humanPoint.target=null;humanPoint.down=false;trg=null}
 if((w||a)&&humanPoint.down){humanPoint.down=false;humanPoint.target=null;trg=null}
 if(humanPoint.down&&!w&&!a){let p=trg?trg.p:pickPlane(humanPoint.x,humanPoint.y,.2);if(p){let d=[p[0]-human.p[0],0,p[2]-human.p[2]];if(len(d)>(trg?HUMAN_TOOLS[humanTool].range*.78:.25))v=d;else if(trg)humanAttack(trg)}}
 if(keys.has('shift')&&human.dashCool<=0)startHumanDash();if(human.sprint>0&&human.dashDir)v=human.dashDir.slice();else if(human.sprint<=0){human.dashDir=null;game.classList.remove('speed')}
 if(len(v)>.02&&!human.pending&&human.mode!=='strike')npcMove(human,v,human.sprint>0?6.6:4.08*analogSpeed,dt);
 if(keys.has('f')||keys.has(' '))humanAttack(trg);
 recordStat('distance',len(sub(human.p,from)));player.p=add(human.p,[0,1.65,0]);player.yaw=human.yaw;
 for(let n of npcs){n.alert=Math.max(0,n.alert-dt*.52);n.ear=false;n.walk=false;n.wtime+=dt;if(n.activity==='walk'||n.activity==='play'){let target=[n.home[0]+Math.sin(n.wtime*.48)*1.55,0,n.home[2]+Math.cos(n.wtime*.48)*1.55];if(len(sub(n.p,target))>.12)npcMove(n,sub(target,n.p),.65,dt)}}
 human.alert=Math.max(0,human.alert-dt*.5);human.ear=false;
 for(let b of enemyBugs)updateEnemy(b,dt);
 if(phase==='regular'){if(blood>=goal)finishHuman(false);else if(killedCount>=enemyBugs.length)beginBoss()}else if(swarmBoss?.dead)finishHuman(true);else if(bossBlood>=bossGoal)finishHuman(false)
}
function finishHuman(win){
 if(state!=='play')return;
 saveAttempt(win,win?'':'quota');let bug=swarmBoss||humanLastBug||enemyBugs.find(b=>!b.dead)||enemyBugs[0],tool=bug?.killedBy||'hand';if(win)totalBlood+=blood+bossBlood;
 transition={type:win?'humanClear':'humanLost',start:clock,pos:player.p.slice(),actor:human,actorYaw:human.yaw,tool,tauntIndex:Math.floor(rand(0,4)),cheerIndex:Math.floor(rand(0,3)),retortIndex:0,bug,side:1,phase:0};
 human.pending=null;human.mode='idle';human.walk=false;humanPoint.down=false;
 setState(win?'clearing':'dying');$('callout').classList.add('hidden');if(win){particleBurst('confetti',add(human.p,[0,2.2,0]),34);musicClear();cinematic(stageIndex===LEVEL_COUNT-1?'humanWin':'humanClear','allStopped','win')}else{sfx('loss')}
}
function animateHumanCut(dt){
 let tr=transition,age=clock-tr.start;player.p=add(human.p,[0,1.65,0]);if(age>1.15)$('skipCut').classList.remove('hidden');
 for(let b of enemyBugs)if(b.dead)updateEnemy(b,dt);
 if(tr.type==='humanClear'){
  human.mode='cheer';human.cutPose='cheer';human.yaw=tr.actorYaw+Math.sin(age*3)*.11;
  if(age>1.10&&tr.phase<1){tr.phase=1;$('impact').classList.add('hidden');cutTalk('npcSpeech',cutLine('cheer'),t('you'))}
  if(age>3.55&&tr.phase<2){tr.phase=2;hideCutTalk()}
  if(age>4.2)closeCut()
 }else{
  let b=tr.bug,ear=victoryEar(tr);human.cutPose='taunted';human.alert=.9;human.ear=true;
  if(b){b.dead=false;b.mode='roam';enemyMove(b,ear,dt,8.4);b.yaw=aimYaw(b.p,earPos(human,1))}
  if(age>1.0&&tr.phase<1){tr.phase=1;cutTalk('mosqSpeech',cutLine('taunt'),t('mosquitoName'));sfx('ear')}
  if(age>2.7&&tr.phase<2){tr.phase=2;hideCutTalk();cutTalk('npcSpeech',cutLine('retort'),t('you'))}
  if(age>4.25)closeCut()
 }
}
function humanHUD(){
 bossHUD();$('attemptTag').textContent=t('attempt').replace('{n}',attemptRecord?.number||1);$('attemptTag').dataset.compact='×'+(attemptRecord?.number||1);$('level').textContent=t('stage')+' '+String(stageIndex+1).padStart(2,'0')+' / '+String(LEVEL_COUNT).padStart(2,'0');$('venue').textContent=t(venue);$('killCount').textContent=killedCount+' / '+enemyBugs.length;
 let sec=Math.floor(elapsed);$('timer').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
 let biting=enemyBugs.some(b=>!b.dead&&b.mode==='bite'),rush=enemyBugs.some(b=>!b.dead&&b.mode==='bite'&&b.boost>0),urgent=(phase==='boss'?bossBlood/bossGoal:blood/goal)>.75;let status=urgent?'humanUrgent':rush?'boostedBug':biting?'humanBiting':'hunt';$('status').textContent=t(status);$('status').parentElement.classList.remove('guarded');$('status').parentElement.classList.toggle('danger',urgent);$('status').parentElement.classList.toggle('alert',biting&&!urgent);
 $('obj').textContent=t(rush?'boostedFeed':biting?'protect':phase==='boss'?'bossHunt':'huntHint');let n=nearestEnemy(),tool=HUMAN_TOOLS[humanTool];$('hint').classList.toggle('hidden',!n.b||n.d>tool.range||state!=='play');$('hintText').textContent=t(human.cd>0?'cooling':isTouch()?'swatTouch':'attackHint');$('humanToolStatus').textContent=t(tool.key+'Tool')+' · '+(tool.key==='water'?t('stunLabel'):t('damageLabel')+' '+(['racket','spray'].includes(tool.key)?2:1))+' · '+(humanAmmo[humanTool]===Infinity?'∞':humanAmmo[humanTool]);updateToolUI()
}
function humanMarkers(){
 let active=state==='play'||state==='paused';
 for(let n of npcs){let m=n.marker,p=project(add(headPos(n),[0,.8,0]));m.style.display=active&&p&&n.alert>.1?'flex':'none';if(p&&active&&n.alert>.1){m.querySelector('.marker-name').textContent=t('person')[n.id]+' !';placeMarker(m,p)}}
 for(let b of enemyBugs){let m=b.marker,p=project(add(b.p,[0,.38,0]));m.style.display=active&&!b.dead&&p?'flex':'none';if(!p||b.dead||!active)continue;let status=b.mode==='perfect'?'perfectShort':b.stun>0?'wet':b.boost>0?'boostedBug':b.mode==='bite'?'feeding':b.k.armor&&b.guardOff<=clock?'armored':'';
 m.querySelector('.marker-name').textContent=(b.boss?'★ ':'')+t(b.k.name)+(status?' · '+t(status):'');m.classList.toggle('attack',b.mode==='bite');m.classList.toggle('warning',b.stun>0);m.classList.toggle('perfect',b.mode==='perfect');m.classList.toggle('boosted',b.boost>0);m.classList.toggle('low-hp',b.hp/b.maxHp<=.4);m.classList.toggle('enraged',b.rage);m.querySelector('.marker-meter div').style.width=(b.hp/b.maxHp*100)+'%';m.querySelector('.bug-hp-number').textContent=b.hp+'/'+b.maxHp;placeMarker(m,p)}
 let p=project(add(headPos(human),[0,.60,0]));if(p){$('playerTag').style.left=p[0]+'px';$('playerTag').style.top=p[1]+'px'}
}
function humanRadar(){let w=180,h=122;radar.fillStyle='#e6e1c9';radar.fillRect(0,0,w,h);radar.strokeStyle='#babaa4';radar.strokeRect(4,4,w-8,h-8);let map=p=>[6+(p[0]+WORLD_X)/(2*WORLD_X)*(w-12),6+(p[2]+WORLD_Z)/(2*WORLD_Z)*(h-12)];function dotOn(p,c,r){let a=map(p);radar.beginPath();radar.fillStyle=c;radar.arc(a[0],a[1],r,0,TAU);radar.fill();radar.stroke()}for(let o of obstacles){let a=map([o[0]-o[2],0,o[1]-o[3]]),b=map([o[0]+o[2],0,o[1]+o[3]]);radar.fillStyle='#b1aea0';radar.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}for(let n of npcs)dotOn(n.p,'#8ab1a8',4);for(let b of enemyBugs)if(!b.dead)dotOn(b.p,b.mode==='perfect'||b.boost>0?'#a346e1':b.boss?'#ac4cbe':b.mode==='bite'?'#ff554b':b.stun>0?'#72c8e8':'#dc9c4f',b.boss?7:4.5);dotOn(human.p,'#ffee7e',5.5)}

changeVenue('living');translate();setState('menu');requestAnimationFrame(frame);
