// 顯示的清晰度。FINE：兩倍細的人物圖怎麼取樣：一格圖不是剛好一格螢幕（約 0.9 倍），普通的取樣會偏柔，走動時忽清忽糊。這裡用銳利一點的曲線（Catmull-Rom），再把輪廓外圈的淺邊、雜點收乾淨
export const FINE = `vec4 fine(sampler2D t, vec2 uv) {
  vec2 s = vec2(textureSize(t, 0)), p = uv * s, q = fwidth(p); float far = smoothstep(1.25, 1.9, max(q.x, q.y));      // 離很遠、縮得很小的時候，太銳利會閃，改回普通的
  vec2 i = floor(p - .5) + .5, f = p - i, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (i - 1.) / s, b = (i + w2 / w) / s, c = (i + 2.) / s;
  vec4 m = texture2D(t, vec2(b.x, b.y)), k = m * w.x * w.y + texture2D(t, vec2(b.x, a.y)) * w.x * w0.y + texture2D(t, vec2(a.x, b.y)) * w0.x * w.y + texture2D(t, vec2(c.x, b.y)) * w3.x * w.y + texture2D(t, vec2(b.x, c.y)) * w.x * w3.y; k /= w.x * w.y + w.x * (w0.y + w3.y) + w.y * (w0.x + w3.x);
  k = mix(clamp(k, 0., 1.), texture2D(t, uv), far);
  if (k.a > .02) { vec2 e = 1.6 / s, g = vec2(texture2D(t, uv + vec2(e.x, 0.)).a - texture2D(t, uv - vec2(e.x, 0.)).a, texture2D(t, uv + vec2(0., e.y)).a - texture2D(t, uv - vec2(0., e.y)).a); float r = smoothstep(.25, .6, length(g)); if (r > 0.) { vec4 n = texture2D(t, uv + normalize(g) * 3. / s); if (n.a > .9) { k.rgb = mix(k.rgb, texture2D(t, uv).rgb, r); float l = dot(k.rgb, vec3(.3, .6, .1)) + .001, m = dot(n.rgb, vec3(.3, .6, .1)) + .001; vec3 same = n.rgb * l / m; k.rgb = mix(k.rgb, l > m ? n.rgb : mix(k.rgb, same, .8 * smoothstep(.28, .5, l / m)), r); } } }      // 輪廓最外圈：比裡面亮的壓回裡面的顏色；深色的描邊不動；中間那種紅褐色的雜點，深淺不變、顏色跟著裡面走
  return k;
}
`;
// 螢幕比我們畫的還細的時候（上限 1440 高，顯示卡才跑得動），最後自己放大，不交給瀏覽器：瀏覽器放大會整片糊掉
export const GROW = `vec4 grow(sampler2D t, vec2 uv) {
  vec2 s = vec2(textureSize(t, 0)), p = uv * s, i = floor(p - .5) + .5, f = p - i, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (i - 1.) / s, b = (i + w2 / w) / s, c = (i + 2.) / s;
  vec3 m = texture2D(t, b).rgb, u = texture2D(t, vec2(b.x, a.y)).rgb, l = texture2D(t, vec2(a.x, b.y)).rgb, r = texture2D(t, vec2(c.x, b.y)).rgb, d = texture2D(t, vec2(b.x, c.y)).rgb, lo = min(m, min(min(u, d), min(l, r))), hi = max(m, max(max(u, d), max(l, r)));
  return vec4(clamp((m * w.x * w.y + u * w.x * w0.y + l * w0.x * w.y + r * w3.x * w.y + d * w.x * w3.y) / (w.x * w.y + w.x * (w0.y + w3.y) + w.y * (w0.x + w3.x)), lo, hi), 1.);
}
`;
