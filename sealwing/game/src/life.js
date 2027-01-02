// 人物的動作和材質（兩倍細的人用）
// 呼吸：站著的時候胸口以上慢慢起伏、肩膀跟著開一點點，腳和腰不動、頭不左右晃。sigh：吸了幾成的氣
export const BREATH = `uniform float sigh, base; 
`, INHALE = `#include <begin_vertex>
float up_ = smoothstep(.36, .66, (position.y - base) / 1.224); transformed.y += sigh * .016 * up_; transformed.x *= 1. + sigh * .012 * up_ * (1. - smoothstep(.66, .80, (position.y - base) / 1.224));`;
export const breathe = (t, go) => (.5 - .5 * Math.cos(t * 2.1)) * (1 - go);      // 三秒一口氣；起步時收掉

// 金屬：灰白、不帶顏色的地方當成鎧甲。金屬跟布的差別是明暗跳得快：畫好的深淺拉開，受光的弧面上有一道窄窄的亮光，背光那邊映著天色、轉成藍灰；一塊一塊的，不是漸層
export const METAL = `uniform float metal;
vec3 steel(vec3 c, vec3 own, float q, vec3 lit) {
  float hi = max(own.r, max(own.g, own.b)), lo = min(own.r, min(own.g, own.b)), k = metal * (1. - smoothstep(.20, .32, (hi - lo) / max(hi, .01))) * smoothstep(.06, .14, hi); vec3 t = lit / max(.01, max(lit.r, max(lit.g, lit.b)));
  float deep = mix(.66, 1.02, smoothstep(.30, .80, hi)), a = smoothstep(.20, .24, q) * (1. - smoothstep(.40, .44, q)), b = smoothstep(-.10, -.14, q), e = smoothstep(-.34, -.38, q);
  vec3 m = c * deep * mix(vec3(.94), vec3(.70, .76, .88), b) * mix(vec3(1.), vec3(.84, .86, .92), e); m = mix(m, max(m, dot(c, vec3(.34)) * 1.42 * mix(vec3(1.), t, .5)), a * smoothstep(.42, .62, hi)); return mix(c, m, k);
}
`;
