// 側面的立體感（兩倍細的人、側面圖和戰鬥圖用）：像畫像素圖那樣分成受光、中間、背光、最暗四塊，不用漸層。只看身體輪廓往哪邊鼓，不看衣服花紋，所以不會在衣服中間切出奇怪的線
export const FACET = `uniform vec3 prof;                        // 臉在這一格的哪裡、多寬（用格子的幾成算）；x 是 0＝不是側面
vec2 facetUv(vec2 uv, vec2 s) { return prof.x > 0. ? (floor(uv * s) + .5) / s : uv; }      // 對齊像素，邊界才是一格一格的
vec3 facet(float q, vec2 c) {      // c：在這一格的哪裡。臉在圖裡的位置很固定，一塊柔邊的橢圓放輕就好（認膚色會在瀏海、眼睛邊留雜點）；頭髮、衣服照常分四塊
  float z = smoothstep(-.56, -.48, q), a = smoothstep(-.12, -.04, q), b = smoothstep(.40, .48, q), face = smoothstep(1.35, .65, length((c - prof.xy) / vec2(prof.z, .095)));
  return mix(mix(mix(mix(vec3(.45, .41, .53), vec3(.67, .60, .66), z), vec3(.86, .82, .84), face), mix(vec3(.88, .82, .82), vec3(.98, .96, .95), face), a), vec3(1.14, 1.09, .99), b);
}
`;
