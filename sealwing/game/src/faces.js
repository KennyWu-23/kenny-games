// 對話頭像：名字 → 表情 → 圖。沒有頭像的人只顯示名字（原作的路人也沒有頭像）
import dCalm from '../assets/face/doulun_calm.webp'; import dStern from '../assets/face/doulun_stern.webp'; import dAnnoyed from '../assets/face/doulun_annoyed.webp'; import dShout from '../assets/face/doulun_shout.webp';
import pCalm from '../assets/face/patia_calm.webp'; import pSmile from '../assets/face/patia_smile.webp'; import pGrin from '../assets/face/patia_grin.webp'; import pShock from '../assets/face/patia_shock.webp'; import pShout from '../assets/face/patia_shout.webp'; import pWorry from '../assets/face/patia_worry.webp';
import aCalm from '../assets/face/alus_calm.webp'; import aTense from '../assets/face/alus_tense.webp';
import lCalm from '../assets/face/lady_calm.webp';
import cCalm from '../assets/face/claire_calm.webp'; import cWorry from '../assets/face/claire_worry.webp';
import oCalm from '../assets/face/oden_calm.webp'; import oSly from '../assets/face/oden_sly.webp';
import eCalm from '../assets/face/des_calm.webp'; import eStern from '../assets/face/des_stern.webp'; import kCalm from '../assets/face/kris_calm.webp'; import kSly from '../assets/face/kris_sly.webp';
import abCalm from '../assets/face/abbot_calm.webp'; import siCalm from '../assets/face/sis_calm.webp'; import snCalm from '../assets/face/sina_calm.webp';
export const FACES = { 迪斯伯特: { calm: eCalm, stern: eStern }, 克里斯: { calm: kCalm, sly: kSly }, 克蕾米歐: { calm: abCalm }, 西斯: { calm: siCalm }, 西娜: { calm: snCalm }, 多倫: { calm: dCalm, stern: dStern, annoyed: dAnnoyed, shout: dShout }, 派蒂亞: { calm: pCalm, smile: pSmile, grin: pGrin, shock: pShock, shout: pShout, worry: pWorry }, 阿路思: { calm: aCalm, tense: aTense }, 白髮女子: { calm: lCalm }, 克蕾亞: { calm: cCalm, worry: cWorry }, 奧登巴克: { calm: oCalm, sly: oSly } };
