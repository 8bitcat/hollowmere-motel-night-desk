// Ikonerna (omritningen dec 2026): föremål i färg med ljuset uppifrån vänster, och tecken (kryss, bock, pil) i knappens
// egen färg. Varje ikon centreras i 16×16. Grå version när knappen är avstängd.
import { mix, rgb } from './kit.js';
const F = { '#': '#17130f', B: '#d0b04e', b: '#f8e8a4', n: '#8a6a28', R: '#bc3a34', r: '#ea8266', q: '#74201f', W: '#f4f2dc', w: '#cbd0b6', v: '#8f9a88', G: '#569060', g: '#9ccc90', d: '#2f5a40',
  U: '#4c86a6', u: '#a0d2de', k: '#2a4e68', O: '#a06c40', o: '#d49a60', p: '#643f26', V: '#8f6cd8', x: '#cfbaff', S: '#92a2a2', s: '#d2dedb', t: '#586869', Y: '#ffe08a', c: '#e0b592', C: '#a87a5c' };
const SAK = {
  bell: '......##......|.....#bB#.....|......##......|....######....|..##bbBBBB##..|.#bbBBBBBBBn#.|.#bBBBBBBBnn#.|#bbBBBBBBBBnn#|#bBBBBBBBBBnn#|##############|#oOOOOOOOOOpp#|.############.',
  key: '..#####..|.#bbbBB#.|#bB###Bn#|#b#...#n#|#b#...#n#|#BB###Bn#|.#BBBBn#.|..##B##..|...#b#...|...#b###.|...#bBB#.|...#b##..|...#bBB#.|...#####.',
  lamp: '...####...|..#s..t#..|.########.|.#sSSSSt#.|.########.|.#BYYYYB#.|.#YYWWYY#.|.#YWWWWY#.|.#YYWWYY#.|.#BYYYYB#.|.########.|#sSSSSStt#|##########',
  uv: '...####...|..#s..t#..|.########.|.#sSSSSt#.|.########.|.#VxxxxV#.|.#xxWWxx#.|.#xWWWWx#.|.#xxWWxx#.|.#VxxxxV#.|.########.|#sSSSSStt#|##########',
  book: '..##########.|.#rRRRRRRRq#|.#rRBBBBRRq#|.#rRbBBBRRq#|.#rRRRRRRRq#|.#rRRBBRRRq#|.#rRRRRRRRq#|.#rRRRRRRRq#|.#rRRRRRRRq#|.#qqqqqqqqq#|.#WWWWWWWWw#|.#wwwwwwwww#|..#########.',
  gift: '...##....##...|..#rR#..#rR#..|..#Rq####Rq#..|.####rRRq####.|#gGGGrRRqGGGd#|#GGGGrRRqGGdd#|##############|.#gGGrRRqGGd#.|.#GGGrRRqGGd#.|.#GGGrRRqGGd#.|.#GGGrRRqGdd#.|.############.',
  shop: '....######....|...#oo##pp#...|..#o#....#p#..|.############.|.#oOOOOOOOOp#.|.#oOObBBnOOp#.|.#oOObBBnOOp#.|.#OOOOBnOOOp#.|.#OOOOOOOOOp#.|.#OOOOOOOOpp#.|.#pppppppppp#.|.############.',
  friends: '..###....###..|.#pOO#..#YYB#.|.#pcC#..#YcC#.|.#ccC#..#ccC#.|..###....###..|.#####..#####.|#gGGGd##uUUUk#|#gGGGd##UUUUk#|#GGGGd##UUUUk#|#GGGdd##UUUkk#|##############',
  gear: '.....###.....|.##..#s#..##.|.#s###S###S#.|..#sSSSSSS#..|..#SS###SS#..|###S#...#S###|#sSS#...#SSt#|###S#...#t###|..#SS###St#..|..#SSSSSSt#..|.#S###S###t#.|.##..#t#..##.|.....###.....',
  lock: '..######..|.#sSSSSt#.|.#s####t#.|.#s#..#t#.|##########|#bbBBBBBn#|#bBB##BBn#|#BBB##BBn#|#BBBB#BBn#|#BBBBBBnn#|##########',
  coffee: '...w...w.....|..w...w......|...w...w.....|.............|##########...|#WppppppW##..|#WWWWWWww#w#.|#WWWWWWwv#w#.|#WWWWWWwv##..|#WWWWWwwv#...|.#WWwwwv#....|..######.....',
  camera: '##############|#sSSSSSSSSSSt#|#S#########SS#|#S#dGGGGGd#RS#|#S#GggGGGG#SS#|#S#GgGGGGG#tS#|#S#dGGGGGd#tS#|#S#########SS#|#tttttttttttt#|##############|....#tttt#....|...########...',
  phone: '.############.|#rrRRRRRRRRRq#|#Rq########Rq#|####rRRRRq####|..#rRRRRRRq#..|.#rRR#WW#RRq#.|.#RR#WWWW#Rq#.|.#RRR#WW#RRq#.|.#qqqqqqqqqq#.|.############.',
  flame: '....##....|...#r#....|...#rR#...|..#rRR#...|.#rRRR##..|.#RRYRRR#.|#rRYYYRRR#|#RRYWYYRR#|#RYYWWYRq#|#RYYWWYRq#|.#RYYYRq#.|..#RRRq#..|...####...',
  star: '......#......|.....#b#.....|.....#b#.....|....#bBB#....|#####bBB#####|#bbbbBBBBBBn#|.#bBBBBBBBn#.|..#BBBBBBn#..|..#BBBBBBn#..|.#bBBn#BBBn#.|.#Bn##.##Bn#.|.##.......##.',
  moon: '....####...|..##bb#....|.#bbB#.....|.#bB#......|#bbB#......|#bBB#......|#bBBB#...##|#BBBBB###n#|.#BBBBBBBn#|.#BBBBBBn#.|..##nnn##..|....###....',
  sun: '......#......|..#...#...#..|...#..#..#...|....#####....|...#bbBBB#...|...#bBBBn#...|####BBBBn####|...#BBBnn#...|...#BBnnn#...|....#####....|...#..#..#...|..#...#...#..|......#......',
  music: '...########|...#WWWWWw#|...#W####w#|...#W#..#w#|...#W#..#w#|.###W#.##w#|#WWWW##www#|#WWWw##wwv#|.####..###.',
  sound: '....##...#...|...#s#....#..|####S#..#..#.|#sSSS#...#.#.|#sSSS#...#.#.|#SSSt#...#.#.|####t#..#..#.|...#t#....#..|....##...#...',
  waves: '..####....###.|.#uuuu#..#uuu#|#uUUUUU##uUUUU|#UUU##UUUUUU#k|#kk#..#kkkk#.#|..####....###.|.#uuuu#..#uuu#|#uUUUUU##uUUUU|#kUUkkUUUUUkkk|##############',
  door: '##########|#oOOOOOOp#|#O######p#|#O#oOOp#p#|#O#OOOp#p#|#O######p#|#OOOOObBp#|#O######p#|#O#oOOp#p#|#O#OOOp#p#|#O#pppp#p#|#O######p#|#pppppppp#|##########',
  tasks: '....####....|.###sSSt###.|.#o######p#.|.#OWWWWWWp#.|.#OGWvvvWp#.|.#OWWWWWWp#.|.#OGWvvvWp#.|.#OWWWWWWp#.|.#ORWvvWWp#.|.#OWWWWWwp#.|.#Owwwwwwp#.|.#pppppppp#.|.##########.',
  glass: '....#####....|..##uuuuu##..|.#uWWuuuUUU#.|.#uWuuuUUUU#.|#uWuuuUUUUUU#|#uuuuUUUUUUU#|.#uuUUUUUUU#.|.#uUUUUUUUU#.|..##UUUUU###.|....#####bB#.|.........#Bn#|..........#n#|...........##',
  radio: '.........#...|........#S#..|.......#S#...|#############|#oOOOOOOOOOp#|#O#####OYYO##|#O#S#S#O##Op#|#O##S##OYYOp#|#O#S#S#OOOOp#|#O#####ObBOp#|#OOOOOOOOOOp#|#ppppppppppp#|#############',
  globe: '....#####....|..##uuUUU##..|.#ugggUUUUU#.|.#gGGGgUUUU#.|#uGGGGUUGGUU#|#uUGGUUGGGGU#|#uUUGUUGGGdU#|#UUUGGUUGGdk#|.#UUGGGUGdk#.|.#UUUGdUUUk#.|..##UUUUk##..|....#####....',
  trophy: '..##########..|###bbBBBBBn###|#b#bBBBBBBn#n#|#b#bBBBBBBn#n#|.##bBBBBBBn##.|...#BBBBBn#...|....#BBBn#....|.....#Bn#.....|.....#Bn#.....|....######....|...#oOOOOp#...|...########...',
};
const TECKEN = {
  close: '##......##|###....###|.###..###.|..######..|...####...|...oooo...|..oooooo..|.ooo..ooo.|ooo....ooo|oo......oo',
  check: '..........##|.........###|........###.|##.....###..|###...ooo...|.###.ooo....|..ooooo.....|...ooo......|....o.......',
  play: '##........|####......|######....|########..|##########|oooooooooo|oooooooo..|oooooo....|oooo......|oo........',
  pause: '###..###|###..###|###..###|###..###|###..###|ooo..ooo|ooo..ooo|ooo..ooo|ooo..ooo|ooo..ooo',
  more: '#####.#####|#####.#####|#####.#####|ooooo.ooooo|ooooo.ooooo|...........|#####.#####|#####.#####|#####.#####|ooooo.ooooo|ooooo.ooooo',
  info: '...######...|..########..|.####..####.|.####..####.|.##########.|.###...####.|.oooo..oooo.|.oooo..oooo.|.ooo....ooo.|..oooooooo..|...oooooo...',
  back: '....##.....|...###.....|..####.....|.##########|###########|ooooooooooo|.oooooooooo|..oooo.....|...ooo.....|....oo.....',
  share: '.....##.....|....####....|...######...|.....##.....|.....##.....|##...##...##|##...##...##|oo...oo...oo|oo........oo|oo........oo|oooooooooooo|oooooooooooo',
};
export const finns = (n) => !!(SAK[n] || TECKEN[n]);
export function ritaIkon(k, name, col, fill, matt) {
  const sak = SAK[name], list = (sak || TECKEN[name]).split('|'), w = Math.max(...list.map((r) => r.length)), ox = Math.floor((16 - w) / 2), oy = Math.floor((16 - list.length) / 2);
  const grå = (c) => { const [r, g, b] = rgb(c), l = (r * 0.3 + g * 0.55 + b * 0.15) / 255; return mix('#1d2826', '#8fa294', Math.min(1, l * 1.05)); };
  const m = sak ? (c) => (F[c] ? (matt && c !== '#' ? grå(F[c]) : F[c]) : null) : (c) => (c === '#' ? col : c === 'o' ? mix(col, fill || '#1d2826', 0.3) : null);
  list.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = m(r[x]); if (c) { k.fillStyle = c; k.fillRect(ox + x, oy + y, 1, 1); } } });
}
