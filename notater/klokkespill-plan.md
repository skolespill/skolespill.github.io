# Klokkemakerverkstedet – plan (4.12.2026)

Spillet er laget og ligger i `spill/klokkemaker/` (5.12.2026). Resten av notatet er planen det ble bygd etter.
Avvik fra planen står nederst.

## Idé

Én skjerm med **rundklokke og digital klokke side om side**, som alltid viser samme tid. Eleven lærer den ene
gjennom den andre. Etter hvert tas den ene bort eller blir det eleven selv må stille, så eleven må kunne begge.

## Koblingen mellom klokkene (det viktigste)

- **Farger som binder dem sammen:** timeviseren og timetallet på den digitale klokka har samme farge (f.eks. blå),
  minuttviseren og minuttallet en annen (f.eks. oransje). Fargene beholdes på alle nivåer, så eleven ser hva som hører
  sammen.
- **Minuttring** utenfor tallene på rundklokka (0, 5, 10 … 55) i minuttfargen. Den blekner på høyere nivåer.
- **Timeviseren går gradvis** med minuttene (ved 2.45 står den nesten på 3). Mange gjør feil her, så det må være riktig.
- **Alt henger sammen live:** drar eleven minuttviseren, endres de digitale minuttene samtidig, og omvendt. Passerer
  minuttviseren 12, går timen opp/ned.
- Tiden står også **i ord** under klokkene («kvart over to», «fem på halv fire»), kan leses opp.

## Fasene (hjelpen trappes ned)

1. **Se sammen:** begge klokker vises og følger hverandre. Eleven leker fritt og svarer på enkle spørsmål.
2. **Hjelpen blekner:** den ene klokka er svak/uskarp. Eleven kan trykke «Kikk» for å se den.
3. **Bare én:** den ene klokka er borte. Eleven leser den som vises og stiller/velger svaret på den andre.
4. **Bytte:** spillet bytter hvilken klokke som er borte, og velger oftere den eleven er svakest på
   (treffprosent lagres hver for seg for rund → digital og digital → rund).

Etter feil svar kommer begge klokkene fram igjen og viser hvordan det henger sammen, før neste oppgave.

## Oppgavetyper

| Type | Eleven ser | Eleven gjør |
|---|---|---|
| Still rundklokka | digital tid | drar viserne |
| Still digital | rundklokke | piler opp/ned på timer og minutter (ikke tastatur, fungerer på iPad) |
| Velg riktig | den ene | velger blant fire av den andre (typiske feil: byttet time/minutt, timen før/etter) |
| Ord | «ti på halv fem» | stiller en av klokkene |
| Finn feilen | to klokker som viser forskjellig | velger den som er feil, og retter den |

## Nivåer

1. Hele timer
2. Halvtimer («halv tre» = 2.30, viktig norsk felle)
3. Kvarter (kvart over / kvart på)
4. Fem minutter (fem over, ti på halv …)
5. Alle minutter
6. 24-timers digital (14:30 = halv tre på ettermiddagen), vinduet viser dag og natt
7. Kanskje senere: hvor lang tid fra … til …

Samme opplegg som Sukkerkick: tre riktige på rad gir neste nivå, tre feil gir nivået under. Trinn ca. 1.–4.

## Bestemt (5.12.2026)

- **Navn:** «Klokkemakerverkstedet» (først «Klokkeklar»).
- **Digital tid skrives 08:59 og 23:46:** kolon, alltid to sifre i timen, 24-timers klokke.
  Nivå 1–5 bruker bare 01:00–12:59, så 13–23 kommer først på nivå 6.
- **Ikke likt Sukkerkick** (ingen hopping), og **ikke en ren quiz**. Å stille klokka skal være selve spillet.
- Tall og visere tegnes av spillet. De malte bildene er bare tomme urskiver og tomme skjermer
  (`verktoy/gen_klokke.py`, bilder i `verktoy/raw/klokke/`).

## Spillidé: klokkemakerverkstedet (valgt)

Eleven er klokkemaker i et lite verksted. Kunder (dyr) kommer inn med et **klokkepar**: en rundklokke og en digital
klokke som skal vise det samme. Den ene er «ødelagt», og eleven reparerer den ved å stille den etter den andre.

- At en klokke mangler, er en del av historien: **den ødelagte klokka er blank**. Spillet bytter på hvilken som er
  ødelagt, og velger oftere den eleven er svakest på.
- Noen kunder har to klokker som viser forskjellig, og eleven må finne ut hvilken som er feil og rette den.
- Noen kunder sier tiden med ord («Jeg skal stå opp kvart over sju»), og eleven stiller begge klokkene.
- **Vinduet i verkstedet viser dagen:** når eleven drar viserne, flytter sola og månen seg og himmelen skifter farge.
  Det gir noe å leke med, og det forklarer hvorfor 07:00 og 19:00 ikke er det samme.
- Når klokka er riktig, tikker den i gang, kunden blir glad og eleven får et tannhjul. Tannhjul brukes til å pynte
  verkstedet og låse opp nye klokker (tre, blå, vekkerklokke, gjøkur …).
- En runde er 5 kunder (ca. 3–4 minutter), så har eleven et naturlig stoppested. Ingen tidtaking.
- Et eget **lekerom** uten oppgaver: begge klokkene, vinduet og ordene henger sammen, og eleven kan dra fritt.

## Gjennomgang mot de andre spillene (5.12.2026)

Planen fulgte allerede det meste: rolig modus, les opp, store trykkflater, ingen tidspress, tre riktige opp og tre
feil ned, lagring i localStorage. Dette manglet eller må endres:

1. **Trinnvalg og mestring.** Eleven velger trinn som i de andre spillene, men starter ett nivå under det trinnet
   skal kunne. Forslag: 1. trinn hele timer, 2. trinn halvtimer, 3. trinn kvarter og fem minutter, 4. trinn alle
   minutter og 24 timer. De to første kundene i hver runde er alltid lette.
2. **Lettere etter feil.** Etter et feil svar kommer noen lettere oppgaver en stund, og ca. 15 % er repetisjon fra
   nivået under (samme regel som i Sukkerkick).
3. **«Kikk» skal ikke straffe.** Færre poeng for å be om hjelp lærer barna å la være. Kikk er gratis, men spillet
   teller det og gir mer støtte neste gang.
4. **For mye på skjermen.** To klokker, minuttring, ord og vindu samtidig er mye for elever med ADHD/ADD. Ordene
   vises bare når eleven trykker på «Si tiden», og minuttringen bare på de nivåene som trenger den. I rolig modus
   står vinduet stille.
5. **Viserne må være lette å dra.** Viseren fester seg til det nivået bruker (hele timer, 5 minutter, 1 minutt), har
   stor trykkflate, og det finnes pluss- og minusknapper for dem som sliter med å dra.
6. **Ikke bare farge.** Timeviseren er kort og tykk, minuttviseren lang og tynn, og fargene blå og oransje kan
   skilles av fargeblinde.
7. **Ingen ja/nei-oppgaver.** «Er de like?» kan gjettes riktig halvparten av gangene. Den er byttet ut med «finn
   klokka som er feil, og rett den».
8. **Feil svar er ikke farlig.** Ingen hjerter eller liv. Klokka rister lett, begge klokkene vises, og eleven prøver
   igjen på samme klokke.

## Ellers

- Håndmalte bilder (se minne om bildestil), rolig modus, les opp, store trykkflater, ingen tidspress.
- Fremgang i localStorage. Gjenbruk mønsteret fra `spill/sukkerkick` (lyd.js, innstillinger) og legg spillet til i
  lista i `index.html`.
- Struktur: `spill/klokke/index.html`, `game.js`, `klokke.js` (tegning + dra visere), `oppgaver.js`, `lyd.js`.

## Slik ble det (5.12.2026)

- Mappen heter `spill/klokkemaker/`: `index.html`, `klokke.js` (klokkene), `game.js`, `lyd.js` og `stiler.js`
  (mål for bildene, laget av `verktoy/klokke_assets.py`).
- «Hjelpen blekner» ble til dette: første oppgave på et nytt nivå har klokkene koblet sammen. Etterpå er bare den
  ene klokka riktig, og hjelpen kommer i trinn (fargeforklaring, så skygge av riktig svar).
- «Velg riktig» (fire alternativer) er ikke med. Eleven stiller alltid klokka selv.
- Minuttallene rundt skiva vises fra nivå 2 til eleven har seks riktige på nivået. Kan slås på fast i innstillingene.
- Kundene er åtte egne dyr.
- Skjermen: vi står bak disken og ser utover klokkebutikken mot inngangsdøra. Kunden står foran døra, snakkebobla
  ligger øverst, og rundklokka står stor på disken med den digitale klokka under. Rundklokka er alltid størst.
- Det er ingen merkelapper på klokkene. Klokka som skal stilles, lyser gult, og den blir grønn når den går riktig.
- Etter feil svar står oppgaven fortsatt i bobla («Ikke helt. Still den digitale klokka likt som den andre.»).
- Pyntebutikken har julepynt, sju klokker, annen pynt og fem utsikter fra vinduet. Pynten står i rommet og på disken
  mens eleven spiller, og butikken viser rommet øverst.
- Ikke laget: «hvor lang tid fra … til …».
