// 畫面上的文字全部放這裡；人物自己的台詞在人物檔（say、lines）。設定集的「全部文案」直接讀這張表。
KAO.TEXT = {
  title: '高家大亂鬥', sub: 'KAO FIGHTING', modes: ['雙人對打', '一個人玩（對電腦）'], titleHint: '上下選擇，Enter 決定',
  pick: '選擇角色', ready: '準備好了！', level: '電腦強度', levels: ['簡單', '普通', '困難'], start: 'Enter 開打', cpu: '電腦',
  soloHint: '← → 或 A D 選擇　　Enter 或 F 決定　　G 返回', duoHint: '1P：A D 選擇、 F 決定、 G 取消　　　2P：← → 選擇、 < 決定、 > 取消',
  place: '選擇場景', anyPlace: '隨機', home: '主場', homeOf: n => `${n}的主場`, homeUp: `力氣＋${Math.round((KAO.HOME.power - 1) * 100)}%、每回合開場多 ${KAO.HOME.energy} 氣`, noHome: '沒有人有加成', placeHint: '左右選擇，拳或 Enter 決定，腳返回',
  round: n => `第${'一二三四五'[n - 1] || n}回合`, fight: '開打！', ko: 'K.O.', time: '時間到',
  energy: '氣', energyFull: '下前下前＋拳或腳：大絕招', noEnergy: '氣不夠', gain: n => `氣＋${n}`, lose: n => `氣 －${n}`, combo: n => `${n} 連擊`,
  auto: '自動', radar: '雷達：閃開！', boost: `攻擊力＋${Math.round((KAO.BOOST - 1) * 100)}%`,
  win: name => `${name} 獲勝！`, draw: '平手！', after: ['再打一場', '重新選角', '回標題'],
  pause: '暫停', pauseMenu: ['繼續', '重新開始', '重新選角', '回標題'], ime: '按鍵被輸入法擋住了，請切換成英文輸入',
  keys: [['移動、跳、蹲', 'W A S D', '方向鍵'], ['拳／腳', 'F　G', '<　>（或數字鍵 1 2）'], ['防禦', '按住後退方向（蹲著也可以）', '同左'], ['絕招：下前＋拳', 'S　D　F（對手在右邊時）', '↓　←　<（對手在左邊時）']],
  skills: '出招表', skillHint: '「前」是對手那邊；方向一個接一個按，最後按拳或腳',
  keyHead: ['1P', '2P'], keyHeadSolo: ['用這組', '或用這組'],
};
