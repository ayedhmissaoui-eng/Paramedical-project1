// Catalogue de départ : importé du Google Sheet le 2026-12-05. Utilisé une seule fois, quand la base est vide.
export const SEED_CATEGORIES = [
 {
  "id": "orthopedie",
  "name": "Orthopédie",
  "icon": "🦴",
  "descr": "Colliers cervicaux, ceintures, attelles et orthèses pour soulager, maintenir et accompagner la récupération.",
  "position": 0
 },
 {
  "id": "mobilite",
  "name": "Aides à la mobilité",
  "icon": "🦽",
  "descr": "Fauteuils roulants, déambulateurs et cannes pour se déplacer en toute sécurité.",
  "position": 1
 },
 {
  "id": "toilette",
  "name": "Hygiène & toilette",
  "icon": "🚽",
  "descr": "Chaises percées, rehausseurs WC et aides pour la salle de bain.",
  "position": 2
 },
 {
  "id": "plaies",
  "name": "Escarres & pansements",
  "icon": "🩹",
  "descr": "Pansements ConvaTec, matelas et coussins anti-escarres pour la prise en charge des plaies.",
  "position": 3
 },
 {
  "id": "chaussures",
  "name": "Chaussures orthopédiques",
  "icon": "👡",
  "descr": "Sabots et claquettes orthopédiques Sti, chaussures post-opératoires et sabots de bloc.",
  "position": 4
 },
 {
  "id": "confort",
  "name": "Confort & sommeil",
  "icon": "🛏️",
  "descr": "Oreillers et coussins à mémoire de forme pour un meilleur confort au quotidien.",
  "position": 5
 },
 {
  "id": "desinfection",
  "name": "Désinfection & consommables",
  "icon": "🧴",
  "descr": "Lingettes désinfectantes, produits de surface et draps d'examen.",
  "position": 6
 },
 {
  "id": "appareils",
  "name": "Appareils médicaux",
  "icon": "🩺",
  "descr": "Nébuliseurs, masques et accessoires pour les soins à domicile.",
  "position": 7
 }
];

export const SEED_PRODUCTS = [
 {
  "id": "collier-c1-c2",
  "name": "Collier cervical mousse C1 / C2",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Cervical",
  "price": 20,
  "stock": null,
  "is_new": true,
  "descr": "Collier cervical souple en mousse recouverte de jersey. Maintien léger du cou en cas de torticolis, cervicalgies ou après un choc. Disponible en plusieurs hauteurs (C1, C2).",
  "photos": [
   "collier-c1-c2"
  ],
  "variants": [],
  "specs": [],
  "position": 0
 },
 {
  "id": "collier-c4",
  "name": "Collier cervical rigide C4",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Cervical",
  "price": 35,
  "stock": null,
  "is_new": true,
  "descr": "Collier cervical rigide avec appui mentonnier et occipital, pour une immobilisation renforcée du rachis cervical.",
  "photos": [
   "collier-c4"
  ],
  "variants": [],
  "specs": [],
  "position": 1
 },
 {
  "id": "ceinture-lombaire",
  "name": "Ceinture lombaire 26 cm double serrage baleinée",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Dos & posture",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Ceinture lombaire de 26 cm de hauteur, renforcée par des baleines, avec double serrage pour un maintien ajustable du bas du dos.",
  "photos": [
   "ceinture-lombaire"
  ],
  "variants": [],
  "specs": [],
  "position": 2
 },
 {
  "id": "ceinture-posture",
  "name": "Ceinture de posture",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Dos & posture",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Ceinture de maintien du dos qui ramène les épaules vers l'arrière et aide à corriger le dos voûté. Modèle homme et femme.",
  "photos": [
   "ceinture-posture"
  ],
  "variants": [],
  "specs": [],
  "position": 3
 },
 {
  "id": "correcteur-posture",
  "name": "Correcteur de posture dorsal",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Dos & posture",
  "price": 85,
  "stock": null,
  "is_new": false,
  "descr": "Conçu pour améliorer votre posture et soulager les douleurs du dos et des épaules. Bretelles larges et réglables pour un confort optimal. Livraison gratuite.",
  "photos": [
   "correcteur-posture"
  ],
  "variants": [],
  "specs": [],
  "position": 4
 },
 {
  "id": "atelle-pouce",
  "name": "Attelle de pouce",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Main & poignet",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Attelle d'immobilisation du pouce : entorse, tendinite de De Quervain, rhizarthrose.",
  "photos": [
   "atelle-pouce"
  ],
  "variants": [],
  "specs": [],
  "position": 5
 },
 {
  "id": "atelle-pouce-poignet",
  "name": "Attelle de pouce et poignet",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Main & poignet",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Attelle combinée qui maintient à la fois le poignet et le pouce, avec baleines de renfort et fermetures auto-agrippantes.",
  "photos": [
   "atelle-pouce-poignet"
  ],
  "variants": [],
  "specs": [],
  "position": 6
 },
 {
  "id": "atelle-poignet",
  "name": "Attelle de poignet",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Main & poignet",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Attelle de poignet avec baleine palmaire : canal carpien, entorse, maintien post-traumatique.",
  "photos": [
   "atelle-poignet"
  ],
  "variants": [],
  "specs": [],
  "position": 7
 },
 {
  "id": "bandage-poignet",
  "name": "Bandage de poignet",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Main & poignet",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Strap de poignet en néoprène, réglable, pour un soutien souple pendant l'effort ou au quotidien.",
  "photos": [
   "bandage-poignet"
  ],
  "variants": [],
  "specs": [],
  "position": 8
 },
 {
  "id": "atelle-cheville",
  "name": "Attelle de cheville bivalve",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Cheville & pied",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Attelle à deux coques latérales rembourrées pour stabiliser la cheville après une entorse.",
  "photos": [
   "atelle-cheville"
  ],
  "variants": [],
  "specs": [],
  "position": 9
 },
 {
  "id": "releveur-pied",
  "name": "Releveur de pied anti-équin",
  "brand": "",
  "cat": "orthopedie",
  "sub": "Cheville & pied",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Orthèse releveur de pied qui maintient le pied à angle droit et facilite la marche en cas de pied tombant (steppage).",
  "photos": [
   "releveur-pied"
  ],
  "variants": [],
  "specs": [],
  "position": 10
 },
 {
  "id": "herbifeet-nuit",
  "name": "Orthèse de nuit hallux valgus Herbi Feet",
  "brand": "Herbi Feet",
  "cat": "orthopedie",
  "sub": "Cheville & pied",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Orthèse de nuit correctrice d'hallux valgus (oignon). Elle aide à maintenir le premier os du pied en bonne position pendant le sommeil.",
  "photos": [
   "herbifeet-orthese-nuit",
   "herbifeet-2"
  ],
  "variants": [],
  "specs": [],
  "position": 11
 },
 {
  "id": "barouk-podapro",
  "name": "Chaussure de Barouk PodaPro",
  "brand": "Donjoy",
  "cat": "orthopedie",
  "sub": "Cheville & pied",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Chaussure post-opératoire de décharge de l'avant-pied. La semelle réduit la pression sur l'avant du pied en reportant le poids vers l'arrière.",
  "photos": [
   "barouk-podapro"
  ],
  "variants": [],
  "specs": [],
  "position": 12
 },
 {
  "id": "fauteuil-gonflable",
  "name": "Fauteuil roulant pliable roues gonflables",
  "brand": "",
  "cat": "mobilite",
  "sub": "Fauteuils roulants",
  "price": 260,
  "stock": null,
  "is_new": false,
  "descr": "Fauteuil roulant pliable avec roues arrière gonflables pour plus de confort sur tous les terrains. Livraison gratuite.",
  "photos": [
   "fauteuil-gonflable"
  ],
  "variants": [],
  "specs": [],
  "position": 13
 },
 {
  "id": "fauteuil-standard",
  "name": "Fauteuil roulant standard pliable",
  "brand": "",
  "cat": "mobilite",
  "sub": "Fauteuils roulants",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Fauteuil roulant standard pliable, châssis acier, accoudoirs et repose-pieds.",
  "photos": [
   "fauteuil-standard"
  ],
  "variants": [],
  "specs": [],
  "position": 14
 },
 {
  "id": "rollator-assise",
  "name": "Déambulateur 4 roues avec freins et assise",
  "brand": "",
  "cat": "mobilite",
  "sub": "Déambulateurs",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Rollator 4 roues avec freins, siège pour se reposer et panier de rangement.",
  "photos": [
   "rollator-assise"
  ],
  "variants": [],
  "specs": [],
  "position": 15
 },
 {
  "id": "rollator-bleu",
  "name": "Déambulateur 4 roues avec freins",
  "brand": "",
  "cat": "mobilite",
  "sub": "Déambulateurs",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Rollator 4 roues avec freins à main, assise et panier. Pliable pour le transport.",
  "photos": [
   "rollator-bleu"
  ],
  "variants": [],
  "specs": [],
  "position": 16
 },
 {
  "id": "deambulateur-fixe",
  "name": "Déambulateur standard fixe ou 2 roues",
  "brand": "",
  "cat": "mobilite",
  "sub": "Déambulateurs",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Déambulateur léger en aluminium, réglable en hauteur, disponible en version fixe ou avec deux roues.",
  "photos": [
   "deambulateur-fixe"
  ],
  "variants": [],
  "specs": [],
  "position": 17
 },
 {
  "id": "canne-tripode",
  "name": "Canne tripode",
  "brand": "Tynor",
  "cat": "mobilite",
  "sub": "Cannes",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Canne à trois pieds pour une meilleure stabilité, réglable en hauteur.",
  "photos": [
   "canne-tripode"
  ],
  "variants": [],
  "specs": [],
  "position": 18
 },
 {
  "id": "canne-ventouse",
  "name": "Canne de marche pliable avec lampe LED",
  "brand": "",
  "cat": "mobilite",
  "sub": "Cannes",
  "price": 52,
  "stock": null,
  "is_new": false,
  "descr": "Canne pliable avec lampe LED intégrée, embout ventouse pivotant et patins antidérapants. Tient debout toute seule.",
  "photos": [
   "canne-ventouse",
   "canne-ventouse-2"
  ],
  "variants": [],
  "specs": [],
  "position": 19
 },
 {
  "id": "chaise-percee",
  "name": "Chaise de toilette / douche pliable",
  "brand": "",
  "cat": "toilette",
  "sub": "Chaises de toilette",
  "price": 265,
  "stock": null,
  "is_new": false,
  "descr": "Chaise percée pliante en acier chromé, hauteur réglable, seau amovible et accoudoirs. Utilisable aussi sous la douche. Livraison gratuite.",
  "photos": [
   "chaise-percee"
  ],
  "variants": [],
  "specs": [],
  "position": 20
 },
 {
  "id": "chaise-toilette-fixe",
  "name": "Chaise de toilette fixe",
  "brand": "",
  "cat": "toilette",
  "sub": "Chaises de toilette",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Chaise de toilette fixe avec seau amovible et couvercle.",
  "photos": [
   "chaise-toilette-fixe"
  ],
  "variants": [],
  "specs": [],
  "position": 21
 },
 {
  "id": "chaise-toilette-roues",
  "name": "Chaise de toilette avec roues",
  "brand": "",
  "cat": "toilette",
  "sub": "Chaises de toilette",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Chaise de toilette sur roulettes pour faciliter les déplacements de la personne aidée.",
  "photos": [
   "chaise-toilette-roues"
  ],
  "variants": [],
  "specs": [],
  "position": 22
 },
 {
  "id": "rehausseur-toilette",
  "name": "Rehausseur de toilette avec accoudoirs",
  "brand": "",
  "cat": "toilette",
  "sub": "Rehausseurs WC",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "S'adapte à la plupart des cuvettes standard. Accoudoirs amovibles, plastique ABS recyclable, facile à nettoyer.",
  "photos": [
   "rehausseur-toilette",
   "rehausseur-2"
  ],
  "variants": [],
  "specs": [
   [
    "Dimensions",
    "33,9 × 50,8 × 40,6 cm"
   ],
   [
    "Hauteur",
    "15,2 cm (sans accoudoirs)"
   ],
   [
    "Largeur entre accoudoirs",
    "44 cm"
   ],
   [
    "Poids",
    "2,8 kg"
   ],
   [
    "Charge maximale",
    "180 kg"
   ]
  ],
  "position": 23
 },
 {
  "id": "rehausse-clipper",
  "name": "Rehausse WC Clipper",
  "brand": "",
  "cat": "toilette",
  "sub": "Rehausseurs WC",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Rehausseur de WC qui facilite l'assise et le relever, idéal pour les personnes âgées ou après une opération de la hanche ou du genou.",
  "photos": [
   "rehausse-clipper"
  ],
  "variants": [],
  "specs": [],
  "position": 24
 },
 {
  "id": "duoderm-extra-thin",
  "name": "DuoDerm Extra Thin 10 × 10 cm",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement hydrocolloïde extra mince pour la protection et la prise en charge des plaies superficielles. Boîte de 10.",
  "photos": [
   "duoderm-extra-thin"
  ],
  "variants": [],
  "specs": [],
  "position": 25
 },
 {
  "id": "duoderm-cgf",
  "name": "DuoDerm CGF 20 × 20 cm",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement à formule de gel contrôlé pour les plaies exsudatives. Boîte de 5.",
  "photos": [
   "duoderm-cgf"
  ],
  "variants": [],
  "specs": [],
  "position": 26
 },
 {
  "id": "aquacel-foam",
  "name": "Aquacel Foam adhésif",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement mousse adhésif avec technologie Hydrofiber pour les plaies exsudatives.",
  "photos": [
   "aquacel-foam"
  ],
  "variants": [],
  "specs": [],
  "position": 27
 },
 {
  "id": "aquacel-ag-foam",
  "name": "Aquacel Ag Foam adhésif 17,5 × 17,5 cm",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement mousse adhésif Hydrofiber à l'argent, pour les plaies à risque d'infection.",
  "photos": [
   "aquacel-ag-foam"
  ],
  "variants": [],
  "specs": [],
  "position": 28
 },
 {
  "id": "aquacel-extra",
  "name": "Aquacel Extra 10 × 10 cm",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement Hydrofiber renforcé, pour les plaies moyennement à fortement exsudatives.",
  "photos": [
   "aquacel-extra"
  ],
  "variants": [],
  "specs": [],
  "position": 29
 },
 {
  "id": "aquacel-ag-extra",
  "name": "Aquacel Ag+ Extra 10 × 10 cm",
  "brand": "ConvaTec",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement Hydrofiber à l'argent, renforcé, pour les plaies infectées ou à risque.",
  "photos": [
   "aquacel-ag-extra"
  ],
  "variants": [],
  "specs": [],
  "position": 30
 },
 {
  "id": "pansement-hydrocolloide",
  "name": "Pansement hydrocolloïde escarres 10 × 10 cm",
  "brand": "adhe-els",
  "cat": "plaies",
  "sub": "Pansements",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Pansement hydrocolloïde pour la prévention et le soin des escarres.",
  "photos": [
   "pansement-hydrocolloide"
  ],
  "variants": [],
  "specs": [],
  "position": 31
 },
 {
  "id": "matelas-gaufrier",
  "name": "Matelas gaufrier anti-escarres (1 ou 3 blocs)",
  "brand": "",
  "cat": "plaies",
  "sub": "Anti-escarres",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Matelas en mousse gaufrée qui répartit les points d'appui pour prévenir les escarres. Disponible en 1 bloc ou 3 blocs.",
  "photos": [
   "matelas-gaufrier"
  ],
  "variants": [],
  "specs": [],
  "position": 32
 },
 {
  "id": "matelas-air-verona",
  "name": "Matelas à air alternating",
  "brand": "Verona",
  "cat": "plaies",
  "sub": "Anti-escarres",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Matelas à air à pression alternée avec compresseur, préventif des escarres pour les patients alités.",
  "photos": [
   "matelas-air-verona"
  ],
  "variants": [],
  "specs": [],
  "position": 33
 },
 {
  "id": "coussin-retournement",
  "name": "Coussin de retournement et de positionnement",
  "brand": "",
  "cat": "plaies",
  "sub": "Anti-escarres",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Facilite le travail des aidants pour tourner et positionner les patients qui restent au lit, et aide à prévenir les escarres.",
  "photos": [
   "coussin-retournement",
   "coussin-retournement-2"
  ],
  "variants": [],
  "specs": [],
  "position": 34
 },
 {
  "id": "sti-lu04",
  "name": "Sabot orthopédique Sti LU04 — collection hiver",
  "brand": "Sti",
  "cat": "chaussures",
  "sub": "Sabots",
  "price": null,
  "stock": null,
  "is_new": true,
  "descr": "Sabot femme Sti Light : design moderne et caractéristiques orthopédiques pour un soutien optimal du pied tout au long de la journée. Semelle anatomique, bride réglable par scratch.",
  "photos": [],
  "variants": [
   {
    "name": "Dorée",
    "img": "sti-light-doree",
    "col": "#CDB98A"
   },
   {
    "name": "Noir",
    "img": "sti-light-noir",
    "col": "#1E1E1E"
   },
   {
    "name": "Bleu nuit brillant",
    "img": "sti-light-bleu",
    "col": "#22304F"
   },
   {
    "name": "Bleu nuit",
    "img": "sti-lu04-bleu-nuit-2",
    "col": "#2B3A5C"
   },
   {
    "name": "Saumon pailleté",
    "img": "sti-lu04-saumon",
    "col": "#D9A49A"
   }
  ],
  "specs": [],
  "position": 35
 },
 {
  "id": "sti-ev013",
  "name": "Claquette orthopédique Sti EV013",
  "brand": "Sti",
  "cat": "chaussures",
  "sub": "Claquettes & sandales",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Claquette femme Sti, collection printemps-été. Semelle orthopédique confortable et brides réglables.",
  "photos": [],
  "variants": [
   {
    "name": "Aubergine",
    "img": "sti-ev013-aubergine",
    "col": "#5A2338"
   },
   {
    "name": "Dorée",
    "img": "sti-ev013-doree",
    "col": "#C9AE7C"
   },
   {
    "name": "Bronze",
    "img": "sti-ev013-bronze",
    "col": "#7A5C40"
   }
  ],
  "specs": [],
  "position": 36
 },
 {
  "id": "sti-ev014",
  "name": "Sandale orthopédique Sti EV014",
  "brand": "Sti",
  "cat": "chaussures",
  "sub": "Claquettes & sandales",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Sandale femme Sti à deux brides réglables, semelle anatomique.",
  "photos": [],
  "variants": [
   {
    "name": "Bleu jeans",
    "img": "sti-ev014-bleu-jeans",
    "col": "#6B86A8"
   },
   {
    "name": "Taupe",
    "img": "sti-ev014-taupe",
    "col": "#A08A76"
   }
  ],
  "specs": [],
  "position": 37
 },
 {
  "id": "sti-fs011",
  "name": "Claquette orthopédique Sti FS011 Bronze",
  "brand": "Sti",
  "cat": "chaussures",
  "sub": "Claquettes & sandales",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Claquette femme Sti avec boucle décorative, semelle orthopédique.",
  "photos": [
   "sti-fs011-bronze"
  ],
  "variants": [],
  "specs": [],
  "position": 38
 },
 {
  "id": "sti-ev02p",
  "name": "Sabot orthopédique Sti EV02P Bleu nuit croco",
  "brand": "Sti",
  "cat": "chaussures",
  "sub": "Sabots",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Sabot femme Sti, finition croco perforée, bride réglable.",
  "photos": [
   "sti-ev02p-bleu-croco"
  ],
  "variants": [],
  "specs": [],
  "position": 39
 },
 {
  "id": "sabots-dian",
  "name": "Sabots de bloc Dian EVA",
  "brand": "Dian",
  "cat": "chaussures",
  "sub": "Chaussures médicales",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Sabots professionnels en EVA pour bloc opératoire, hôpital et cabinet. Légers, lavables, plusieurs coloris.",
  "photos": [
   "sabots-dian-eva"
  ],
  "variants": [],
  "specs": [],
  "position": 40
 },
 {
  "id": "coussin-coccyx",
  "name": "Coussin coccyx Visco mémoire de forme",
  "brand": "Orpedox",
  "cat": "confort",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Coussin en mousse à mémoire de forme qui soulage la zone du coccyx et améliore le confort d'assise. Idéal pour les chaises de bureau et la voiture.",
  "photos": [
   "coussin-coccyx"
  ],
  "variants": [],
  "specs": [],
  "position": 41
 },
 {
  "id": "oreiller-orpedox",
  "name": "Oreiller orthopédique Aurline Visco",
  "brand": "Orpedox",
  "cat": "confort",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Oreiller ergonomique à mémoire de forme qui soutient la nuque et les cervicales pendant le sommeil.",
  "photos": [
   "oreiller-orpedox"
  ],
  "variants": [],
  "specs": [],
  "position": 42
 },
 {
  "id": "lingettes-bacterial",
  "name": "Lingettes désinfectantes et nettoyantes",
  "brand": "Bactérial",
  "cat": "desinfection",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Lingettes pour la désinfection et le nettoyage des dispositifs médicaux non invasifs. Bactéricide, fongicide, virucide, levuricide.",
  "photos": [
   "lingettes-bacterial"
  ],
  "variants": [],
  "specs": [],
  "position": 43
 },
 {
  "id": "surfaclean",
  "name": "SurfaClean concentré sols et surfaces (1 L / 5 L)",
  "brand": "Bactérial",
  "cat": "desinfection",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Détergent désinfectant concentré pour sols et surfaces. Bactéricide EN 13727 – EN 14561, fongicide EN 14562, virucide EN 14476.",
  "photos": [
   "surfaclean"
  ],
  "variants": [],
  "specs": [],
  "position": 44
 },
 {
  "id": "draps-examen",
  "name": "Draps d'examen 50/50 (la paire)",
  "brand": "",
  "cat": "desinfection",
  "sub": "",
  "price": 18,
  "stock": null,
  "is_new": false,
  "descr": "Rouleaux de draps d'examen pour table de consultation. Prix pour une paire.",
  "photos": [
   "draps-examen"
  ],
  "variants": [],
  "specs": [],
  "position": 45
 },
 {
  "id": "nebuliseur",
  "name": "Nébuliseur / aérosol Super-Eco",
  "brand": "Effenne",
  "cat": "appareils",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Nébuliseur à compresseur fabriqué en Italie, pour enfants et adultes. Livré avec masques et embout buccal.",
  "photos": [
   "nebuliseur"
  ],
  "variants": [],
  "specs": [],
  "position": 46
 },
 {
  "id": "masque-cpap",
  "name": "Masque facial CPAP",
  "brand": "",
  "cat": "appareils",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Masque facial complet pour appareils de ventilation CPAP. Demandez-nous la taille et la compatibilité avec votre appareil.",
  "photos": [
   "masque-cpap"
  ],
  "variants": [],
  "specs": [],
  "position": 47
 },
 {
  "id": "thermobag",
  "name": "Sac isotherme pour insuline Thermobag",
  "brand": "Thermobag",
  "cat": "appareils",
  "sub": "",
  "price": null,
  "stock": null,
  "is_new": false,
  "descr": "Trousse isotherme pour transporter l'insuline et les médicaments au frais. Plusieurs tailles disponibles.",
  "photos": [
   "thermobag"
  ],
  "variants": [],
  "specs": [],
  "position": 48
 }
];
