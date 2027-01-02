// 人物的顏色跟場景合在一起（兩倍細的人用）：照到身上的光是什麼顏色就帶一點那個顏色；太亮、太黑的地方往場景靠。衣服、頭髮本來的顏色不換
export const SETTLE = `vec3 settle(vec3 c, vec3 lit, vec3 own, vec4 k) {      // own：圖片原本的顏色；k：亮部從哪裡開始收、收到多亮為止、暗部墊多少、帶多少光的顏色
  const vec3 W = vec3(.3, .59, .11); vec3 t = lit / max(1e-3, max(lit.r, max(lit.g, lit.b))); t.g = min(t.g, mix(min(t.r, t.b), max(t.r, t.b), .6)); t /= max(.2, dot(t, W));      // 不讓光變成綠的：草地反光再綠，臉也不能發綠
  float cool = smoothstep(0., .12, t.b - t.r), dark = dot(own, W), amt = k.w * (1. - .7 * cool) * smoothstep(.03, .22, dark); amt = min(amt, .30 / max(.01, max(t.r, max(t.g, t.b)) - min(t.r, min(t.g, t.b))));      // 月光、洞穴的冷光少染一點，金髮才不會變灰；本來就深的不染，黑頭髮才不會變棕色；再橘的燈也有上限，銀色鎧甲還是銀色
  float e = dot(c, W), hi = max(c.r, max(c.g, c.b)), sat = (hi - min(c.r, min(c.g, c.b))) / max(hi, 1e-4); c *= max(vec3(.35), mix(vec3(1.), t, amt * (1. - .78 * smoothstep(.08, .32, sat))));      // 白、灰多染一點；本來就鮮明的顏色（頭髮、衣服）少染，紫的還是紫的
   c *= e / max(1e-4, dot(c, W)); float l = dot(c, W) + 1e-4, m = l < k.x ? l : k.x + (k.y - k.x) * (1. - exp((k.x - l) / (k.y - k.x))); c *= m / l;
  return c + mix(vec3(1.), clamp(own / max(dark, .004), 0., 2.5), .6) * k.z * exp(-l * 14.) * min(1., dot(lit, W) * 1.2);
}
`;
