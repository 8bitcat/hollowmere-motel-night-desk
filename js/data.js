// Hollowmere – allt innehåll: reglerna, nätterna, berättelsen, sluten, namnen, utrustningen och «Fler spel».
// All text är par [engelska, svenska].

// ---------- nattens regler ----------
// Varje regel har en «gåta» som syns på gästen eller i papperen. En gäst som bryter mot en regel är inte människa
// och ska få «Fullt». short = raden på regelbladet, how = förklaringen när regeln är ny.
export const RULES = {
  booking: { short: ['Only guests with a booking.', 'Bara gäster med bokning.'], how: ['The name on the ID must be in tonight\'s booking ledger – spelled exactly the same.', 'Namnet på legitimationen ska stå i kvällens bokningsliggare – stavat exakt likadant.'] },
  fingers: { short: ['Five fingers on each hand.', 'Fem fingrar på varje hand.'], how: ['Count the fingers on the hand resting on the desk.', 'Räkna fingrarna på handen som vilar på disken.'] },
  photo: { short: ['The face must match the ID photo.', 'Ansiktet ska stämma med fotot.'], how: ['Hair and eyes in the photo must be the same as on the guest.', 'Hår och ögon på fotot ska vara som på gästen.'] },
  drip: { short: ['Nothing that drips lake water.', 'Inget som droppar sjövatten.'], how: ['Rain stops at the door. Lake water keeps dripping from the sleeves.', 'Regnet stannar vid dörren. Sjövatten fortsätter droppa från ärmarna.'] },
  shadow: { short: ['Everyone casts a shadow.', 'Alla har en skugga.'], how: ['Turn on your lamp and look at the wall behind the guest.', 'Tänd lampan och titta på väggen bakom gästen.'] },
  room6: { short: ['No one gets room 6.', 'Ingen får rum 6.'], how: ['Room 6 is not for rent. Whoever asks for it is not a guest.', 'Rum 6 hyrs inte ut. Den som frågar efter det är ingen gäst.'] },
  expiry: { short: ['The ID must still be valid.', 'Legitimationen ska vara giltig.'], how: ['Compare the expiry year with tonight\'s date in the ledger.', 'Jämför året den gäller till med kvällens datum i liggaren.'] },
  blink: { short: ['Real eyes blink.', 'Riktiga ögon blinkar.'], how: ['Watch the guest for a moment. People blink every few seconds.', 'Titta på gästen en stund. Människor blinkar med några sekunders mellanrum.'] },
  reflection: { short: ['Everyone shows in the window.', 'Alla syns i fönstret.'], how: ['The dark window behind the desk shows a reflection of every living guest.', 'Det mörka fönstret bakom disken speglar varje levande gäst.'] },
  signature: { short: ['Signatures must match.', 'Namnteckningen ska stämma.'], how: ['The signature on the ID must look like the one in the booking ledger.', 'Namnteckningen på legitimationen ska se ut som den i liggaren.'] },
  weed: { short: ['No lake weed.', 'Inget sjögräs.'], how: ['Look for green strands of weed in the hair and on the collar.', 'Leta efter gröna trådar av sjögräs i håret och på kragen.'] },
  teeth: { short: ['Human teeth only.', 'Bara människotänder.'], how: ['Watch the mouth when the guest speaks. Too many sharp teeth means no.', 'Titta på munnen när gästen pratar. För många vassa tänder betyder nej.'] },
  height: { short: ['No one taller than the mark.', 'Ingen längre än märket.'], how: ['The brass mark on the door frame is as tall as any person gets.', 'Mässingsmärket på dörrkarmen är så långt som en människa kan bli.'] },
  breath: { short: ['Breath fogs in the cold.', 'Andedräkten syns i kylan.'], how: ['The heating is broken. Living guests breathe out small clouds.', 'Värmen är trasig. Levande gäster andas ut små moln.'] },
  glow: { short: ['Eyes do not glow in the dark.', 'Ögon lyser inte i mörkret.'], how: ['Turn your lamp off and look at the eyes.', 'Släck lampan och titta på ögonen.'] },
  bell: { short: ['Every guest rings the bell.', 'Alla gäster ringer på klockan.'], how: ['Listen. The ones from the lake just appear at the desk.', 'Lyssna. De från sjön står bara plötsligt vid disken.'] },
  born: { short: ['No one born before 1900.', 'Ingen född före 1900.'], how: ['Check the year of birth on the ID.', 'Kolla födelseåret på legitimationen.'] },
  camera: { short: ['No guest is already in the hallway.', 'Ingen gäst står redan i korridoren.'], how: ['Check the hallway camera. If the guest is already up there, the one at the desk is not.', 'Kolla korridorkameran. Står gästen redan där uppe är den vid disken något annat.'] },
  twoshadows: { short: ['Exactly one shadow.', 'Exakt en skugga.'], how: ['With the lamp on: two shadows means two of something.', 'Med lampan tänd: två skuggor betyder två av något.'] },
  // Sjöflygeln (1.1)
  ring: { short: ['No green rings.', 'Inga gröna ringar.'], how: ['Gold rings are fine. A ring gone green from lake water is not.', 'Guldringar går bra. En ring som blivit grön av sjövatten gör det inte.'] },
  stamp: { short: ['The ID has the county stamp.', 'Legitimationen har länets stämpel.'], how: ['Every real ID has a red round stamp in the corner of the photo.', 'Varje riktig legitimation har en röd rund stämpel i hörnet av fotot.'] },
  pupils: { short: ['Every eye has a pupil.', 'Varje öga har en pupill.'], how: ['Look into the eyes. Milk-white eyes with no dark dot are from the lake.', 'Titta i ögonen. Mjölkvita ögon utan mörk prick kommer från sjön.'] },
  echo: { short: ['No one repeats the last guest.', 'Ingen upprepar förra gästen.'], how: ['Remember what each guest says. An echo uses the words of the guest before.', 'Kom ihåg vad varje gäst säger. Ett eko använder förra gästens ord.'] },
  mirror: { short: ['No mirror writing.', 'Ingen spegelskrift.'], how: ['The name on the ID must read left to right, not back to front.', 'Namnet på legitimationen ska läsas från vänster, inte spegelvänt.'] },
  frost: { short: ['No frost on the fingers.', 'Ingen frost på fingrarna.'], how: ['Warm hands are pink. Fingertips white with frost have been under the ice.', 'Varma händer är rosa. Fingertoppar vita av frost har varit under isen.'] },
};
// i vilken ordning reglerna kommer (natt 1 har två). Sjöflygelns regler kommer natt 22–27.
export const RULE_NIGHT = { booking: 1, fingers: 1, photo: 2, drip: 3, shadow: 4, room6: 5, expiry: 6, blink: 7, reflection: 8, signature: 9, weed: 10, teeth: 11, height: 12, breath: 13, glow: 14, bell: 15, born: 16, camera: 17, twoshadows: 18, ring: 22, stamp: 23, pupils: 24, echo: 25, mirror: 26, frost: 27 };
export const FREE_NIGHTS = 7, LAST_NIGHT = 20, SECRET_NIGHT = 21;
// ---------- Sjöflygeln (utbyggnaden 1.1): nätterna 22–29 ----------
// Öppnar när natt 7 är klarad. Natt 22 är gratis att prova, 23–29 ingår i köpet «Sjöflygeln».
// Reglerna: de åtta första från huvudhuset + en ny sjöregel per natt; natt 28–29 tar tillbaka fyra svåra gamla.
export const LAKE_FIRST = 22, LAKE_LAST = 29, LAKE_FREE = 22;
export const isLake = (n) => n >= LAKE_FIRST && n <= LAKE_LAST;
const LAKE_EXTRA = { 28: ['reflection', 'teeth'], 29: ['glow', 'twoshadows'] };
const LAKE_BASE = ['booking', 'fingers', 'photo', 'drip', 'shadow', 'room6', 'expiry', 'blink'];
export const rulesFor = (n) => {
  if (isLake(n)) { const out = [...LAKE_BASE, ...Object.keys(RULE_NIGHT).filter((r) => RULE_NIGHT[r] >= LAKE_FIRST && RULE_NIGHT[r] <= n)]; for (let k = 28; k <= n; k++) out.push(...(LAKE_EXTRA[k] || [])); return out; }
  return Object.keys(RULE_NIGHT).filter((r) => RULE_NIGHT[r] <= Math.min(n, 18));
};
export const newRules = (n) => (isLake(n) && LAKE_EXTRA[n] ? [...LAKE_EXTRA[n]] : Object.keys(RULE_NIGHT).filter((r) => RULE_NIGHT[r] === n));
export const lakeNo = (n) => n - LAKE_FIRST + 1;   // Sjöflygelns natt 1–8
// gäster per natt och hur ofta en av dem inte är människa
export function nightPlan(n) {
  if (n === SECRET_NIGHT) return { guests: 9, odd: 0.5, drain: 1.2 };
  if (isLake(n)) { const k = n - LAKE_FIRST; return { guests: Math.min(11, 7 + Math.ceil(k / 2)), odd: Math.min(0.6, 0.42 + k * 0.025), drain: 1.15 + k * 0.05 }; }
  return { guests: Math.min(10, 4 + Math.ceil(n / 2)), odd: Math.min(0.55, 0.3 + n * 0.015), drain: 1 + Math.max(0, n - 12) * 0.05 };
}
export const NIGHT_DATE = (n) => n === SECRET_NIGHT ? ['31 OCT 1961', '31 OKT 1961'] : isLake(n) ? ['{0} DEC 1986', '{0} DEC 1986'] : ['{0} NOV 1986', '{0} NOV 1986'];
export const NIGHT_DAY = (n) => (isLake(n) ? n - 21 : n + 2); // dagen i datumet ovan ({0})
export const YEAR = 1986;

// ---------- berättelsen: en sida per natt, med en ny fråga på slutet ----------
export const STORY = {
  1: [['The night porter before you was called Edwin Marsh. He left his lamp, his coat and a note: «Follow the rules. All of them.»', 'Nattportiern före dig hette Edwin Marsh. Han lämnade kvar sin lampa, sin rock och en lapp: «Följ reglerna. Alla.»'], ['Why did he leave his coat?', 'Varför lämnade han kvar rocken?']],
  2: [['A guest you sent away stood at the edge of the lake until dawn. He never looked back at the motel.', 'En gäst du skickade bort stod vid sjökanten till gryningen. Han tittade aldrig tillbaka mot motellet.'], ['What was he waiting for?', 'Vad väntade han på?']],
  3: [['There are wet footprints on the stairs. They go down to the lake, but none come back.', 'Det finns våta fotspår i trappan. De går ner till sjön, men inga kommer tillbaka.'], ['Who walked down there?', 'Vem gick ner dit?']],
  4: [['In the drawer: Edwin\'s logbook. The last page says «Room 6 keeps calling. I will not answer.»', 'I lådan: Edwins loggbok. Sista sidan säger «Rum 6 ringer hela tiden. Jag svarar inte.»'], ['Who is in room 6?', 'Vem är i rum 6?']],
  5: [['The owner, Mrs Vale, phoned at noon: «Room 6 has been empty since 1961. Do not give anyone that key.»', 'Ägaren, fru Vale, ringde vid lunch: «Rum 6 har stått tomt sedan 1961. Ge ingen den nyckeln.»'], ['Then who keeps calling from it?', 'Vem ringer då därifrån?']],
  6: [['An old postcard behind the key board: the motel in summer, no fog at all. Written on the back: «Before the water came.»', 'Ett gammalt vykort bakom nyckeltavlan: motellet på sommaren, ingen dimma alls. På baksidan: «Innan vattnet kom.»'], ['What came out of the water?', 'Vad kom upp ur vattnet?']],
  7: [['At dawn the phone in room 6 rang one last time. It was Edwin\'s voice. «Don\'t let them take your coat too.»', 'Vid gryningen ringde telefonen i rum 6 en sista gång. Det var Edwins röst. «Låt dem inte ta din rock också.»'], ['Edwin is still in the motel. Where?', 'Edwin är kvar i motellet. Var?']],
  8: [['Edwin\'s coat is gone from the hook. Someone in the hallway was wearing it.', 'Edwins rock är borta från kroken. Någon i korridoren hade den på sig.'], ['Who wears a dead man\'s coat?', 'Vem bär en död mans rock?']],
  9: [['The ledger from 1961 is in the basement. Every page is signed in the same hand, even the guests\' names.', 'Liggaren från 1961 ligger i källaren. Varje sida är signerad med samma handstil, även gästernas namn.'], ['Who signed them all?', 'Vem skrev under allihop?']],
  10: [['The lake was a valley once. A village lay at the bottom, and the motel was its inn.', 'Sjön var en dal en gång. En by låg på botten, och motellet var dess värdshus.'], ['Did the villagers ever leave?', 'Flyttade byborna någonsin?']],
  11: [['A child guest drew you a picture: the motel under water, every window lit.', 'Ett gästbarn ritade en bild åt dig: motellet under vatten, alla fönster tända.'], ['Is the motel above the water, or under it?', 'Ligger motellet ovanför vattnet, eller under det?']],
  12: [['Mrs Vale finally came by in daylight. She would not step past the door frame.', 'Fru Vale kom äntligen förbi i dagsljus. Hon ville inte gå förbi dörrkarmen.'], ['What is she afraid of inside?', 'Vad är hon rädd för där inne?']],
  13: [['The radio found a station that does not exist. A weather report for 1961: «Heavy rain. The dam is holding.»', 'Radion hittade en station som inte finns. En väderrapport från 1961: «Kraftigt regn. Dammen håller.»'], ['Did it hold?', 'Höll den?']],
  14: [['In the dark, you saw your own eyes in the window. For a moment they were glowing too.', 'I mörkret såg du dina egna ögon i fönstret. Ett ögonblick lyste de också.'], ['How long can a porter stay human here?', 'Hur länge kan en portier vara människa här?']],
  15: [['Nobody rang the bell at 03:33, yet the bell moved by itself.', 'Ingen ringde på klockan 03.33, ändå rörde den sig av sig själv.'], ['Who is standing at your desk when you cannot see them?', 'Vem står vid din disk när du inte ser dem?']],
  16: [['A guest born in 1889 asked for «his old room». He knew the way without a key.', 'En gäst född 1889 frågade efter «sitt gamla rum». Han hittade dit utan nyckel.'], ['How many of the old guests never left?', 'Hur många av de gamla gästerna gick aldrig härifrån?']],
  17: [['On the camera, Edwin stood outside room 6 and waved at you. Then the picture went black.', 'På kameran stod Edwin utanför rum 6 och vinkade åt dig. Sedan blev bilden svart.'], ['Is he asking for help, or bait?', 'Ber han om hjälp, eller är det ett bete?']],
  18: [['Mrs Vale\'s confession, in a letter: «The dam broke because I opened it. I wanted the valley for my lake.»', 'Fru Vales bekännelse, i ett brev: «Dammen brast för att jag öppnade den. Jag ville ha dalen till min sjö.»'], ['What does the lake want back?', 'Vad vill sjön ha tillbaka?']],
  19: [['All keys hang on the board tonight, except one. The key to room 6 is gone.', 'Alla nycklar hänger på tavlan i natt, utom en. Nyckeln till rum 6 är borta.'], ['Who took it, and what will they open?', 'Vem tog den, och vad ska de öppna?']],
  20: [['The last night of your contract. The fog is thinner than ever.', 'Sista natten på ditt kontrakt. Dimman är tunnare än någonsin.'], ['How does it end?', 'Hur slutar det?']],
  21: [['31 October 1961. You are Margaret Vale, and the rain will not stop. The dam keeper wants an answer before dawn.', '31 oktober 1961. Du är Margaret Vale, och regnet slutar inte. Dammvakten vill ha ett svar före gryningen.'], ['What did she choose?', 'Vad valde hon?']],
  // Sjöflygeln
  22: [['Mrs Vale unlocked the Lake Wing, closed since 1961. Its doors open straight onto the ice, and its guests come from the water side.', 'Fru Vale låste upp Sjöflygeln, stängd sedan 1961. Dörrarna går rakt ut på isen, och gästerna kommer från sjösidan.'], ['Why open it now?', 'Varför öppna den nu?']],
  23: [['The Lake Wing ledger has a stamp on every page. Someone has been checking these guests long before you.', 'Sjöflygelns liggare har en stämpel på varje sida. Någon har granskat de här gästerna långt före dig.'], ['Who held the stamp?', 'Vem höll i stämpeln?']],
  24: [['A fisherman told you the lake has eyes in winter. «Pale ones. They look up through the ice.»', 'En fiskare berättade att sjön har ögon på vintern. «Bleka. De tittar upp genom isen.»'], ['What are they looking for?', 'Vad letar de efter?']],
  25: [['Every word spoken in the Lake Wing comes back an hour later from under the floor.', 'Varje ord som sägs i Sjöflygeln kommer tillbaka en timme senare under golvet.'], ['Who is listening down there?', 'Vem lyssnar där nere?']],
  26: [['The window in the Lake Wing shows the motel the wrong way round. In it, the porter at the desk is not you.', 'Fönstret i Sjöflygeln visar motellet spegelvänt. Där inne är portiern vid disken inte du.'], ['Who is sitting at the other desk?', 'Vem sitter vid den andra disken?']],
  27: [['The ice is thickest around room 6 of the Lake Wing. Under it, a light is on.', 'Isen är tjockast runt Sjöflygelns rum 6. Under den lyser en lampa.'], ['Who lives in the drowned room?', 'Vem bor i det drunknade rummet?']],
  28: [['Edwin\'s handwriting appears in the Lake Wing ledger: «They are learning. They know every rule now.»', 'Edwins handstil dyker upp i Sjöflygelns liggare: «De lär sig. Nu kan de alla regler.»'], ['How do you stop something that learns?', 'Hur stoppar man något som lär sig?']],
  29: [['At dawn the ice cracked from shore to shore. The Lake Wing is quiet, and on the desk lies a key that was never made.', 'I gryningen sprack isen från strand till strand. Sjöflygeln är tyst, och på disken ligger en nyckel som aldrig tillverkats.'], ['What does the key open?', 'Vad öppnar nyckeln?']],
};

// ---------- Sjöregistret: en varelse per regel, låses upp första gången man avslöjar den ----------
export const REGISTER = {
  booking: ['The Unbooked', 'Den obokade'], fingers: ['The Sixth Finger', 'Sjätte fingret'], photo: ['The Borrowed Face', 'Det lånade ansiktet'],
  drip: ['The Drowned Guest', 'Den drunknade gästen'], shadow: ['The Shadowless', 'Den skugglösa'], room6: ['The Tenant of Six', 'Hyresgästen i sexan'],
  expiry: ['The Expired', 'Den utgångna'], blink: ['The Starer', 'Stirraren'], reflection: ['The Unreflected', 'Den ospeglade'],
  signature: ['The Forger', 'Förfalskaren'], weed: ['The Reed Walker', 'Vassvandraren'], teeth: ['The Smiler', 'Leendet'],
  height: ['The Tall Man', 'Den långe'], breath: ['The Breathless', 'Den andlösa'], glow: ['The Lantern Eyes', 'Lyktögat'],
  bell: ['The Silent Arrival', 'Den tysta ankomsten'], born: ['The Old Guest', 'Den gamla gästen'], camera: ['The Double', 'Dubbelgångaren'],
  twoshadows: ['The Two-in-One', 'Två i en'], ring: ['The Lake Bride', 'Sjöns brud'], stamp: ['The Unstamped', 'Den ostämplade'],
  pupils: ['The Milk-Eyed', 'Mjölkögat'], echo: ['The Echo', 'Ekot'], mirror: ['The Mirror Clerk', 'Spegelskrivaren'], frost: ['The Frozen Hand', 'Den frusna handen'],
};
export const REGISTER_ORDER = Object.keys(RULE_NIGHT);

// ---------- Hittegodset: tolv saker som hittas vid gryningen. Hela samlingen ger Sjöklockan + 300 i lön ----------
// art: 10×10 pixlar. o = sakens färg, d = mörkare, # = kontur, w = ljus
export const LOST = {
  watch: { name: ['Stopped pocket watch', 'Stannat fickur'], what: ['It stopped at 03:33.', 'Det stannade 03.33.'], col: '#d8b15a', art: ['...##.....', '..#ww#....', '.#oooo#...', '#oowooo#..', '#oowddo#..', '#oooooo#..', '.#oooo#...', '..####....', '..........', '..........'] },
  glove: { name: ['Edwin\'s glove', 'Edwins handske'], what: ['Still warm inside.', 'Fortfarande varm inuti.'], col: '#6a4a3a', art: ['.#.#.#....', '#o#o#o#...', '#o#o#o#.#.', '#oooooo#o#', '#oooooooo#', '#ooooooo#.', '.#oooooo#.', '.#dddddd#.', '.########.', '..........'] },
  postcard: { name: ['Postcard from 1961', 'Vykort från 1961'], what: ['«Wish you were here.» No name.', '«Önskar att du var här.» Inget namn.'], col: '#e6dcc0', art: ['##########', '#oooooooo#', '#o#####oo#', '#o#ddd#oo#', '#o#####oo#', '#oooo#oo##', '#ooooooooo', '##########', '..........', '..........'] },
  drawing: { name: ['A child\'s drawing', 'En barnteckning'], what: ['The motel, under water.', 'Motellet, under vatten.'], col: '#7fb0c4', art: ['##########', '#oooooooo#', '#oo####oo#', '#oo#ww#oo#', '#oo####oo#', '#dddddddd#', '#dddddddd#', '##########', '..........', '..........'] },
  float: { name: ['Fishing float', 'Flöte'], what: ['Red and white, from the old pier.', 'Rött och vitt, från gamla bryggan.'], col: '#c8483c', art: ['....#.....', '....#.....', '...###....', '..#ooo#...', '..#ooo#...', '..#www#...', '..#www#...', '...###....', '....#.....', '..........'] },
  ring: { name: ['Wedding ring', 'Vigselring'], what: ['Engraved «M.V. 1958».', 'Graverad «M.V. 1958».'], col: '#e2c25a', art: ['..........', '...####...', '..#oooo#..', '.#oo##oo#.', '.#o#..#o#.', '.#oo##oo#.', '..#oooo#..', '...####...', '..........', '..........'] },
  jar: { name: ['Jar of lake water', 'Burk med sjövatten'], what: ['Something small swims in it.', 'Något litet simmar i den.'], col: '#3d7f7a', art: ['..######..', '..#dddd#..', '.#wwwwww#.', '.#oooooo#.', '.#oowooo#.', '.#oooooo#.', '.#oooooo#.', '.########.', '..........', '..........'] },
  ticket: { name: ['Dam opening ticket', 'Biljett till dammens invigning'], what: ['1958. Seat 6.', '1958. Plats 6.'], col: '#d9c46a', art: ['..........', '##########', '#oooo#ooo#', '#o##o#ooo#', '#oooo#o#o#', '#o##o#ooo#', '#oooo#ooo#', '##########', '..........', '..........'] },
  shell: { name: ['Mussel shell', 'Musselskal'], what: ['It hums when you hold it to your ear.', 'Det surrar när man håller det mot örat.'], col: '#5a6f8a', art: ['..........', '...####...', '..#oooo#..', '.#owoooo#.', '#oowooooo#', '#owoooooo#', '.#oooooo#.', '..######..', '..........', '..........'] },
  bear: { name: ['Teddy bear', 'Nalle'], what: ['Its fur smells of fog.', 'Pälsen luktar dimma.'], col: '#a0704a', art: ['.##...##..', '#oo#.#oo#.', '#oo###oo#.', '.#oooooo#.', '.#o#oo#o#.', '.#oooooo#.', '.#oo##oo#.', '..#oooo#..', '..######..', '..........'] },
  film: { name: ['Reel of film', 'Filmrulle'], what: ['Home movies of a summer by a valley.', 'Hemfilm från en sommar i en dal.'], col: '#4a4a52', art: ['..######..', '.#oooooo#.', '#oo#oo#oo#', '#oooooooo#', '#oo#ww#oo#', '#oooooooo#', '#oo#oo#oo#', '.#oooooo#.', '..######..', '..........'] },
  umbrella: { name: ['Black umbrella', 'Svart paraply'], what: ['It is still dripping. It has not rained for days.', 'Det droppar fortfarande. Det har inte regnat på flera dagar.'], col: '#2e3a40', art: ['...####...', '.##oooo##.', '#oooooooo#', '##########', '....#.....', '....#.....', '....#.....', '....#..#..', '.....##...', '..........'] },
};
export const LOST_ORDER = Object.keys(LOST);
export const LOST_REWARD = 300;
// s7: arkivet – varje hittegodssak öppnar ett brev eller ett tidningsurklipp. I tidsordning berättar de om dammen,
// fru Vale och rum 6, och fortsätter efter natt 20 (Edwins sista sida). clip = tidningsurklipp, letter = brev.
export const ARCHIVE_ORDER = ['ticket', 'ring', 'film', 'postcard', 'drawing', 'watch', 'float', 'glove', 'jar', 'shell', 'bear', 'umbrella'];
export const ARCHIVE = {
  ticket: { kind: 'clip', date: ['Hollowmere Gazette, June 1958', 'Hollowmere Tidning, juni 1958'], text: ['THE DAM IS OPEN. «The valley will have light for a hundred years,» says the water company. Seat 6 in the front row stands empty.', 'DAMMEN ÄR INVIGD. «Dalen får ljus i hundra år», säger vattenbolaget. Plats 6 på första raden står tom.'] },
  ring: { kind: 'letter', date: ['Letter, August 1958', 'Brev, augusti 1958'], text: ['Dear M., the ring fits. The motel is ours now: eight rooms and a view of the whole valley. Room 6 has the best window. – A.', 'Kära M., ringen passar. Motellet är vårt nu: åtta rum och utsikt över hela dalen. Rum 6 har det bästa fönstret. /A.'] },
  film: { kind: 'clip', date: ['Hollowmere Gazette, March 1961', 'Hollowmere Tidning, mars 1961'], text: ['VALLEY TO BE FLOODED. The village must move by autumn: forty houses, a church and a school. «Nobody will be forced,» says the company.', 'DALEN SKA DÄMMAS UPP. Byn måste flytta före hösten: fyrtio hus, en kyrka och en skola. «Ingen kommer att tvingas», säger bolaget.'] },
  postcard: { kind: 'letter', date: ['Postcard, May 1961', 'Vykort, maj 1961'], text: ['Wish you were here. The company came with papers again. I said no. Room 6 is free if you want to come home. – M.', 'Önskar att du var här. Bolaget kom med papper igen. Jag sa nej. Rum 6 är ledigt om du vill komma hem. /M.'] },
  drawing: { kind: 'letter', date: ['A child\'s note, 1961', 'En barnlapp, 1961'], text: ['I drew the motel under the water so I don\'t forget where my room is. Room 6. Mum says we are not moving.', 'Jag ritade motellet under vattnet så att jag inte glömmer var mitt rum är. Rum 6. Mamma säger att vi inte flyttar.'] },
  watch: { kind: 'clip', date: ['Hollowmere Gazette, October 1961', 'Hollowmere Tidning, oktober 1961'], text: ['SLUICE OPENED IN THE NIGHT. The water came at 03:33. The motel\'s owner, Mrs Vale, had signed the papers the day before. Every room was said to be empty.', 'LUCKAN ÖPPNADES I NATT. Vattnet kom 03.33. Motellets ägare, fru Vale, hade skrivit under dagen före. Alla rum sades vara tomma.'] },
  float: { kind: 'letter', date: ['Edwin\'s notebook, 1979', 'Edwins anteckningar, 1979'], text: ['First night at the desk. The phone in room 6 rang at two. The line hissed like water. I did not answer.', 'Första natten vid disken. Telefonen i rum 6 ringde klockan två. Det brusade som vatten i luren. Jag svarade inte.'] },
  glove: { kind: 'letter', date: ['Edwin\'s notebook, 1980', 'Edwins anteckningar, 1980'], text: ['I answer now. She asks if the water is cold tonight. I tell her the lake is calm. I think it helps.', 'Nu svarar jag. Hon frågar om vattnet är kallt i natt. Jag säger att sjön är lugn. Jag tror att det hjälper.'] },
  jar: { kind: 'clip', date: ['Hollowmere Gazette, August 1990', 'Hollowmere Tidning, augusti 1990'], text: ['LAKE AT RECORD LOW. Divers see the old church tower. One of them says a light was on in a window by the shore.', 'SJÖN LÄGRE ÄN NÅGONSIN. Dykare ser det gamla kyrktornet. En av dem säger att det lyste i ett fönster vid stranden.'] },
  shell: { kind: 'letter', date: ['Edwin\'s notebook, 1999', 'Edwins anteckningar, 1999'], text: ['Mrs Vale came back today, very old. She hung a brass key on hook 6 and left without a word.', 'Fru Vale kom tillbaka i dag, mycket gammal. Hon hängde en mässingsnyckel på krok 6 och gick utan ett ord.'] },
  bear: { kind: 'letter', date: ['A letter from Mrs Vale, never sent', 'Ett brev från fru Vale, aldrig skickat'], text: ['I opened the sluice. They said the valley needed the light. I did not know the child was still in room 6. I kept the keys so nobody else would ever open it.', 'Jag öppnade luckan. De sa att dalen behövde ljuset. Jag visste inte att barnet fortfarande var i rum 6. Jag behöll nycklarna så att ingen annan skulle öppna.'] },
  umbrella: { kind: 'letter', date: ['Edwin\'s last page', 'Edwins sista sida'], text: ['Someone has to keep answering. If you are reading this, the desk is yours now. Be kind to room 6. – E.', 'Någon måste fortsätta svara. Läser du det här är disken din nu. Var snäll mot rum 6. /E.'] },
};

// ---------- dekor vid disken (kosmetika): klockor och tapeter ----------
// cost = lön, iap = ingår i köpet, prize = belöning för hela hittegodset
export const DECOR = {
  bell_brass: { kind: 'bell', name: ['Brass bell', 'Mässingsklocka'], cost: 0, c: ['#c8b45a', '#efe0a0', '#5e5124'] },
  bell_silver: { kind: 'bell', name: ['Silver bell', 'Silverklocka'], cost: 180, c: ['#b8c2c4', '#eef3f2', '#6a7476'] },
  bell_lake: { kind: 'bell', name: ['Lake bell', 'Sjöklocka'], prize: 'lost', c: ['#3d8f86', '#8fe0cf', '#1e4a46'] },
  bell_gold: { kind: 'bell', name: ['Gold bell', 'Guldklocka'], iap: 'keepsake', c: ['#f0c23a', '#fff0a0', '#9a6a10'] },
  wall_sage: { kind: 'wall', name: ['Old green', 'Gammalgrön'], cost: 0, c: ['#1d2826', '#26332f'] },
  wall_rose: { kind: 'wall', name: ['Faded rose', 'Blekt rosa'], cost: 150, c: ['#2e2226', '#3e2c31'] },
  wall_lake: { kind: 'wall', name: ['Lake blue', 'Sjöblå'], cost: 220, c: ['#17262e', '#1f3540'] },
  wall_velvet: { kind: 'wall', name: ['Red velvet', 'Röd sammet'], iap: 'keepsake', c: ['#2c1416', '#47201f'] },
};
export const DECOR_ORDER = ['bell_brass', 'bell_silver', 'bell_lake', 'bell_gold', 'wall_sage', 'wall_rose', 'wall_lake', 'wall_velvet'];

// ---------- dagens uppdrag: tre om dagen, 25 i lön var och 50 extra för alla tre ----------
export const MISSIONS = {
  refuse: { n: 3, t: ['Send away {0} guests that are not human', 'Skicka bort {0} gäster som inte är människor'] },
  keys: { n: 6, t: ['Give keys to {0} real guests', 'Ge nycklar till {0} riktiga gäster'] },
  perfect: { n: 1, t: ['Survive a night without a mistake', 'Klara en natt utan fel'] },
  lake: { n: 1, t: ['Survive a night in the Lake Wing', 'Klara en natt i Sjöflygeln'] },
  call: { n: 1, t: ['Answer the phone from room 6', 'Svara i telefonen från rum 6'] },
  daily: { n: 1, t: ['Meet today\'s guest', 'Möt dagens gäst'] },
  knock: { n: 1, t: ['Lock the doors in the right order', 'Lås dörrarna i rätt ordning'] },
  nights: { n: 2, t: ['Survive {0} nights', 'Klara {0} nätter'] },
};
export const MISSION_PAY = 25, MISSION_BONUS = 50;

// ---------- händelsen som lanserar Sjöflygeln (och App Store-händelsen med samma datum) ----------
// Under händelsen: ett Sjöflygel-uppdrag varje dag, dubbel lön i Sjöflygeln och en extra gåva om dagen.
export const EVENT = { id: 'sjoflygeln', from: '2026-12-20', to: '2027-01-17', name: ['Lake Wing Opening', 'Sjöflygeln öppnar'], text: ['Double wages in the Lake Wing, a Lake Wing task every day and an extra gift.', 'Dubbel lön i Sjöflygeln, ett uppdrag i Sjöflygeln varje dag och en extra gåva.'] };

// s6: stormnatten i februari (App Store-händelsen «Stormnatten», app/tools/asc-event.mjs storm – tiderna ska stämma)
export const STORM = { id: 'storm', from: '2027-02-06', to: '2027-02-20', name: ['Storm Night', 'Stormnatten'], text: ['The power is out. Your lamp is the only light, and the lightning shows the rest. Double wages on your first storm night each day.', 'Strömmen är borta. Lampan är det enda ljuset, och blixtarna visar resten. Dubbel lön för första stormnatten varje dag.'] };

// ---------- nyheter i versionen (visas en gång efter uppdateringen) ----------
export const WHATS_NEW = { v: '1.3', title: ['New at Hollowmere', 'Nytt på Hollowmere'], lines: [
  ['Endless shift: guests until three mistakes', 'Oändligt nattskift: gäster tills tre fel'],
  ['Renovate the rooms with your wages', 'Rusta rummen för lönen'],
  ['Guests you turn away show what they really are', 'Gäster du skickar bort visar vad de egentligen är'],
  ['A new leaderboard for the endless shift', 'En ny topplista för oändligt nattskift'],
] };
// det som sägs i telefonen från rum 6 (ett nytt meddelande per natt, inget om man låter bli att svara)
export const ROOM6 = [
  ['…is someone there? It\'s so wet in here.', '…är det någon där? Det är så blött här inne.'],
  ['Don\'t give the tall one a key. Please.', 'Ge inte den långa en nyckel. Snälla.'],
  ['I can hear the water in the walls.', 'Jag hör vattnet i väggarna.'],
  ['It\'s me. Edwin. Don\'t hang up.', 'Det är jag. Edwin. Lägg inte på.'],
  ['They wear our faces. Count their fingers.', 'De bär våra ansikten. Räkna fingrarna.'],
  ['Mrs Vale knows. Ask her about the dam.', 'Fru Vale vet. Fråga henne om dammen.'],
  ['There is a brass key under the desk. Keep it.', 'Det finns en mässingsnyckel under disken. Spara den.'],
  ['I tried to leave. The lake brought me back.', 'Jag försökte gå härifrån. Sjön tog tillbaka mig.'],
  ['The coat keeps you warm. They hate warm things.', 'Rocken håller dig varm. De hatar varma saker.'],
  ['Room 6 has a window to the bottom of the lake.', 'Rum 6 har ett fönster mot sjöns botten.'],
];

// ---------- sluten (natt 20 vid gryningen) ----------
export const ENDINGS = {
  stay: { name: ['The Night Porter', 'Nattportiern'], need: null, text: ['You stay at the desk until the sun comes up, and the next night, and the one after that. Hollowmere has a porter again. The lake is patient.', 'Du blir kvar vid disken tills solen går upp, och nästa natt, och natten därpå. Hollowmere har en portier igen. Sjön har tålamod.'] },
  room6: { name: ['Room 6', 'Rum 6'], need: null, text: ['You climb the stairs and open room 6. The window shows the bottom of the lake, and Edwin is standing in it. He smiles, and walks out past you. The door closes.', 'Du går upp och öppnar rum 6. Fönstret visar sjöns botten, och Edwin står i det. Han ler och går ut förbi dig. Dörren stängs.'] },
  key: { name: ['The Last Key', 'Den sista nyckeln'], need: 'calls', text: ['You lock room 6 with Edwin\'s brass key from the outside. The phone stops ringing. In the morning, Edwin walks in through the front door, dry, and asks for coffee.', 'Du låser rum 6 med Edwins mässingsnyckel utifrån. Telefonen slutar ringa. På morgonen kommer Edwin in genom ytterdörren, torr, och ber om kaffe.'] },
  fog: { name: ['The Fog Lifts', 'Dimman lättar'], need: 'perfect', text: ['You open every window to the lake. The fog rolls out over the water, and for the first time since 1961 you can see the far shore – and a village, waving.', 'Du öppnar alla fönster mot sjön. Dimman rullar ut över vattnet, och för första gången sedan 1961 syns andra stranden – och en by som vinkar.'] },
  leave: { name: ['Checkout', 'Utcheckning'], need: null, text: ['You hang every key back on the board and walk out into the morning. Behind you, the bell rings once. You do not turn around.', 'Du hänger tillbaka alla nycklar på tavlan och går ut i morgonen. Bakom dig ringer klockan en gång. Du vänder dig inte om.'] },
};
export const ENDING_ORDER = ['stay', 'room6', 'key', 'fog', 'leave'];
// s3: det dolda sjätte slutet (räknas inte bland de fem – köpet och Game Center säger «alla 5 slut»)
ENDINGS.line = { name: ['The Last Call', 'Sista samtalet'], need: 'kind', text: ['You lift the receiver at six and say: «I\'m here.» For the first time, the voice in room 6 says thank you. Then the line goes quiet on its own. When the sun comes up, room 6 is empty and dry, and the phone never rings again.', 'Du lyfter luren klockan sex och säger: «Jag är här.» För första gången säger rösten i rum 6 tack. Sedan tystnar linjen av sig själv. När solen går upp är rum 6 tomt och torrt, och telefonen ringer aldrig mer.'] };
export const BOOK_ENDINGS = [...ENDING_ORDER, 'line'];
// s3: svaren till rum 6 och vad rum 6 säger tillbaka (raden väljs efter hur många gånger svaret getts)
export const R6_KIND_NEED = 6;
export const R6_CHOICES = [
  ['kind', ['I\'m here. I\'m listening.', 'Jag är här. Jag lyssnar.']],
  ['ask', ['What happened here in 1961?', 'Vad hände här 1961?']],
  ['cold', ['This line is for guests.', 'Den här linjen är för gäster.']],
];
export const R6_REPLY = {
  kind: [
    ['…you\'re still there? Nobody stays on the line.', '…är du kvar? Ingen stannar kvar i luren.'],
    ['It\'s cold in here. Talk a little longer.', 'Det är kallt här inne. Prata lite till.'],
    ['I used to sit at that desk too. Before the water.', 'Jag satt också vid den disken. Före vattnet.'],
    ['If you hear knocking, it isn\'t me. I only call.', 'Hör du knackningar är det inte jag. Jag ringer bara.'],
    ['You know my voice now. Good. Keep it.', 'Nu känner du min röst. Bra. Behåll den.'],
    ['One more morning, and I think I can let go.', 'En morgon till, så tror jag att jag kan släppa taget.'],
  ],
  ask: [
    ['1961. They closed the sluice at night, while we slept.', '1961. De stängde luckan på natten, medan vi sov.'],
    ['The valley had a church, a school and forty houses. Now it has fish.', 'Dalen hade en kyrka, en skola och fyrtio hus. Nu har den fisk.'],
    ['Mrs Vale signed the papers. She kept the keys.', 'Fru Vale skrev under papperen. Hon behöll nycklarna.'],
    ['Edwin found my number in the old book. He called back every night.', 'Edwin hittade mitt nummer i den gamla boken. Han ringde tillbaka varje natt.'],
    ['Room 6 was the last room above the water.', 'Rum 6 var det sista rummet ovanför vattnet.'],
  ],
  cold: [
    ['…oh. Sorry. I\'ll call later.', '…åh. Förlåt. Jag ringer senare.'],
    ['Everyone hangs up. The lake doesn\'t.', 'Alla lägger på. Sjön gör det inte.'],
    ['Then I\'ll ring until morning.', 'Då ringer jag tills det blir morgon.'],
  ],
};
// nästa samtal börjar med en rad som minns det förra svaret
export const R6_AGAIN = {
  kind: ['It\'s me again. You picked up.', 'Det är jag igen. Du svarade.'],
  ask: ['You wanted to know more. Listen.', 'Du ville veta mer. Lyssna.'],
  cold: ['Please don\'t hang up this time.', 'Lägg inte på den här gången, snälla.'],
};

// ---------- gästerna ----------
export const FIRST = ['Agnes', 'Walter', 'Iris', 'Harold', 'Mabel', 'Otto', 'Ruth', 'Felix', 'Doris', 'Arthur', 'Nora', 'Leon', 'Edith', 'Victor', 'Clara', 'Ernest', 'Hazel', 'Stanley', 'Vera', 'Milo', 'Greta', 'Silas', 'June', 'Rupert', 'Alma', 'Bruno', 'Ines', 'Cyril', 'Lotte', 'Gideon', 'Pearl', 'Hugo'];
export const LAST = ['Hale', 'Brenner', 'Quist', 'Morrow', 'Lindqvist', 'Ashby', 'Pell', 'Torvald', 'Graves', 'Whitlock', 'Saar', 'Fenwick', 'Okafor', 'Rask', 'Delaney', 'Moss', 'Harlan', 'Voss', 'Kemp', 'Ostrander', 'Lund', 'Bishop', 'Crane', 'Nyberg'];
// en gäst som säger något när den ställer sig vid disken
export const HELLO = [
  ['Evening. I have a reservation.', 'God kväll. Jag har bokat.'], ['Terrible fog out there.', 'Hemsk dimma därute.'], ['Just one night, please.', 'Bara en natt, tack.'],
  ['Is the restaurant still open?', 'Är restaurangen fortfarande öppen?'], ['My car broke down by the lake.', 'Bilen gick sönder nere vid sjön.'], ['A quiet room, if you have one.', 'Ett tyst rum, om ni har.'],
  ['I drove all the way from the city.', 'Jag har kört hela vägen från stan.'], ['Do you take cash?', 'Tar ni kontanter?'], ['Sorry it\'s so late.', 'Förlåt att det är så sent.'],
  ['Is it always this cold here?', 'Är det alltid så här kallt här?'], ['I stayed here years ago.', 'Jag bodde här för många år sedan.'], ['The road signs are all gone.', 'Vägskyltarna är borta allihop.'],
];
export const HELLO6 = [
  ['I\'d like room 6, please. It\'s my room.', 'Jag vill ha rum 6, tack. Det är mitt rum.'], ['Room 6. I always stay in room 6.', 'Rum 6. Jag bor alltid i rum 6.'],
  ['Is room 6 free? Someone is waiting for me there.', 'Är rum 6 ledigt? Någon väntar på mig där.'],
];

// ---------- utrustningen (köps för lönen vid gryningen) ----------
export const GEAR = {
  battery: { cost: 90, icon: 'lamp', name: ['Stronger lamp', 'Starkare lampa'], what: ['One more bar of light every night.', 'Ett streck ljus till varje natt.'] },
  coffee: { cost: 60, icon: 'coffee', name: ['Coffee machine', 'Kaffebryggare'], what: ['Once a night: a cup brings back one bar of light.', 'En gång per natt: en kopp ger tillbaka ett streck ljus.'] },
  camera: { cost: 120, icon: 'camera', name: ['New camera', 'Ny kamera'], what: ['A sharper hallway camera: the knocks are shown twice.', 'Skarpare korridorkamera: knackningarna visas två gånger.'] },
  glass: { cost: 80, icon: 'glass', name: ['Magnifier', 'Förstoringsglas'], what: ['The ID photo and the guest\'s hand are shown larger.', 'Fotot på legitimationen och gästens hand visas större.'] },
  radio: { cost: 40, icon: 'radio', name: ['Old radio', 'Gammal radio'], what: ['Company through the night. The calls from room 6 come clearer.', 'Sällskap genom natten. Samtalen från rum 6 hörs tydligare.'] },
};
export const GEAR_ORDER = ['battery', 'coffee', 'glass', 'camera', 'radio'];

// ---------- s5: rummen rustas upp för lönen, ett i taget. Varje rum ger hyra efter varje klarad natt ----------
// Rum 6 kommer sist: dörren går att måla, men den är röd igen nästa morgon.
export const ROOM_RENT = 3;
// dagar innan nästa rum kan rustas (färgen torkar): index = hur många rum som är klara. De första går fort, det sista rummet dag 21.
export const ROOM_WAIT = [0, 1, 2, 3, 3, 4, 3, 4];
export const ROOMS = [
  { room: 1, cost: 60, name: ['New carpet', 'Ny matta'] },
  { room: 2, cost: 80, name: ['Fresh paint', 'Nymålat'] },
  { room: 3, cost: 100, name: ['A brass lamp', 'En mässingslampa'] },
  { room: 4, cost: 130, name: ['A radiator that works', 'Ett element som fungerar'] },
  { room: 5, cost: 160, name: ['A flower box', 'En blomlåda'] },
  { room: 7, cost: 200, name: ['A new mattress', 'En ny madrass'] },
  { room: 8, cost: 240, name: ['Curtains facing the lake', 'Gardiner mot sjön'] },
  { room: 6, cost: 300, name: ['Room 6. The door will not keep the paint.', 'Rum 6. Dörren vill inte behålla färgen.'] },
];

// ---------- inredningen (balansen 24 dec): åtta saker i varje rustat rum, fyra nivåer var ----------
// Priset följer ordningen rummen rustas i. Nivå 1–4 kostar 0,75–1,25 gånger rummets pris: en till knappt två nätters lön.
export const INRED = {
  bed: ['Bed', 'Säng'], curtain: ['Curtains', 'Gardiner'], lamp: ['Floor lamp', 'Golvlampa'], rug: ['Rug', 'Matta'],
  painting: ['Painting', 'Tavla'], radio: ['Bedside radio', 'Rumsradio'], plant: ['Potted plant', 'Krukväxt'], chair: ['Armchair', 'Fåtölj'],
};
export const INRED_ORDER = ['bed', 'curtain', 'lamp', 'rug', 'painting', 'radio', 'plant', 'chair'], INRED_MAX = 4;
const INRED_RUM = [30, 75, 100, 105, 110, 110, 115, 120], INRED_NIVA = [0.75, 0.95, 1.1, 1.25];
export const inredPris = (rumI, sakI, niva) => Math.round(INRED_RUM[rumI] * INRED_NIVA[niva - 1] * (0.9 + sakI * 0.03) / 5) * 5;

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Night', 'Quiet', 'Brass', 'Foggy', 'Lucky', 'Pale', 'Sleepy', 'Brave', 'Rainy', 'Late'];
export const NICK_B = ['Porter', 'Owl', 'Keeper', 'Lamp', 'Bellhop', 'Guest', 'Clerk', 'Moth', 'Lantern', 'Key'];

// Fler spel från 8bitcat: listan kommer från appar.8bitcat.io/flerspel (flerspel8.js). Det här är bara reserven utan
// nät och innan första hämtningen, och den har bara spel (inga appar). Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
];
