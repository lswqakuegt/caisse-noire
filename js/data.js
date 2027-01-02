// Données du jeu : raretés, armes, collections. Noms de skins et de caisses inventés.
// p : chance à chaque ouverture ; v : valeur par rapport au prix de la caisse, avant réglage final
const RAR = [
  { n: 'Militaire', c: '#4b69ff', p: .58, v: .58 },
  { n: 'Limitée', c: '#8847ff', p: .28, v: 1.05 },
  { n: 'Classifiée', c: '#d32ce6', p: .106, v: 1.8 },
  { n: 'Secrète', c: '#eb4b4b', p: .027, v: 3.7 },
  { n: 'Spécial rare', c: '#e4ae39', p: .007, v: 17 }
];
// deux garanties contre la malchance : Classifiée ou mieux, et couteau ou gants
const PITY = 15, OR9 = 150;
// usures tirées : part des tirages, début, fin
const FLOAT = [[.07, 0, .07], [.27, .07, .15], [.36, .15, .38], [.16, .38, .45], [.14, .45, 1]];
// réglage d'avant la V47, gardé pour rembourser la différence sur les objets déjà gagnés
const AVANT = { p: [.7992, .1598, .032, .0064, .0026], v: [.18, 1.1, 6.5, 36, 140], f: [[.03, 0, .07], [.24, .07, .15], [.33, .15, .38], [.24, .38, .45], [.16, .45, 1]] };
const WEAR = [
  { n: 'Factory New', s: 'FN', max: .07, m: 1.7 }, { n: 'Minimal Wear', s: 'MW', max: .15, m: 1.2 },
  { n: 'Field-Tested', s: 'FT', max: .38, m: .9 }, { n: 'Well-Worn', s: 'WW', max: .45, m: .78 },
  { n: 'Battle-Scarred', s: 'BS', max: 1.01, m: .65 }
];
const GUNS = { ak: 'AK-47', m4: 'M4A4', m4s: 'M4A1-S', awp: 'AWP', ssg: 'SSG 08', glock: 'Glock-18', usp: 'USP-S', deagle: 'Desert Eagle', mp9: 'MP9', mac: 'MAC-10', p90: 'P90', nova: 'Nova', famas: 'FAMAS', galil: 'Galil AR', sg553: 'SG 553', mp7: 'MP7', g3sg1: 'G3SG1', duals: 'Dual Berettas', negev: 'Negev', aug: 'AUG', ump: 'UMP-45', p250: 'P250', p2000: 'P2000', fiveseven: 'Five-SeveN', cz75: 'CZ75-Auto', r8: 'Révolver R8', tec9: 'Tec-9', zeus: 'Zeus x27', mag7: 'MAG-7', scie: 'Sawed-Off', xm1014: 'XM1014', mp5: 'MP5-SD', bizon: 'PP-Bizon', m249: 'M249', scar20: 'SCAR-20', stiletto: 'Stylet', kukri: 'Couteau Kukri', karambit: 'Karambit', butterfly: 'Couteau papillon', m9: 'Baïonnette M9', bowie: 'Couteau Bowie', gloves: 'Gants' };
// arme | nom | motif | couleurs | usure max ; 5 Militaire, 4 Limitée, 3 Classifiée, 2 Secrète
const CASES = [
  { id: 'mistral', n: 'Caisse Mistral', price: 60, c: '#3d6d8a', k: '#e8c36a', kn: ['bowie'], gf: 0, s: `
glock|Embruns|waves|#27485c,#79b4c9,#e8f1ee
mp9|Galet|topo|#6d7470,#a9afa6,#3f4644
nova|Filet de pêche|hex|#24403f,#4f8078,#c9b98a
mac|Voile rayée|stripes|#e6dfcf,#28527a,#b4412f
usp|Brume|smoke|#5a6a75,#a7b7bd,#dfe6e6
m4|Dune claire|camo|#b99c6b,#8b6f45,#e0cb9c
p90|Lagon|marble|#0f6e78,#5bd0c5,#f2efd8
deagle|Rose des vents|rays|#1f3247,#d9a441,#f1e6c8
ssg|Pin parasol|flowers|#28412f,#8fae5b,#e2c56b
awp|Raz-de-marée|waves|#0b2a4a,#2f7fbf,#f4f7f5
ak|Cigale|scales|#5c3a1e,#d98b2b,#f3d9a0
m4s|Phare de nuit|rays|#101c33,#f3c64e,#d8483a
ak|Mistral gagnant|bolt|#12324d,#46b7e0,#ffffff
awp|Calanque|tri|#0e6d8c,#f2dfb2,#e8743b` },
  { id: 'bitume', n: 'Caisse Bitume', price: 120, c: '#5b5f63', k: '#ff7a1a', kn: ['m9'], gf: 0, s: `
mac|Passage piéton|stripes|#2b2d2f,#e9e9e4,#4a4d50
usp|Béton|topo|#7c7f80,#a5a8a8,#55585a
glock|Cône|stripes|#ff6a13,#f3f0ea,#c44d08
nova|Tôle|dots|#5a6066,#878f96,#2f3438
mp9|Pochoir|camo|#33383b,#e25c1c,#9aa0a3
ssg|Signal|bolt|#1d1f22,#ffcf24,#ffffff
deagle|Plaque d'égout|hex|#2a2622,#8c7a62,#c9b48e
p90|Tag|splat|#26282c,#33d6c0,#ff3f8e
m4|Chantier|tri|#f2b30c,#1d1d1c,#8d8d88
m4s|Néon de gare|neon|#14131f,#ff3d6e,#39e0ff
awp|Bombe aérosol|splat|#e8e6df,#ff5a1f,#2867ff
usp|Dernier métro|circuit|#10222b,#54e0a6,#f7f2d9
ak|Mur porteur|splat|#1b1c1f,#ff4b2b,#ffd23e
m4|Molosse|jaws|#3a3f44,#c22a22,#f5efe0` },
  { id: 'garnison', n: 'Caisse Garnison', price: 180, c: '#5d6b3a', k: '#f0d48a', kn: ['kukri'], gf: 0, s: `
galil|Sac de sable|camo|#b7a27a,#8a7650,#5f5238
mp7|Rangers|topo|#3b3f36,#7c8468,#b9b28f
duals|Paire de dés|dots|#20242a,#f2efe4,#c23b2e
negev|Barbelé|hex|#4a4f45,#8f967f,#23261f
sg553|Treillis|camo|#4c5b33,#7d8a4e,#2b3020
g3sg1|Guérite|stripes|#e9e2cf,#b5322a,#3a3d33
mp7|Fusée éclairante|rays|#2a1210,#ff6a2a,#ffe08a
galil|État-major|topo|#e8ddbd,#5c8a5a,#b0563a
duals|Clairon|damask|#6e1d1f,#e6b84a,#f6e6bd
negev|Couvre-feu|smoke|#11151f,#3d5f8a,#f0b24a
sg553|Faucon|scales|#4a3420,#d99a3c,#f4e8cf
g3sg1|Sentinelle|circuit|#10201a,#59e08a,#f0e6b8
galil|Chien de garde|jaws|#39402c,#c7361f,#f6f0dc
duals|Frères d'armes|tri|#12305a,#f3f1ea,#d8323a` },
  { id: 'kitsune', n: 'Caisse Kitsuné', price: 260, c: '#8f2436', k: '#f0d9b0', kn: ['karambit'], gf: 0, s: `
mp9|Origami|tri|#c94a4a,#f3e7d6,#7a2230
glock|Encre|smoke|#e9e4d8,#1b1b1f,#77747a
nova|Bambou|stripes|#40663a,#a9c46c,#22381f
mac|Lanterne|dots|#9c1f24,#ffcf6b,#4a0c12
usp|Érable|flowers|#34222a,#e2622f,#f2b45a
p90|Carpe|scales|#f1ece1,#e6502b,#26262b
ssg|Pluie d'été|waves|#243b5a,#8fc1d6,#e9d9c0
m4s|Pagode|topo|#5b1420,#e4a93e,#1d0b10
deagle|Mille grues|tri|#f4efe4,#d83a3f,#28467a
ak|Esprit renard|marble|#f26a1b,#fff1dc,#4a1208
awp|Cerisier noir|flowers|#17141c,#ff8fb1,#ffffff
glock|Masque rouge|jaws|#b01b24,#1b0c0e,#f4e3c4
m4|Dragon de papier|scales|#0d5f59,#f0b93a,#d83b2d
ak|Neuf queues|rays|#1c0f1e,#ff6a2a,#ffe2a6` },
  { id: 'givre', n: 'Caisse Givre', price: 380, c: '#5f8fae', k: '#f2fbff', kn: ['stiletto'], gf: 1, s: `
p250|Verglas|topo|#cfe4ef,#7fb0cc,#2f5d7c
ump|Moufles|stripes|#a3262f,#f4efe6,#1f3a4d
famas|Piste noire|tri|#1b222b,#5b7f99,#e9f3f8
nova|Sapin|camo|#1f3d2c,#3f6b48,#e6efe8
mac|Pain d'épices|dots|#7a431d,#e9b56b,#fff3dc
aug|Aurore polaire|fade|#0b2545,#35e0b0,#8a5cff
usp|Flocon|damask|#24506f,#e8f6fd,#9fd3ee
glock|Patinoire|marble|#a9d6ea,#ffffff,#3b7ea3
p90|Chalet|tri|#6b3a1c,#c58a4c,#e24b3b
m4|Banquise|marble|#e7f4fa,#4f9cc4,#12344d
ssg|Renard blanc|smoke|#f3f6f8,#9db4c4,#ff8a4c
famas|Lynx des neiges|splat|#e9edf0,#3f4a55,#ff9d3b
awp|Souffle glacé|bolt|#0a2440,#8fe3ff,#ffffff
ak|Cœur de glacier|tri|#0d4f7a,#7fe0ff,#f4fdff` },
  { id: 'orage', n: 'Caisse Orage', price: 600, c: '#3a3560', k: '#8ce6ff', kn: ['butterfly'], gf: 1, s: `
nova|Nimbus|smoke|#3b4252,#8a94a8,#d5dbe5
mac|Isolant|hex|#28203f,#7d6bd0,#c5baff
mp9|Paratonnerre|circuit|#1c2733,#e0a645,#74d8ff
glock|Averse|stripes|#1e3552,#4f8fd0,#a9d4ff
ssg|Front froid|topo|#d9e6ee,#5a86a8,#26425c
usp|Haute tension|bolt|#15151d,#ffe14a,#ffffff
deagle|Arc bleu|circuit|#0d1a33,#3fa2ff,#d0f0ff
m4|Mousson|waves|#1b3b4a,#4fb0a8,#e9e2c1
p90|Aurore|fade|#0f2b4a,#37d6a1,#a558ff
awp|Court-circuit|neon|#120f1f,#a24bff,#4dfcff
m4s|Œil du cyclone|marble|#101b3a,#5b7cff,#f2f6ff
deagle|Foudre dorée|bolt|#221505,#ffb621,#fff6cf
ak|Supercellule|smoke|#1a1030,#b03cff,#57e4ff
awp|Tonnerre blanc|bolt|#f1f3f7,#3553ff,#0b0f2a` },
  { id: 'faubourg', n: 'Caisse Faubourg', price: 780, c: '#b0761a', k: '#fff0cf', kn: ['kukri', 'stiletto'], gf: 1, s: `
p2000|Ramoneur|pochoir|#2a2c31,#e8e2d4,#e2622b
bizon|Vitrier|tri|#cfe3e6,#6fb3bf,#f2a03d
mag7|Paveur|hex|#5a5856,#b3aca1,#e2622b
xm1014|Cantonnier|stripes|#f08a1c,#26282c,#fff1d6
scar20|Arpenteur|topo|#e9dfc4,#2f6b5e,#c4472f
cz75|Affichiste|bauhaus|#f2e8d5,#d8352a,#1f4fa8
mp5|Rémouleur|rays|#23303b,#8fa6b5,#ffcf3a
tec9|Teinturière|marble|#3b1d6e,#e0489a,#ffd9a0
m249|Chiffonnier|camo|#8c4b2f,#d9a441,#2e4a52
scie|Horloger|damask|#1f1a17,#d7a13c,#f4e3b5
zeus|Fée électrique|bolt|#2536a6,#ffe23d,#9ff0ff
mp5|Typographe|pochoir|#f4f0e6,#17181b,#e6332a
r8|Souffleur de verre|fade|#ffb638,#ff3f6e,#3a22a8
fiveseven|Allumeur|bauhaus|#14162b,#ffc72e,#ff4d5e` },
  { id: 'carnaval', n: 'Caisse Carnaval', price: 950, c: '#7a2a6e', k: '#ffd84a', kn: ['kukri'], gf: 1, s: `
ump|Confettis|dots|#fff4e2,#ff4f8b,#2fb7e8
p250|Serpentins|waves|#ffcf3f,#e5387f,#5b2a86
nova|Barbe à papa|smoke|#ffb7d5,#ff7fb0,#a7e3ff
mp9|Chapiteau|stripes|#d92b3a,#fff3dd,#ffc93c
aug|Losanges|tri|#2a1b4f,#f2a71b,#e8447a
famas|Fanfare|rays|#1f2f7a,#ffcc33,#f4f1e6
deagle|Masque vénitien|damask|#3b0f3f,#e0b04a,#f7e6c1
mac|Jongleur|hex|#ff6a3d,#ffd84a,#2a9d8f
usp|Feu de Bengale|splat|#17122b,#ff5a3c,#ffe14a
m4s|Arlequin|tri|#d7263d,#f5d547,#1b998b
aug|Paon|scales|#0b3954,#17b890,#ffd23f
p90|Grand huit|neon|#1a0b2e,#ff3fa4,#ffe14a
awp|Reine de la nuit|flowers|#1b0f33,#ff4fd8,#ffd84a
ak|Feu d'artifice|splat|#0e0b24,#ff3c78,#39e6ff` },
  { id: 'nocturne', n: 'Caisse Nocturne', price: 1080, c: '#262a4a', k: '#ffd36b', h: ['phalene', ['#161b3d', '#d98a3a', '#ffe08a', '#7a3f9e'], 300], kn: ['m9', 'karambit'], gf: 1, s: `
p2000|Veilleur|lunes|#23283f,#e9dfb8,#5a6696
bizon|Rosée|dots|#16323a,#a8e0d4,#4b7f8c
mag7|Sous-bois|guet|#1d3527,#4f7d4a,#ffd85a
ump|Réverbère|stripes|#1d2030,#565f85,#ffb84a
tec9|Ver luisant|smoke|#0c1712,#c8f04a,#1f7a58
cz75|Somnambule|waves|#2a2358,#8f7fe0,#ffd9b8
sg553|Loup-garou|jaws|#20242e,#8a94a8,#ffdf6b
famas|Chouette effraie|scales|#3a2a1e,#d9a866,#f7ead2
fiveseven|Belladone|flowers|#1d1030,#a04fd6,#9fe07a
aug|Aux aguets|guet|#12324a,#2a8a8f,#ffb43d,#ff5f6b
m4|Minuit pile|lunes|#0c1230,#ffd36b,#6a7fe0
deagle|Sphinx|phalene|#2a0f2c,#e4527c,#ffd9a0,#5c3aa8
awp|Papillon lune|phalene|#071f26,#28b79a,#f6f2a6,#1d6f93
ak|Grand paon de nuit|phalene|#151a40,#e8903a,#ffe59a,#8a46b0` },
  { id: 'volcan', n: 'Caisse Volcan', price: 1200, c: '#5e1f16', k: '#ff9a3a', kn: ['butterfly', 'stiletto'], gf: 1, s: `
mp7|Basalte|hex|#1c1d20,#4c4f55,#0e0f11
galil|Cendre|smoke|#2b2b2e,#8b8784,#d8cfc4
negev|Soufre|marble|#d8c22a,#f6ee9a,#6a5a12
sg553|Pierre ponce|dots|#b9b1a6,#8a8279,#e9e3d8
g3sg1|Coulée|waves|#1a0e0c,#e2481a,#ffb23a
duals|Braise|splat|#17100f,#ff5a1f,#ffc04a
mp7|Geyser|fade|#0c3a4a,#3fd6d0,#ffb45a
galil|Obsidienne|tri|#0c0c12,#3a2f55,#8f7ad6
sg553|Magma|marble|#1b0a08,#ff5a1a,#ffd45a
negev|Éruption|splat|#1c0d12,#ff3b1f,#ffd23e
g3sg1|Fumerolle|neon|#160b12,#ff6a1a,#ff2d6f
mp7|Salamandre|scales|#14110e,#ffb81f,#e0401a
duals|Phénix|flowers|#2a0a10,#ff6a1f,#ffe08a
ak|Cœur de lave|marble|#0e0606,#ff3d0a,#ffd84a` },
  { id: 'abysse', n: 'Caisse Abysse', price: 1500, c: '#0f4a4f', k: '#58ffd0', kn: ['karambit', 'butterfly'], gf: 1, s: `
usp|Plancton|dots|#07262e,#36e0b5,#c7ffe9
nova|Épave|camo|#3e2c22,#8d5a34,#4d7a74
glock|Corail|topo|#ff6f61,#ffd2b8,#8f2d3f
mac|Pression|hex|#0b2239,#2d6fa3,#0d1118
mp9|Anémone|flowers|#251040,#ff5fa2,#ffd166
p90|Méduse|fade|#13092b,#ff4fd8,#3fd8ff
ssg|Sonar|rays|#041d1f,#2bffb0,#0d6a5a
m4s|Encre vive|smoke|#0a0d18,#1fb6c9,#ff5d73
ak|Récif|marble|#0c5a6b,#ff7d4d,#ffe5b0
deagle|Baudroie|jaws|#0c1a24,#1fd6c1,#f4fff0
awp|Fosse 11|topo|#030b16,#19e6d0,#1f4fff
m4|Lumière noire|neon|#05060f,#00ffc6,#ff2d95
m4s|Léviathan|scales|#06232b,#19c7a5,#f3e36b
ak|Zone hadale|circuit|#04070f,#ff3b5c,#35fff0` },
  { id: 'cathedrale', n: 'Caisse Cathédrale', price: 1900, c: '#2b2f45', k: '#f2c14e', h: ['vitrail', ['#14141a', '#1f5fd6', '#c81e3a', '#f2b51d', '#18a07a', '#7a2bc4'], 300], kn: ['karambit', 'butterfly'], kf: [['Rosace', 'vitrail', '#101016,#1c50d8,#d01c3c,#ffc21a,#12a87c', .15, 3.2]], gf: 1, s: `
glock|Bénitier|marble|#d2ccbd,#f6f2e6,#8b8578
mp7|Cierge|smoke|#2a160c,#f0a93c,#fff0c4
xm1014|Dallage|tri|#25272e,#8d8f98,#e2dccb
p250|Ardoise|scales|#2a3342,#5f7086,#a9bbcc
mp9|Gargouille|guet|#262a33,#6f7885,#ffb43d
usp|Grandes orgues|orgues|#3a2210,#c08a34,#fff0b8
p90|Enluminure|damask|#14286e,#e6b23c,#c22a38
ssg|Clocher|orgues|#14202c,#4c7d86,#c9efe2
scar20|Arc-boutant|ogive|#2c2f3a,#8a8c98,#ffb52e,#ff7a2a,#ffe08a
m4|Nef|ogive|#1b1d2a,#5c6079,#1f5fd6,#d41f3f,#ffc02a,#1aa87e
deagle|Buisson ardent|vitrail|#15110c,#ff8a1c,#d6261f,#ffd24a
m4s|Bleu de Chartres|vitrail|#0a0c18,#0b2bb0,#1550e0,#0a1f86,#2f9af0,#c8142c
awp|Rose du nord|vitrail|#101014,#7a1fd0,#e2347f,#2fb7f0,#ffd35a
ak|Grande verrière|vitrail|#14141a,#1746c9,#c3142f,#f7b500,#0f9d7a` },
  { id: 'archives', n: 'Caisse Archives', price: 2400, c: '#8a6a3c', k: '#f1e4c3', h: ['dossier', ['#c79a57', '#1c1a18', '#cf2a1e', '#f0e5c8'], 60], kn: ['m9', 'butterfly'], kf: [['Pièce à conviction', 'empreinte', '#15161b,#e9e2d0,#e02a1f,#ffc23a', .15, 3.4]], gf: 1, s: `
mag7|Papier carbone|smoke|#0e1022,#28346e,#7f8fd8
p2000|Papier kraft|topo|#b98a52,#7a5229,#e8cd9d
ump|Code-barres|barres|#efe9da,#17181b,#cf2a1e
bizon|Encre sympathique|fade|#f1e8d2,#c9a45e,#2b2f6a
tec9|Broyeuse|circuit|#23262c,#d9d2c0,#d0241a
mp5|Chemise cartonnée|dossier|#c79a57,#1c1a18,#2456b8,#f3e9cf
cz75|Brevet déposé|plan|#12408c,#cfe4ff,#ffcf4a
galil|Filature|enquete|#a8733c,#f4ecd8,#d3221c,#ffd24a
sg553|Main courante|empreinte|#e9e0c8,#26282f,#1f4fa8,#d0241a
deagle|Classé sans suite|dossier|#3a4b63,#101722,#ffb52e,#d9e2ea
m4|Tableau d'enquête|enquete|#27445a,#f4ecd8,#ff3a2a,#ffc93c
m4s|Plan d'évasion|plan|#10131c,#ff7a2a,#ffe9c4
awp|Agent dormant|empreinte|#0f1a1c,#36e0b0,#ff5a36,#fff0c4
ak|Très secret|dossier|#c79a57,#1c1a18,#d0241a,#f3e9cf` },
  { id: 'ecusson', n: 'Caisse Écusson', price: 3000, c: '#3c4630', k: '#ffc23a', h: ['ecusson', ['#2f3826', '#ffb21f', '#e2372b', '#27a3a0', '#f4ecd6'], 40], kn: ['m9', 'karambit'], kf: [['Fil rouge', 'ecusson', '#17181e,#ff3f6c,#37d3c0,#ffd23a,#f4ecd6', .15, 3.6]], gf: 1, s: `
nova|Grosse toile|couture|#4f5a38,#e0ad3c,#c3c8cc,#7a6440
mac|Fermeture éclair|couture|#1e222a,#ff7a2a,#d7dce2,#39404c
p2000|Jean brut|couture|#27406a,#f0a83c,#d08a3c,#4a6c9c
mp7|Pull de tranchée|tricot|#33452f,#efe4c8,#d0452c,#e6a93a
bizon|Cache-nez|tricot|#8a1f2c,#f6ead0,#1d2a40,#f0b43c
famas|Sergent-chef|galons|#2c3622,#f7b92e,#dc3a2a,#f4ead0
galil|Quart de nuit|tricot|#18253f,#dfe9f4,#3f9bd8,#ffb63a
fiveseven|Mercerie|boutons|#1c2430,#e2372b,#ffb21f,#27a3a0,#f4ecd6,#3b5fd0
ssg|Caporal|galons|#1b2130,#37c3b2,#f4ead0,#ff7a3a
deagle|Vestiaire|ecusson|#561a22,#ffc23a,#f4ecd6,#38b6a4,#ff7a3a
m4|Chef de meute|satin|#5a0f1c,#ffb21f,#e9e4d8,#2f8f8a
m4s|Doublure satin|satin|#0c5a58,#ff6a3a,#f3ead6,#ffc84a
awp|Pilote de nuit|ecusson|#1b2233,#ff5a2a,#3f9bff,#ffd23a,#f4ecd6
ak|Vétéran|ecusson|#2f3826,#ffb21f,#e2372b,#27a3a0,#f4ecd6` },
  { id: 'magot', n: 'Caisse Magot', price: 3600, c: '#5a3c0c', k: '#ffdf8a', h: ['magot', ['#120a02', '#e8ac2c', '#d9dde4', '#d3162c'], 40], kn: ['m9', 'butterfly'], kf: [['Pactole', 'magot', '#120a02,#d9930f,#c3cad4,#7a2bdc', .15, 3.8]], gf: 1, s: `
glock|Faux billets|billets|#dfe6cf,#1f5a3a,#7d9c4a,#c22a22
mag7|Chaîne d'ancre|chaines|#1d2a33,#76828c,#a65a2c,#e2902a
mp9|Carte au trésor|carte|#d9ae62,#4a2a12,#c4231a,#6f9890
cz75|Porte blindée|coffre|#7f8b96,#14181d,#c99a3c,#d8a21c
xm1014|Liasse|billets|#e3ddec,#2b3f86,#a04f8e,#d1801f
ump|Gourmette|chaines|#4a0f1a,#e0a126,#cfd5dc,#1ea36a
p250|Combinaison|coffre|#3b4a5c,#0d1218,#e0a93a,#d0301f
sg553|Île perdue|carte|#e6c98f,#13233a,#e0531f,#1f6f7c
aug|Rançon|billets|#f0dcc0,#8a1f22,#d08a2a,#1c5a78
deagle|Cuivre rouge|magot|#120704,#b8481a,#d08a1c,#0a9a5a
m4|Réserve d'or|lingots|#120a02,#e0a01e,#c9d0d8,#b5201a
m4s|Écrin|pierres|#c9ced6,#f3d27a,#d3162c,#1c62ea,#0f9c5a,#8a35e0,#f0a21a
awp|Argenterie|magot|#07090e,#b9c2ce,#8593a6,#1c62ea
ak|Trésor de guerre|magot|#120a02,#c47a08,#e2a52a,#c80f26` },
  { id: 'origami', n: 'Caisse Origami', price: 4300, c: '#0f4249', k: '#f4b52e', h: ['pliage', ['#0d3b43', '#f0ae2a', '#f3ead6', '#e04a2c'], 40], kn: ['m9', 'karambit'], kf: [['Coupure de papier', 'pliage', '#14161e,#ff5b3a,#f4ecd8,#2fb7c4', .15, 3.8]], gf: 1, s: `
nova|Notice de pliage|notice|#efe6cf,#1c2f4a,#2f9fb0,#d8432f
tec9|Gros titres|journal|#dfd3b4,#17181d,#b3221b,#f0c01e
duals|Papier cadeau|papier|#b81f33,#17605c,#e39a22,#1c2342
mac|Coup de vent|eventail|#14203c,#d98a12,#17797a,#b9281f
bizon|Fil de soie|guirlande|#2a1b4d,#f0673a,#f4c23c,#2fb39a
usp|Mode d'emploi|notice|#17375e,#f4ecd8,#e8a126,#ff5a3a
mp5|Théâtre d'ombres|decoupe|#1a0f2e,#c2382a,#f0a01e,#5e2272
p90|Bouquet plié|boule|#0f332d,#d02660,#f0d9b0,#e08c12
galil|Papier de soie|papier|#2b2f6b,#e6c98f,#d3456a,#1c1d2b
deagle|Dragon rouge|pliage|#7c1a1c,#f4ecd8,#20242f,#f0ae2a
m4|Mont plié|decoupe|#0b1f33,#58a6b8,#f2553a,#1f5f7a
m4s|Étoile pliée|boule|#1a1530,#12a0b4,#f0dfbc,#c9281f
awp|Loup de papier|pliage|#2b1238,#f58aa0,#f7efe6,#35b592
ak|Tête de mort pliée|pliage|#0d3b43,#f0ae2a,#f3ead6,#e04a2c` },
  { id: 'bestiaire', n: 'Caisse Bestiaire', price: 5000, c: '#4a1520', k: '#f0bd4a', h: ['bestiaire', ['#2a0f1a', '#e9ab33', '#c52b2b', '#2458b8', '#f0dfb6'], 40], kn: ['m9', 'stiletto'], kf: [['Page interdite', 'bestiaire', '#8a1838,#ffcc4e,#f0305a,#2f86ff,#fff3d6', .15, 3.8]], gf: 1, s: `
fiveseven|Page arrachée|lettrine|#dcc08a,#d99a1e,#b3261e,#1f3f86
xm1014|Grand tournoi|blasons|#1b2f5e,#e6a92c,#c22a24,#1f7a4c,#f1e4c2
cz75|Nœud sans fin|entrelacs|#0f3b38,#e0a02a,#c8372b,#2a7fa8,#efe0b8
m249|Cuir gaufré|reliure|#5e2412,#dc9a28,#1f4a3a,#7a1a22
p2000|Mille fleurs|millefleurs|#8c1c26,#eab038,#2b62b0,#e8792c,#f4e8cc
famas|Guerre des escargots|bataille|#dcc391,#dd9c22,#b32a22,#23508f
scar20|Armoiries|blasons|#3c1226,#efb233,#234fa0,#a8202c,#f4e6c4
r8|Soleil et lune|astres|#10204a,#eaa92c,#c93a2a,#2f6fae,#f0dcae
aug|Moine copiste|lettrine|#e3c998,#e0a024,#1f7a58,#5b2368
deagle|Marge dorée|bestiaire|#10271c,#f0b63a,#c8322a,#2c7f54,#f3e4bf
usp|Peau de dragon|dragonne|#8f1720,#f0b030,#d8481c,#4a0d2a,#ffd23a
m4|Dame à la licorne|millefleurs|#14284e,#efb638,#c8323c,#2f9a7c,#f6ecd6
awp|Langue fourchue|serpents|#0c2233,#e9ab33,#1f8f6a,#7a3bb5,#f0dfb6
ak|Serpent gardien|gardien|#2a0f1a,#e9ab33,#c52b2b,#2458b8,#f0dfb6` },
  { id: 'teletel', n: 'Caisse 3615', price: 5800, c: '#232838', k: '#2ee6d6', h: ['mosaique', ['#0a0c12', '#08b4d0', '#f2c400', '#ec1230', '#d010b8', '#06b844', '#1838f0'], 40], kn: ['m9', 'butterfly'], kf: [['Fin de ligne', 'lignes', '#0a0c18,#2a6bff,#19c8e6,#ff2f55,#ffd23a,#e23bd0', .15, 3.8]], gf: 1, s: `
scie|Annuaire|annuaire|#f2c21c,#1c4fc4,#e2342a,#38c0d8
mag7|Carte mère|puces|#0d6b48,#e8b93a,#ff4a3a,#ffd23a,#2fd0ff
tec9|Touche étoile|clavier|#e9dfc6,#f2c33a,#17a89a,#e8472e,#2b3f9e
negev|Dring|cadran|#f0b429,#d7362c,#1f8f8a,#f1e6cc,#2a2f45
g3sg1|Neige|teles|#1d2340,#e8542f,#f2b72c,#1fa39a,#7d4bc4
p250|Messagerie|bulles|#2a1048,#ff4f9a,#ffc83a,#35d0e0,#8a5cff
ump|Partie gratuite|arcade|#0c1030,#ff4d3d,#26d07c,#ffd02e,#3f8cff
glock|Touche dièse|clavier|#2b3040,#6a45d8,#ff5fa2,#22c7d6,#ffc93a
ssg|Mire|mire|#6d7682,#e23030,#f2d21c,#22b14c,#18b8d8
deagle|Tonalité|mosaique|#140818,#d010b8,#f0103c,#ff7a00,#5a1cf0
m4s|Dernier niveau|niveau|#160a24,#ff2f5e,#ff9b21,#ffe14a,#18d3c5
p90|Téléphone rouge|cadran|#1c2030,#e0202c,#f0ead8,#e8a91e,#e0202c
awp|Longue distance|poteaux|#1a1346,#7a1f8e,#ff5a4a,#ffc93a,#25d6c8
ak|Connexion|connexion|#0a0c12,#08b4d0,#f2c400,#ec1230,#d010b8,#06b844,#1838f0` },
  { id: 'capsules', n: 'Caisse Capsules', price: 6600, c: '#2a1f4d', k: '#ff7ab0', h: ['capsules', ['#120c24', '#ff4f8b', '#22b8e0', '#ffc02e', '#58cf4a', '#9a5cf0'], 40], kn: ['m9', 'karambit'], kf: [['Pièce coincée', 'capsules252', '#0c0e18,#7a3cf0,#e0308a,#20c8d8,#f2f0fa', .15, 3.8]], gf: 1, s: `
fiveseven|Jeton|jetons|#140e18,#d08a10,#8f97a8,#a8501c,#d08a10,#b01e38
mp5|Bave|bave|#101a0c,#5fc210,#149a48,#a8d41a,#0c7a6c
xm1014|Quenottes|crocs|#1a0c16,#e8406a,#3a8fd8,#f29a2e,#8a4fd0,#3fb878
m249|Boule de poils|pelage|#16101e,#2f7fd8,#8a4fe0,#e8568f,#2fb8b0
scar20|Bras longs|tentacules|#0c2430,#143a4a,#e0507a,#f0903a,#8a5ce0,#2fb0a0
bizon|Double à échanger|autocollants150|#2a3a8a,#3a4ea8,#ff5a5a,#ffc83a,#3fd07a,#4ac0f0,#b06af0
r8|Mauvais œil|regards|#2a0f24,#f0b020,#38c060,#3aa0f0,#e8486a,#a05af0
aug|Collectionneur|fiches|#241a3c,#f0525a,#2fa8e0,#f2a82a,#48b860,#9a5ae0
usp|Cour de récré|autocollants36|#f07c12,#d9620a,#d81e3c,#1478d0,#1f9e50,#6434d8,#e83a90
deagle|Dernière pièce|capsules40|#1c0c10,#f0303c,#ff9a1e,#17b0a4,#5a4ae0
famas|Sale trombine|trombines205|#14202c,#1c2c3c,#f0663a,#28b0a8,#f2c23a,#d84a8a,#5a78e8
m4|Photo de classe|trombines175|#1e1430,#2c1c48,#ff4f8b,#22b8e0,#ffc02e,#58cf4a,#9a5cf0
awp|Coup de poignet|capsules252|#0a1a1e,#18b89a,#ff6a3c,#f0d040,#2a78e0
ak|Grosse faim|capsules150|#120c24,#ff4f8b,#22b8e0,#ffc02e,#58cf4a,#9a5cf0` },
  { id: 'catch', n: 'Caisse Catch', price: 7400, c: '#5a1420', k: '#ffc93c', h: ['catch', ['#2a0b18', '#d3202c', '#1f7fd0', '#18a56b', '#f2b632'], 40], kn: ['m9', 'butterfly'], kf: [['Dernier round', 'catch252', '#0d0d16,#c81a2a,#2a2f45,#f2f0e6,#f2b632', .15, 3.8]], gf: 1, s: `
nova|Dans les cordes|cordes|#1a0e2c,#d8202e,#f0e6d2,#1f6fd0,#f2b632
duals|Poings bandés|bandes|#ecdfc4,#d3202c,#1f7fd0,#f2a81e
mp9|Paillettes|paillettes|#3a0f5c,#7a1fb8,#f2b632,#e8307a,#18b0c8,#f05a1e
p2000|Cape de gala|capes|#1a0814,#c01830,#5a1ea8,#0f8a78,#f2b632
mag7|Coup de cloche|cloches|#14203a,#d3202c,#1f86c8,#e8641e,#f2b632
mac|Ça va cogner|coups|#1c2a6a,#2c48a8,#f0303c,#ffc02e,#18b89a,#f0702a,#e8408a
galil|Combat du siècle|affiches|#2a1c1c,#d3302c,#178a94,#e8a020,#f2b632
sg553|Public en délire|public|#160c2c,#5a1a5e,#f0503c,#2fa8d8,#f2b02e,#48b46a,#a05ae0
cz75|Ceinture en jeu|ceintures|#120a14,#b01828,#1a4fa0,#1b7a4c,#f2b632
deagle|Compte de trois|catch40|#0a1b26,#0f8f9c,#f05a1e,#e0b020,#f6c84a
mp7|Face à face|geants|#0c1020,#e02838,#1f7fd0,#f0a81e,#f2b632
m4|Poids lourds|lutteurs|#1c0a2a,#d8242e,#1f86d8,#1aa870,#f2b632
awp|Troisième corde|catch252|#150a2a,#7a2bd0,#18b0b8,#f0416a,#f2b632
ak|Prise de tête|catch150|#2a0b18,#d3202c,#1f7fd0,#18a56b,#f2b632` },
  { id: 'rayonx', n: 'Caisse Rayon X', price: 8300, c: '#0d2436', k: '#c9efff', h: ['rxtetes40', ['#030a12', '#dff6ff', '#ff6a2a', '#2f9be0'], 40], kn: ['m9', 'karambit'], kf: [['Fracture', 'rxcolonne', '#030a12,#dff6ff,#ff6a2a,#2f9be0', .15, 3.8]], gf: 1, s: `
tec9|Mâchoire|rxdents245|#03100f,#e2fff8,#ffc83a,#1fa79a
bizon|Arête centrale|rxpoissons|#020d16,#dcf4ff,#ff9a3a,#2486d0
scar20|Boulons et vis|rxmecano192|#0a0c12,#eef4ff,#ffb02e,#6f8cc0
p250|Bagage cabine|rxbagages192|#070b18,#a9d6ff,#ff9430,#2b57a6,#45d27c
ump|Charmeur|rxserpents214|#04100a,#e6ffe2,#ff4f6a,#35b070
famas|Battement|rxpalpitant213|#12040a,#ffe3e6,#ff3a55,#c2344f
scie|Chat repu|rxchats168|#0c0616,#f4e8ff,#ffb43a,#8a55e0
xm1014|Objet avalé|rxavale172|#04101a,#dff2ff,#ffc23a,#2f8fc8
fiveseven|Aile cassée|rxchauves|#0a0518,#efe6ff,#ff4f6a,#7a48e0
usp|Poignée de main|rxmains218|#03101a,#dcf6ff,#ffd23a,#2d93d8
ssg|Fossile|rxfossile|#120a04,#fff0d8,#ff8a3a,#c07a34
m4s|Colonne vertébrale|rxcolonne190|#020c0a,#dcffe9,#ffd23a,#17b57c
awp|Dernier dragon|rxdragon|#020b12,#d8fff6,#ff5a2a,#12a8b0
ak|Tête dure|rxtetes|#030a12,#dff6ff,#ff6a2a,#2f9be0` },
  { id: 'terminal', n: 'Collection Courtier', price: 500, hidden: 1, c: '#6a5d3a', k: '#f4e6bd', kn: ['m9', 'bowie'], gf: 1, s: `
glock|Reçu|stripes|#ece6d6,#2f2f33,#b9b2a0
mac|Contrebande|camo|#51472f,#8b7a4b,#201c14
usp|Cire|marble|#6b1a1f,#a93a36,#f0d8b8
mp9|Douane|hex|#29415a,#c7a64c,#e8e3d2
nova|Marqueterie|tri|#5b3318,#b97b3e,#e6bf83
ssg|Diplomate|damask|#19241f,#c9a759,#efe5c2
p90|Lingot|scales|#7a5510,#f2c14b,#fff0b8
deagle|Porcelaine|flowers|#f3f1ea,#2850a8,#8aa7dc
m4|Velours|damask|#3c0f2b,#d75f86,#f7d6c8
ak|Pièce unique|damask|#101010,#d9b255,#f7efd6
awp|Vitrail|tri|#152a6b,#e13f3f,#ffd04a
m4s|Soie rouge|waves|#7d0f1c,#f0b04a,#ffe9c4
awp|Coffre-fort|circuit|#1a1a1c,#ffd873,#ffffff
ak|Couronne|rays|#280a3a,#ffcb45,#ff5470` }
];
const KFIN = [ // finitions des couteaux
  ['Dégradé', 'fade', '#ffb12b,#ff3d81,#6a35ff', .08, 1.6], ['Marbre fondu', 'marble', '#d4182b,#ffc21a,#1440d6', .08, 1.5],
  ['Cémenté', 'heat', '#c08a3a,#2b5cff,#7a3fae', 1, 1.1], ['Acier de Damas', 'damas', '#8d9299,#4a4f56,#d6dade', .5, .8],
  ['Nuit', 'smoke', '#0c0f1a,#29386b,#6bd2ff', 1, .7], ['Doppler Gamma', 'marble', '#04683a,#2dff8f,#022013', .08, 2.4]
];
const GFIN = [['Vipère', 'scales', '#1c2b1a,#7ec242,#e7f2b0', 1, 1], ['Rallye', 'stripes', '#f2efe8,#d42a2a,#17181c', 1, .9], ['Corail profond', 'hex', '#123a4a,#ff6a5b,#ffd9b8', 1, 1.2], ['Impériale', 'damask', '#4a1030,#e4b04a,#fff0c8', 1, 1.7]];
const SK = {};
for (const c of CASES) {
  c.items = [[], [], [], [], []];
  c.s.trim().split('\n').forEach((l, i) => {
    const [g, n, st, col] = l.split('|'), r = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, id = c.id + i;
    const big = { ak: 1.25, awp: 1.25, m4: 1.1, m4s: 1.1, nova: .75, mp9: .85, mac: .85, ump: .85, famas: .95, p250: .9, galil: .95, mp7: .9, g3sg1: .95, duals: .9, negev: .8, p2000: .9, bizon: .8, mag7: .75, xm1014: .75, scar20: .95, cz75: .9, mp5: .9, tec9: .85, m249: .8, scie: .75, zeus: .9, r8: 1, fiveseven: 1.05 }[g] || 1;
    SK[id] = { id, g, n, st, col: col.split(','), r, c: c.id, max: st === 'fade' ? .4 : st === 'neon' || st === 'circuit' ? .7 : 1, base: c.price * RAR[r].v * big, b0: c.price * AVANT.v[r] * big };
    c.items[r].push(id);
  });
  const add = (g, f, j) => {
    const id = c.id + '_' + g + j, k = f[4] * .75 * ({ bowie: .8, m9: 1, gloves: .8, kukri: .95 }[g] || 1.1);
    SK[id] = { id, g, n: f[0], st: f[1], col: f[2].split(','), r: 4, c: c.id, max: f[3], base: c.price * RAR[4].v * k ** .75, b0: c.price * AVANT.v[4] * k };
    c.items[4].push(id);
  };
  for (const g of c.kn) KFIN.concat(c.kf || []).forEach((f, j) => add(g, f, j)); // kf : finitions réservées à cette caisse
  if (c.gf) GFIN.forEach((f, j) => add('gloves', f, j));
}
// équilibre : une caisse rend en moyenne à peu près son prix, garanties comprises
const HEAT = 1.105, heat = s => SK[s].st === 'heat' ? HEAT : 1; // bonus moyen des motifs bleus
const usure = (q, F = FLOAT) => { for (const [p, a, b] of F) { if (q < p) return a + q / p * (b - a); q -= p; } return 1; };
const wm = (m, F) => { let t = 0; for (let i = 0; i < 400; i++) { const f = m * usure((i + .5) / 400, F); t += (WEAR.find(w => f < w.max) || WEAR[4]).m; } return t / 400 * 1.06; };
for (const c of CASES) {
  const ev = (b, p, F) => c.items.reduce((a, l, r) => a + p[r] * l.reduce((t, s) => t + SK[s][b] * wm(SK[s].max, F) * heat(s), 0) / l.length, 0), e = ev('base', RAR.map(r => r.p)), e0 = ev('b0', AVANT.p, AVANT.f);
  c.items.flat().forEach(s => { SK[s].base *= c.price * .94 / e; SK[s].b0 *= c.price * .92 / e0; });
}
const CASE = Object.fromEntries(CASES.map(c => [c.id, c]));
// caisses à part : gratuite, gants seuls, couteaux seuls. Elles réutilisent les skins des autres caisses.
const every = f => Object.values(SK).filter(s => f(s) && !CASE[s.c].kf).map(s => s.id), fair = l => Math.round(l.reduce((a, s) => a + SK[s].base * wm(SK[s].max) * heat(s) / (SK[s].g === 'gloves' ? 1.06 : 1), 0) / l.length / .97);
// dans une caisse à part, aucun objet ne vaut trop peu face au prix : on écarte les plus faibles, et les trop chers si haut est donné
const serre = (l, bas, haut = 1e9) => { for (let n = 0; n < 40; n++) { const m = fair(l), g = l.filter(s => SK[s].base > m * bas && SK[s].base < m * haut); if (g.length === l.length || g.length < 8) break; l = g; } return l; };
const knifeIds = serre(every(s => s.r === 4 && s.g !== 'gloves'), .42), gloveIds = serre(every(s => s.g === 'gloves'), .42);
// petits couteaux : les finitions les plus sobres, premier couteau à portée
const smallIds = serre(every(s => s.r === 4 && ['bowie', 'm9', 'stiletto', 'kukri'].includes(s.g) && ['Acier de Damas', 'Nuit', 'Cémenté'].includes(s.n)), .42, 2.2);
const EXTRAS = [
  { id: 'recrue', n: 'Caisse Recrue', price: 0, c: '#56683f', k: '#d8dcc0', kn: [], w: [.85, .15, 0, 0, 0], items: [CASE.mistral.items[0], CASE.mistral.items[1], [], [], []] },
  { id: 'gants', n: 'Caisse Gants', price: fair(gloveIds), c: '#6d3f6a', k: '#ffd9f4', kn: [], w: [0, 0, 0, 0, 1], items: [[], [], [], [], gloveIds] },
  { id: 'lames', n: 'Caisse Couteaux', price: fair(knifeIds), c: '#24272e', k: '#e4ae39', kn: [], w: [0, 0, 0, 0, 1], items: [[], [], [], [], knifeIds] },
  { id: 'canif', n: 'Caisse Petits couteaux', price: fair(smallIds), c: '#4a5a63', k: '#cfe9f5', kn: [], w: [0, 0, 0, 0, 1], items: [[], [], [], [], smallIds] }
];
for (const c of EXTRAS) CASE[c.id] = c;
const CHARMS = { duck: ['Canard', '#ffcf2e'], dice: ['Dé pipé', '#e23b3b'], star: ['Étoile filante', '#ffe08a'], ghost: ['Petit fantôme', '#eef4ff'], gem: ['Gros caillou', '#3fe0ff'], shroom: ['Champignon', '#e8452f'], bomb: ['Mèche courte', '#24262b'], heart: ['Cœur vaillant', '#ff4d7d'] };
