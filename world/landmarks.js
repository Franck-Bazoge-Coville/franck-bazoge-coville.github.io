/* The fine work on each landmark: parts smaller than a block. Boxes are [u0, v0, h0, u1, v1, h1, colour, kind], in blocks from the landmark's own origin.
 * kind: 0 painted, 1 glowing, 2 only the side towards the camera (for pictures made of pixels). */
const SOLID = new Set();
/** The five stones by the head: the average face and eigenfaces 1, 3, 7 and 8, as the Java app computes them from its 139 training photos. 28 × 30 pixels, 16 greys. */
const STONES = [
  'eeeffffeeedddbaabccccccccccdeefffffeddcbbaa99bcccccdddddffffffeddcbbaaa889abbcdeeeeefffffeedccbba887789abcdeeefffffffedccbb98776789abbceeeffffffedccba9755566789abcdefffffffdcba98654556667889bceffffffeca87654455566677689bdeffffeda865444567776445578adefefedb86433445799974444589deeeedc9643333458aba85444579cdededc95323334679aa86444579cdddfec96434434568997555557accddeec96445544579986555568accddeeca7445666679987666667abbcdddc97445776679a87777667aabcdccb964346776689877875569abcdca97432346766898776544589abcba863211345557776653345689aba97522101244456655322356789a9863111000223455332112456678876421100001233322111245566686531000001122333210013556667553210001222334321001244566544321000122233432000023446654432210011223332100001334564333321011111222110000013455433332210110011100000000234533332321011000100001000112334444333212221000002220011122',
  '3211111123467767765555444444211101111235677765444333334321100000012468986533322223331000000001257766653322222222100000000257766666322222122210000000258988888753321111121000000136999aaaa975432211111100001348aabbbbaa86543211111100003479babcccbb96533211112110024679aabccccba8643211112221036679bbbcccbba9753211112221145679bbcdedccba97432112222124668bdceeffeecaa9532222322235678acbdffffecaaa6432124333356789abeffffeba997432123332356679abdeeffeca987432222222345679bbdedffeca886322211121245679bbceeefdba975322210000246679bbcdefecba97532221000024678acccdffecaa87642222000024689acddeffecaa97643221000134589abcefffeca9867532101112345799acefffecb97675432111112346779cefffecb97666433311122345678bdffecba866775444211223445689bddca998668754551122334345689aba98997788655512233443456889aa9888789986562233454445689999a877779ba77732334544456899999876679ba877',
  'fffffffeeddddeeeedeefffffeefffffffeecbccddeedcdeeffffffefffffeecbbbcddeeeddeeeffffeefffeddcbaacdddddddcdeefffeeeffeedcbbaabcdcccccabccdefeeefeeedcbaaabccbbbcba9aacdeeedeeedcba999abaabbcca999bcddddeeedba9878aabbbbcba8789bddeeeeeda98778aababbcb97657acdeeeefda87779bbbbbbbca76459bceefffda87789bbbccbbc965337bcdeffec97778accddcbbcb75436bcdfffda76668acdeedbacb853259bdeffc954568abceedb9aa952147acdfdb8544689abccba9887411369ccfda854678aaabba98776311358abfda865668ababba98765201358aafc9865567acbbbba9765201359cbeda7545579cccbbba864101359bbdc9753567abccbbb9763112358abdc9864568abbbccb9874223347aadc9755579bccbbbb998433334789eb8654568abccbbba98433344679c965333468abcccca96432223577b85432334589abbba8641100135696532222235788998642000002348532221001345787632000000113631111100023456542000000000142001220000244432000000010004211122100023332100000111000',
  '98555555544444456789abbcdeee97544444222333334678999bccdd864443211222333334677789bbcc965443212344555555666679abcc9654422246767887776556689bcc865442358999aaa9998655678abc75554469abaaa9888998655789ab6677679abb878776778997688aab778988aaa85565456579aa88abbb88abaaaa852233455579bca9bcbb89bcca98631235566579acbbbbcc9cdddb97532356677789bdca99bbbdeedb86643446789aababb8789abdeec976555446999abb88876789bceeb7434333257789bb76666678aacc72003222256556884345556768aa600023123686556622334455248960001322369755651322233301686100034568a977742322221100376200145568aa9874223432100047863236766799876432355310018aa8646897556777554445542158deca86678865688765557775437cffdb87678887899765568998768cffeba8667888898655567abb98adffdb99767889988534568acedcceffca87656677764223568adfffeefdb976544344431123568adffffedb9976443201111235568bdfffdddb9875433100001245667acfff',
  'ddeeddddcca865337aaaa9999aaaddddddccba7532112688999999aadddddcca98532100026788999999dcdcccba97531000005677898899ccccccbaa9632200004677898888ddcbbbba9a755665436677898888ddccb9889a78bccb979878898777dcbba8789a9ceffdb9bb87899777cccb9678a979bcba97bc96689778ccca867787456643226ba6478878bcca8777740111000028a6479878bbca7776510000000006a837998899a97777631101200027a826aa889998676775432441236ab836ab988887666787764554678bb846acb98887655566765654678ab846acbb898665555555444356899747acdcaa97764333333233469976668ceda987753211122222369767668bcba865432123213323479899778aba975431123563322359aabb978aba54234222467654458abcca778899322455334666655679bddb97766733456654455565447aceeba987564567897655556656befecaaa86555679abba97446779effdb99a8765578abcdcca65568aeffc989a8875689acdeffd85569bdffda7897765699adefffe95458bdfffb8887554789adefffea53359ceffd9765432'
];
const tone = (c) => pal[c].slice(0, 3), WOOD = tone(C.trunk), BEAM = tone(C.wood), IRON = rgb('39434C'), STEEL = tone(C.metal2), PALE = tone(C.metal), GILT = tone(C.gold), CREAM = tone(C.wall), LIT = rgb('FFD98A'), CYAN = rgb('A8F4FA');
const dim = (c, k) => c.map((x) => Math.min(255, x * k));
function detail(name, u, v, h, build) {
  const boxes = [], box = (u0, u1, v0, v1, h0, h1, c, kind = 0) => boxes.push([u0, v0, h0, u1, v1, h1, c, kind]);
  build(box); MODELS[name] = boxes; LIFE[name] = []; SOLID.add(name);
  grow(name, u, v, h, 1, 'FFFFFF', 0); LIFE[name][0][9] = 1; // out in the sun
}
/** A cloth hanging down the front of a wall, cut into two tails. */
function banner(box, x, v, top, w, long, c) {
  box(x - 0.3, x, v - w / 2 - 0.3, v + w / 2 + 0.3, top, top + 0.25, WOOD);
  box(x - 0.16, x, v - w / 2, v + w / 2, top - long, top, c); box(x - 0.2, x, v - w / 2, v + w / 2, top - 0.9, top - 0.55, GILT);
  box(x - 0.16, x, v - w / 2, v - w * 0.14, top - long - 0.7, top - long, c); box(x - 0.16, x, v + w * 0.14, v + w / 2, top - long - 0.7, top - long, c);
  box(x - 0.22, x, v - w * 0.18, v + w * 0.18, top - long * 0.62, top - long * 0.62 + w * 0.36, GILT);
}
function torch(box, x, v, h) { box(x - 0.6, x, v - 0.12, v + 0.12, h, h + 0.2, IRON); box(x - 0.7, x - 0.4, v - 0.15, v + 0.15, h, h + 0.9, WOOD); box(x - 0.8, x - 0.3, v - 0.25, v + 0.25, h + 0.9, h + 1.4, rgb('FFB454'), 1); box(x - 0.67, x - 0.43, v - 0.12, v + 0.12, h + 1.4, h + 1.8, rgb('FFE7A0'), 1); }

/* 1. the two towers and the bridge */
detail('bridge', BRIDGE.u, 0, 0, (box) => {
  const { h, a, b, gapA, gapB } = BRIDGE;
  for (const [v, c] of [[a - 2.5, tone(C.blue)], [b + 3.5, tone(C.green)]]) {
    for (const y of [-4.5, 3.9]) { box(-4.3, -4, v + y, v + y + 0.6, 5, h + 10, STEEL); for (let z = 8; z < h + 8; z += 3.5) box(-4.5, -4, v + y - 0.1, v + y + 0.7, z, z + 0.5, PALE); }
    box(-4.35, -4, v - 4.5, v + 4.5, h + 9.3, h + 10, dim(c, 0.75));
    for (const z of [9, 13, 17]) { box(-4.4, -4, v - 2.8, v + 2.8, z - 0.35, z, STEEL); box(-4.3, -4, v - 2.8, v + 2.8, z + 1, z + 1.25, STEEL); for (const y of [-1.3, 0, 1.3]) box(-4.2, -4, v + y - 0.1, v + y + 0.1, z, z + 1, IRON); }
    banner(box, -4, v, h + 8.4, 3.2, 6.6, c);
    for (let y = -5.5; y < 5.4; y += 2) { box(-5, -4.2, v + y, v + y + 1, h + 12, h + 12.9, dim(c, 1.12)); box(5, 5.9, v + y, v + y + 1, h + 12, h + 12.9, dim(c, 0.9)); }
    for (let x = -3; x < 5; x += 2) for (const y of [-5.5, 4.7]) box(x, x + 1, v + y, v + y + 0.8, h + 12, h + 12.9, c);
    box(-0.15, 0.15, v - 0.15, v + 0.15, h + 12, h + 18, WOOD); box(0, 0.1, v + 0.15, v + 3, h + 16, h + 17.8, dim(c, 1.15)); box(0, 0.1, v + 3, v + 3.7, h + 16.5, h + 17.8, dim(c, 1.15)); box(-0.3, 0.3, v - 0.3, v + 0.3, h + 18, h + 18.6, GILT);
  }
  for (const [v0, v1] of [[a + 2, gapA], [gapB + 1, b - 1]]) for (const x of [-2, 2.7]) { // the railing, on the parts that never move
    box(x, x + 0.25, v0, v1, h + 1.1, h + 1.35, BEAM); box(x, x + 0.25, v0, v1, h + 0.5, h + 0.65, BEAM);
    for (let v = v0; v <= v1; v += 1.45) box(x - 0.08, x + 0.33, v - 0.2, v + 0.2, h, h + 1.7, WOOD);
  }
  for (const v of [gapA - 1.5, gapB + 2.5]) { for (const z of [7, 11, 15]) box(-1.3, -1, v - 1.6, v + 1.6, z, z + 0.4, STEEL); for (let k = 0; k < 4; k++) box(-1.6 - k * 0.0, 2.4, v - 1.6 - k * 0.5, v + 1.6 + k * 0.5, h - 4 + k * 0.5, h - 3.5 + k * 0.5, STEEL); }
});

/* 2. the village: shutters, flower boxes, doors, and each house in its own colour */
HOMES.forEach(({ name, u: front, v, g, tall, roof }, i) => detail(`house${i}`, front + 4, v, g, (box) => {
  const c = tone(roof), dark = dim(c, 0.72), x = -4;
  for (let z = 3; z < tall - 1; z += 6) for (const y of [-2, 1]) {
    box(x - 0.12, x, y + 0.94, y + 1.06, z, z + 2, WOOD); box(x - 0.12, x, y, y + 2, z + 0.94, z + 1.06, WOOD);
    box(x - 0.2, x, y - 0.1, y + 2.1, z + 2, z + 2.22, WOOD); box(x - 0.25, x, y - 0.62, y - 0.06, z - 0.05, z + 2.05, c); box(x - 0.25, x, y + 2.06, y + 2.62, z - 0.05, z + 2.05, c);
    for (const s of [0.4, 0.9, 1.4]) { box(x - 0.29, x - 0.24, y - 0.56, y - 0.12, z + s, z + s + 0.12, dark); box(x - 0.29, x - 0.24, y + 2.12, y + 2.56, z + s, z + s + 0.12, dark); }
    if (z > 3) { box(x - 0.75, x, y - 0.05, y + 2.05, z - 0.55, z - 0.1, BEAM); for (let f = 0; f < 5; f++) { box(x - 0.6, x - 0.25, y + 0.08 + f * 0.4, y + 0.34 + f * 0.4, z - 0.1, z + 0.12 + (f % 2) * 0.14, rgb('5E9A55')); box(x - 0.62, x - 0.38, y + 0.1 + f * 0.4, y + 0.32 + f * 0.4, z + 0.12 + (f % 2) * 0.14, z + 0.34 + (f % 2) * 0.14, rgb(['E8685A', 'F4F1E4', 'F0BE55', 'E79AC0'][(f + i) % 4])); } }
  }
  box(x - 0.18, x, -0.3, 1.3, 1, 3.3, WOOD); box(x - 0.25, x, -0.12, 1.12, 1, 3.05, dark); box(x - 0.36, x, 0.8, 0.95, 1.9, 2.1, GILT); box(x - 0.28, x, 0.2, 0.8, 2.3, 2.8, LIT, 1);
  box(x - 1, x, -0.6, 1.6, 0.98, 1.25, tone(C.rock)); for (let k = 0; k < 3; k++) box(x - 1.3 + k * 0.4, x, -0.7, 1.7, 3.5 + k * 0.22, 3.72 + k * 0.22, k % 2 ? CREAM : c);
  for (let k = 0; k < 6; k++) { box(-5.25, -5, -4 + k, -2.9 + k, tall + 0.8 + k, tall + 2.05 + k, CREAM); box(-5.25, -5, 3.9 - k, 5 - k, tall + 0.8 + k, tall + 2.05 + k, CREAM); } // the pale edge of the roof
  box(-5.18, -5, 0, 1, tall + 2.1, tall + 3.5, LIT, 1); box(-5.28, -5, 0.44, 0.56, tall + 2.1, tall + 3.5, WOOD); box(-5.28, -5, -0.15, 1.15, tall + 1.9, tall + 2.1, WOOD); box(-5.28, -5, -0.15, 1.15, tall + 3.5, tall + 3.7, WOOD);
  box(-5.3, 5.9, 0.2, 0.8, tall + 7, tall + 7.3, dark); box(0.8, 3.2, 0.8, 3.2, tall + 8.6, tall + 9.1, dim(tone(C.brick), 0.75));
}));
detail('market', spot(2) - 13, MID + 11.5, ground(spot(2) - 13, MID + 11) + 1, (box) => {
  for (const x of [0, 3]) for (const y of [0, 5]) box(x, x + 0.3, y, y + 0.3, 0, 3.4, WOOD);
  box(0, 1.1, 0.2, 5.1, 0, 1.2, BEAM); box(-0.1, 1.2, 0, 5.3, 1.2, 1.4, dim(BEAM, 1.2));
  for (let k = 0; k < 6; k++) for (let s = 0; s < 3; s++) box(-0.7 + s * 1.4, 0.75 + s * 1.4, -0.35 + k, 0.65 + k, 3 + s * 0.35, 3.3 + s * 0.35, k % 2 ? CREAM : tone(C.red));
  for (let k = 0; k < 12; k++) box(0.1 + (k % 2) * 0.45, 0.45 + (k % 2) * 0.45, 0.4 + Math.floor(k / 2) * 0.8, 0.8 + Math.floor(k / 2) * 0.8, 1.4, 1.75, rgb(['E8685A', 'F0944D', '8CC45C'][Math.floor(k / 4)]));
});

/* 3. the head, and the stones with real eigenfaces */
detail('head', spot(3) + 4, MID, ground(spot(3) + 4, MID), (box) => {
  const s = tone(C.stone), d = tone(C.stone2), deep = dim(d, 0.62);
  for (const m of [-1, 1]) { const y = (a, b) => (m < 0 ? [0.5 - b, 0.5 - a] : [0.5 + a, 0.5 + b]);
    box(-9.3, -6, ...y(2, 6.6), 20.4, 21.1, dim(s, 1.08)); box(-8.6, -5, ...y(2.3, 6.4), 16.4, 17.2, s); // eyelids
    box(-9.9, -8, ...y(1.6, 7.6), 23, 23.7, d); box(-10.3, -9, ...y(0.6, 1.7), 10, 10.7, deep); // brow, nostril
    box(-9.35, -8.5, ...y(5.2, 7.4), 13.4, 14.2, dim(s, 1.1)); for (let k = 0; k < 4; k++) box(-8.9, -7.5, ...y(4.6 + k * 0.7, 5.1 + k * 0.7), 9 - k * 0.9, 12 - k * 0.7, deep); // cheek, lines cut in the stone
    for (let k = 0; k < 5; k++) box(-2.6 + k, -2 + k, ...y(9.4, 11.2), 9.6 - (k % 2), 12, GILT); // ear ring
  }
  box(-9.9, -7, -3.6, 4.6, 8, 8.8, dim(s, 1.1)); box(-9.7, -7, -3, 4, 5, 6, dim(s, 1.05)); box(-9.95, -8, -0.4, 1.4, 8.6, 9.2, s);
  for (let k = -9; k < 10; k += 2) box(-9.45 + Math.abs(k) ** 3 * 0.0045, -6, k, k + 1.5, 25, 26.4, k % 4 === 1 || k % 4 === -3 ? GILT : d); // a band round the forehead
  box(-9.8, -8, -0.4, 1.4, 24.6, 26.9, GILT); box(-9.95, -9, 0.05, 0.95, 25.2, 26.3, CYAN, 1);
  for (let k = 0; k < 26; k++) { const y = -8.5 + hash(k, 71) * 18, long = 2 + hash(k, 72) * 9, x = -9.15 + Math.abs(y - 0.5) ** 3 * 0.0045; if (Math.abs(y - 0.5) < 2) continue; for (let z = 0; z < long; z += 0.8) box(x - 0.2 - (z % 1.6) * 0.1, x + 0.3, y + Math.sin(z) * 0.2, y + 0.45 + Math.sin(z) * 0.2, 29 - z - 0.75, 29 - z, rgb(z % 1.6 ? '5F8F4E' : '4B7A45')); }
});
const SLABS = [['average face', 21, 28], ['eigenface 1', 23, 21], ['eigenface 3', 23, 35], ['eigenface 7', 30, 14.5], ['eigenface 8', 31, 40]].map(([name, du, v], i) => {
  const u = spot(3) - 54 + du, g = Math.max(ground(u, v), SEA) + 1;
  detail(`slab${i}`, u, v, g, (box) => {
    const s = tone(C.stone), px = 0.165, w = 28 * px, tall = 30 * px;
    box(-0.8, 1.6, -w / 2 - 1, w / 2 + 1, -2, 0.7, tone(C.stone2)); box(0, 1.2, -w / 2 - 0.5, w / 2 + 0.5, 0.7, tall + 1.7, s);
    box(-0.25, 0, -w / 2 - 0.5, -w / 2, 0.7, tall + 1.7, dim(s, 1.08)); box(-0.25, 0, w / 2, w / 2 + 0.5, 0.7, tall + 1.7, dim(s, 1.08)); box(-0.25, 0, -w / 2, w / 2, tall + 1.2, tall + 1.7, dim(s, 1.08)); box(-0.25, 0, -w / 2, w / 2, 0.7, 1.2, dim(s, 1.08));
    box(0.1, 1.1, -w / 2 + 0.6, w / 2 - 0.6, tall + 1.7, tall + 2.2, tone(C.stone2)); box(-0.4, 0.2, -0.4, 0.4, tall + 1.6, tall + 2.4, i ? CYAN : LIT, 1);
    [...STONES[i]].forEach((c, k) => { const x = k % 28, y = Math.floor(k / 28), q = parseInt(c, 16) / 15; box(-0.05, 0, -w / 2 + x * px, -w / 2 + (x + 1) * px, 1.2 + tall - (y + 1) * px, 1.2 + tall - y * px, [58 + q * 190, 44 + q * 178, 34 + q * 142], 2); });
  });
  return { name, u: u - 1, v, h: g + 8.3 };
});

/* 4. a chalet and the finish line */
{
  const u = PEAK.u - 31, v = MID + 13, g = ground(u, v);
  detail('chalet', u, v, g, (box) => {
    const snow = tone(C.snow);
    box(0, 7, -4, 4, -3, 1.4, tone(C.rock)); for (let k = 0; k < 6; k++) box(0, 7, -3.8, 3.8, 1.4 + k * 0.75, 2.05 + k * 0.75, k % 2 ? BEAM : dim(BEAM, 0.88)); box(0.1, 6.9, -3.7, 3.7, 1.4, 6, dim(BEAM, 0.6));
    for (let k = 0; k < 6; k++) { box(-1.4, 7.6, -5.2 + k * 0.87, 5.2 - k * 0.87, 5.9 + k * 0.6, 6.5 + k * 0.6, k ? dim(BEAM, 0.7) : WOOD); for (const m of [0, 1]) { const y = m ? 5.3 - (k + 1) * 0.87 : -5.3 + k * 0.87; box(-1.5, 7.7, y, y + 0.87, 6.5 + k * 0.6, 7 + k * 0.6, snow); } } box(-1.5, 7.7, -0.6, 0.6, 9.6, 10.1, snow);
    for (const y of [-2.9, 1.3]) { box(-0.1, 0, y, y + 1.6, 2.6, 4.2, LIT, 1); box(-0.2, 0, y + 0.74, y + 0.86, 2.6, 4.2, WOOD); box(-0.2, 0, y, y + 1.6, 3.34, 3.46, WOOD); box(-0.25, 0, y - 0.5, y - 0.05, 2.5, 4.3, tone(C.red)); box(-0.25, 0, y + 1.65, y + 2.1, 2.5, 4.3, tone(C.red)); }
    box(-0.15, 0, -0.75, 0.75, 1.4, 4, WOOD); box(-0.22, 0, -0.55, 0.55, 1.4, 3.8, tone(C.green)); box(-1.4, 0, -4.2, 4.2, 1.1, 1.4, BEAM); box(5, 6, 2, 3, 7, 11, tone(C.brick)); box(4.9, 6.1, 1.9, 3.1, 11, 11.4, snow);
    for (let k = 0; k < 4; k++) { box(-1, -0.85, -4 + k * 0.45, -3.8 + k * 0.45, 1.4, 4.2 - (k % 2) * 0.3, tone([C.blue, C.gold, C.red, C.violet][k])); }
  });
  shine(u - 1.5, v, g + 3.4, 5, WARM, 0.5, 7);
  const f = ground(runU(1), runV(1)) + 1;
  detail('finish', runU(1) - 2, runV(1), f, (box) => {
    for (const y of [-4.4, 4]) { box(0, 0.5, y, y + 0.5, -1, 6.6, tone(C.red)); for (let z = 1; z < 6; z += 1.6) box(-0.05, 0.55, y - 0.05, y + 0.55, z, z + 0.8, tone(C.snow)); }
    for (let x = 0; x < 16; x++) for (let z = 0; z < 3; z++) box(0.1, 0.4, -4 + x * 0.5, -3.5 + x * 0.5, 5 + z * 0.5, 5.5 + z * 0.5, (x + z) % 2 ? IRON : tone(C.snow)); box(0, 0.5, -4.4, 4.5, 6.5, 6.8, tone(C.red));
  });
}

/* 5. the fort */
detail('fort', spot(5), 0, 0, (box) => {
  [[15, 17, C.t1], [15, 26, C.t2], [15, 35, C.t3]].forEach(([n, v, c]) => { // each block stays easy to count: the frame only holds the corners
    const m = v + 0.5; box(-0.9, 5.9, m - 3.4, m + 3.4, 12, 12.35, IRON);
    for (const x of [-0.3, 5]) for (const y of [-2.8, 2.5]) box(x, x + 0.3, m + y, m + y + 0.3, 12, 12 + n, IRON);
    box(-0.5, 5.5, m - 3, m + 3, 12 + n, 12.6 + n, IRON); box(0.6, 4.4, m - 1.9, m + 1.9, 12.6 + n, 13.1 + n, dim(IRON, 1.4));
    box(2.3, 2.7, m - 0.2, m + 0.2, 13.1 + n, 16 + n, IRON); box(2.1, 2.9, m - 0.4, m + 0.4, 16 + n, 16.8 + n, tone(c), 1);
  });
  const x = -9;
  for (const [y, c] of [[14.5, C.violet], [39.5, C.violet]]) banner(box, x, y, 12.6, 3, 6, tone(c));
  for (let y = MID - 2.6; y < MID + 4; y += 1.1) box(x + 1, x + 1.25, y, y + 0.25, 10.4, 14, IRON); box(x + 0.95, x + 1.3, MID - 3, MID + 4, 11.4, 11.7, IRON); // the raised gate
  for (const y of [MID - 4.6, MID + 5.6]) { torch(box, x, y, 10); box(x - 0.5, x, y - 0.9, y + 0.9, 7, 7.5, IRON); }
  for (let y = 9; y < V - 9; y += 3) if (Math.abs(y - MID) > 6) box(x - 0.25, x, y, y + 0.5, 6, 13.6, dim(IRON, 1.15));
  for (const y of [8.5, V - 8.5]) { for (let k = -2.5; k < 2.6; k += 1.7) box(x - 1.6, x - 0.8, y + k - 0.5, y + k + 0.5, 20, 21, IRON); box(x + 0.9, x + 1.1, y - 0.1, y + 0.1, 20, 25, WOOD); box(x + 1, x + 1.08, y + 0.1, y + 2.8, 23, 24.8, tone(C.violet)); }
});

/* 6. the crates, each with a picture of what is inside */
const ICONS = { // CI/CD: go round again · infrastructure: servers · security: a lock · code: brackets · languages: speech
  'CI/CD': ['..#####..', '.#.....#.', '#.......#', '#......##', '#.....###', '#........', '#.......#', '.#.....#.', '..#####..'], Infrastructure: ['#########', '#.#.....#', '#########', '.........', '#########', '#.#.....#', '#########', '....#....', '..#####..'],
  Security: ['...###...', '..#...#..', '..#...#..', '.#######.', '.#######.', '.###.###.', '.###.###.', '.#######.', '.#######.'], Code: ['.........', '..#...#..', '.#...#.#.', '#....#..#', '#...#...#', '#..#....#', '.#.#...#.', '..#...#..', '.........'],
  Languages: ['.#######.', '#.......#', '#.##.##.#', '#.......#', '#.#####.#', '#.......#', '.#######.', '..##.....', '.##......'],
};
const CRATES = [[-2, 14, C.gold, 'CI/CD'], [5, 20, C.blue, 'Infrastructure'], [1, 27, C.red, 'Security'], [6, 34, C.green, 'Code'], [-3, 40, C.violet, 'Languages']].map(([d, v, c, name], i) => {
  const s = i === 2 ? 4 : 3, u = spot(6) + d, g = ground(u, v) - s * 2; // the crate itself is not part of the ground's height yet when it is placed
  const base = (() => { for (let z = H - 1; z > 0; z--) if (at(u, v, z)) return z + 1; return g; })() - s * 2 - 1;
  detail(`crate${i}`, u, v + 0.5, base, (box) => {
    const x = -s, w = s + 0.5, t = s * 2 + 1, e = 0.7, col = tone(c);
    for (const m of [-1, 1]) for (const z of [1.2, t - e]) { const y = m < 0 ? [-w - 0.12, -w + 1.5] : [w - 1.5, w + 0.12]; box(x - 0.2, x, ...y, z, z + e, GILT); box(x - 0.2, x, m < 0 ? -w - 0.12 : w - e, m < 0 ? -w + e : w + 0.12, z > 2 ? z - 0.8 : z, z > 2 ? z : z + 1.5, GILT); }
    const px = s === 4 ? 0.46 : 0.38, z0 = s + 0.7 + 4.5 * px;
    box(x - 0.18, x, -5.7 * px, 5.7 * px, z0 - 10.2 * px, z0 + 1.2 * px, dim(col, 0.38)); box(x - 0.24, x, -5.7 * px, 5.7 * px, z0 + 1.2 * px, z0 + 1.6 * px, GILT); box(x - 0.24, x, -5.7 * px, 5.7 * px, z0 - 10.6 * px, z0 - 10.2 * px, GILT);
    ICONS[name].forEach((row, r) => [...row].forEach((p, k) => { if (p === '#') box(x - 0.3, x - 0.1, (k - 4.5) * px, (k - 3.5) * px, z0 - (r + 1) * px, z0 - r * px, LIT, 1); }));
    box(x + 0.3, s + 0.7, -w + 0.4, w - 0.4, t, t + 0.3, dim(col, 0.8)); for (const y of [-w * 0.55, w * 0.55]) box(x - 0.1, s + 1.1, y - 0.3, y + 0.3, t, t + 0.45, WOOD);
  });
  return { name, u: u - s, v: v + 0.5, h: base + s * 2 + 3 };
});

/* 7. the gate */
detail('gate', spot(7) + 2, MID + 0.5, ground(spot(7) - 12, MID), (box) => {
  const r = 13, h = GATE.h - ground(spot(7) - 12, MID) + 0.5;
  for (let k = 0; k < 48; k++) { const t = (k / 48) * Math.PI * 2, y = Math.cos(t), z = Math.sin(t), long = k % 4 === 0;
    if (long) box(-0.5, 0, y * r - 0.75, y * r + 0.75, h + z * r - 0.75, h + z * r + 0.75, IRON);
    box(long ? -0.62 : -0.2, 0, y * r - (long ? 0.36 : 0.16), y * r + (long ? 0.36 : 0.16), h + z * r - (long ? 0.36 : 0.16), h + z * r + (long ? 0.36 : 0.16), CYAN, 1);
  }
  for (let k = 0; k < 8; k++) { const t = ((k + 0.5) / 8) * Math.PI * 2, y = Math.cos(t), z = Math.sin(t); for (let j = 0; j < 3; j++) { const q = r + 2 + j * 0.9, w = 1.7 - j * 0.45; box(0.3 + j * 0.4, 4.7 - j * 0.4, y * q - w, y * q + w, h + z * q - w, h + z * q + w, j === 1 ? STEEL : PALE); } } // eight heavy claws hold the ring
  for (const m of [-1, 1]) { for (let j = 0; j < 5; j++) box(-6 + j * 0.8, 2 + j * 0.4, m * 11 - 1.6 + j * 0.2, m * 11 + 1.6 - j * 0.2, h - r - 2.6 + j * 1.2, h - r - 1.4 + j * 1.2, j % 2 ? STEEL : PALE); box(-6.1, -5.9, m * 11 - 0.3, m * 11 + 0.3, h - r - 1.8, h - r - 0.9, CYAN, 1); }
  for (let y = -8; y < 8; y += 2.3) box(-9.05, -8.9, y, y + 1.4, h - r - 3, h - r - 2.7, CYAN, 1);
});
