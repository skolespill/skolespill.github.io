# Skolespill

Gratis læringsspill for 1.–7. trinn. Alt er vanlige HTML-sider uten innlogging, reklame eller sporing, så de kan
legges ut på GitHub Pages og åpnes av hele klassen på Chromebook, iPad eller PC.

- `index.html` er spillmenyen. Den viser alle spill og kan filtreres på trinn.
- `spill/<navn>/` er ett spill. Hvert spill er en egen `index.html` med egne filer.
- `verktoy/` har skriptene som lager bildene med lokal bildegenerering (ComfyUI + Qwen-Image i AssetFactory).

## Spill

### Sukkerkick (matte, 1.–7. trinn)
Squishy hopper oppover gjennom fire verdener: Kakeland, Sukkerskyene, Regnbuelandet og Godterirommet. Hver verden
har egne plattformer (kake, muffins, donut, makron, sjokolade) og egen musikk. Styr med piltastene, A/D eller ved å
trykke på venstre og høyre side av skjermen. Når Squishy passerer høyden til en stjerne, kommer en matteoppgave
(stjernene kan ikke hoppes forbi):
- **Riktig svar** gir sukkerrakett (et stort hopp oppover). Tre riktige på rad gir et ekstra hjerte.
- **Feil svar** viser riktig svar og en forklaring, ofte med bilde (grupper med godterier, tierramme, brøksirkel,
  tallinje, rektangel og trekant).

Laget for at alle skal kunne være med, også elever med konsentrasjonsvansker (ADHD/ADD) eller lesevansker:
- **Les opp:** oppgaven og svaralternativene leses høyt (av som standard; slås på med «Stemme» i oppgaven,
  under Innstillinger, eller les én gang med knappen «Les opp»). Under Innstillinger kan du velge stemme. Edge på PC har de mest naturlige norske stemmene
  (for eksempel «Pernille» eller «Finn», merket «Natural»). På iPad kan du laste ned den forbedrede norske stemmen i
  Innstillinger > Tilgjengelighet > Opplest innhold.
- **Rolig modus:** saktere spill, færre effekter, ingen risting og lavere lyd.
- Ingen tidspress på oppgavene, én ting om gangen, store knapper og tydelig lyd for riktig og feil.
- Musikken dempes mens en oppgave er åpen.

**Lyd:** Musikken er fem sanger laget med Suno (`assets/musikk/`), én per verden og én for menyen. Finnes ingen sang for en verden, lager `lyd.js` musikk selv. Lydeffektene lages i nettleseren. Hver verden og menyen har
sin egen sang. Sangene har et fast hovedtema som kommer tilbake, men formen (intro, A, B, C, pause) og
instrumentene velges på nytt hele tiden, og temaet endres litt hver gang, så musikken blir ikke en fast sløyfe.
Lydeffektene får litt ny tonehøyde hver gang, og hoppelyden går oppover i en skala når du hopper flere ganger på
rad. Musikk og lydeffekter slås av og på hver for seg.

Oppgavene følger kompetansemålene i LK20, med 45 temaer fordelt på trinnene (se `spill/sukkerkick/matte.js`):

| Trinn | Temaer |
|---|---|
| 1 | Telle, pluss og minus til 10, tiervenner, størst og minst, tallrekker |
| 2 | Pluss og minus til 20 og 100, telle med 2, 5 og 10, dobbelt og halvparten, partall og oddetall |
| 3 | Pluss og minus under 100 (34 + 8, 34 + 13, 47 + 28), gangetabellen 2, 5 og 10, gangetabellen 3 og 4, deling som fordeling, plassverdi, tekstoppgaver |
| 4 | Hele gangetabellen, deling, brøkdel av en mengde, pluss og minus til 1000 og 10 000, måling, gange med tiere |
| 5 | Desimaltall, gange flersifret med ensifret, deling med rest, like store brøker, areal og omkrets, negative tall (temperatur) |
| 6 | Brøk med lik nevner, gange og dele med 10 og 100, prosent (50, 25, 10 og 20 %), regnerekkefølge, gjennomsnitt, negative tall |
| 7 | Prosent og rabatt, brøk–desimal–prosent, enkle likninger, regne med negative tall, areal av trekant, målestokk, median og typetall |

- Hvert tema har tre nivåer. Tre riktige på rad gir neste nivå, tre feil på rad gir nivået under. Etter et feil svar kommer
  noen lettere oppgaver en stund.
- Temaer eleven bommer på, kommer oftere. 15 % av oppgavene er repetisjon fra trinnet under.
- Under **Temaer** kan læreren eller eleven krysse av for det klassen øver på nå (for eksempel bare
  gangetabellen 3 og 4).
- Norsk skrivemåte: desimalkomma, `·` for gange, `:` for deling, og «halv tre» betyr 2.30.
- Fremgang, godterier og rekorder lagres i nettleseren på maskinen (localStorage), også hvis fanen lukkes midt i en
  runde. Ingenting sendes noe sted.

### Kaketårnet (matte, 1.–7. trinn)
Samme matteoppgaver som Sukkerkick, men med en helt annen spillmåte: hver oppgave gir en kakebit, og eleven bygger et
tårn. Kakebiten henger under ballongene til figuren og svinger fram og tilbake. Eleven trykker for å slippe den, og en
skygge på toppen av tårnet viser hvor den lander (grønn = treffer).
- **Riktig svar** gir en stor kakebit, **feil svar** en liten bit og forklaringen. Begge gjør tårnet høyere.
- **Bom:** første gang henter ballongene biten igjen («Prøv en gang til!»), og den svinger saktere. Andre gang faller den ned.
- **Perfekt slipp** (midt på) gir ekstra godterier, tre perfekte på rad gir enda flere.
- **Etapper:** Kakeland, Sukkerskyene (60 m), Regnbuelandet (170 m) og Verdensrommet (310 m), med bakgrunnene og
  sangene fra Sukkerkick. Etter hver runde (ti oppgaver) vises hele tårnet med strek der hver etappe begynner.
- **Tårnet lagres** (`kaketarnet.v1` i localStorage) og bygges videre neste gang. «Start et nytt tårn» nullstiller det.
- **Felles med Sukkerkick:** trinn, temaer, nivå i temaene, godterier, figur og innstillinger. Godtebutikken ligger i
  Sukkerkick (`../sukkerkick/#butikk` åpner den, og «Ferdig» går tilbake til Kaketårnet).
- Kakebiten svinger saktere for 1.–2. trinn, i rolig modus og etter en bom. Ingen tidtaking på oppgavene.
- Spillet bruker filene i `spill/sukkerkick/`: `matte.js` (oppgavene), `vis.js` (bildene i oppgavene), `figurer.js`
  (figurene i butikken) og `lyd.js` (lyd og musikk, med `window.LYD_BASE`).

### Polkahopp (lesing, 1.–7. trinn)
Et lesespill med julestemning. Polka, en levende polkagris, hopper fra ord til ord i en lesefart eleven velger
selv, og bare én setning vises om gangen. Hvert kapittel og eventyr har sitt eget bakgrunnsbilde.
- **Julebøker i kapitler:** Gamle juleklassikere uten opphavsrett, gjenfortalt med egne ord og delt i korte kapitler
  (2–5 minutter med startfarten, ADHD-vennlig): Nøtteknekkeren (Hoffmann), Snødronningen og Grantreet (H.C. Andersen), Kverna på havets
  bunn (Asbjørnsen og Moe), Gaven (O. Henry) og Jul hos March-søstrene (Alcott). Man velger bok, så kapittel.
  Tekstene ligger i `spill/polkahopp/bok_*.js`.
- **Ti juleeventyr** (`spill/polkahopp/eventyr_*.js`), blant annet Kjetta på Dovre, «Tomten» av Rydberg,
  Pepperkakemannen og Skomakeren og nissene. Hvert eventyr leses i to deler, med spørsmål og pepperkaker i begge.
  Feltet `deling` sier hvor del 2 begynner (mangler det, deles det etter spørsmålet nærmest midten).
- **Språk:** Alt finnes i *lett* (korte setninger, 1.–3. trinn) og *vanlig* (4.–7. trinn). Setningene er skrevet etter
  reglene i lesepsykologi: hovedsetningen først, høyst én leddsetning, ingen innskutte ledd, vanlige ord.
- **Lesefart:** Glideren nederst på leseskjermen er alltid synlig (10–200 ord i minuttet, der den sakte enden får mest plass). Den lagres per trinn og
  starter på 20 ord i minuttet på 1. trinn, 30 på 3. trinn og 90 på 7. trinn. Startfarten ligger med vilje godt under
  vanlig lesefart for trinnet, så elever som henger etter får mestring og selv kan skru opp farten. Etter et kapittel
  foreslår spillet +10 når alt er riktig, +5 når de fleste er riktige og −10 når mer enn halvparten er feil.
  Under **Fremgang** viser et diagram hvordan lesefarten har vokst på trinnet. Lange ord får litt mer tid, og det er små pauser
  etter komma og punktum. Trykk på et ord for å høre det og la Polka hoppe dit. Mellomrom = pause, piltaster =
  forrige/neste setning og fart.
- **Les for meg:** Av som standard, for her skal eleven lese selv. Når den slås på, leser stemmen med mens Polka hopper. Under 70 ord i minuttet leses ett og ett ord når Polka
  lander, ellers hele setningen mens Polka følger stemmen.
- **Leseforståelse:** Underveis kommer spørsmål om det man nettopp har lest. Riktig svar gir 10 pepperkaker, feil svar
  gir 3 og en forklaring. Et ferdig kapittel gir 25, og hele boka gir en bonus på 25 per kapittel. Pepperkakene brukes i Julebutikken.
  Svaralternativene kommer i ny rekkefølge hver gang. Hopper man over en setning, kommer spørsmålene likevel, og
  hopper man over mer enn halve kapittelet, regnes det ikke som lest (ingen stjerne og ingen bonus for å bli ferdig).
- **Lyd:** Peisknitring og en spilledåse med gamle julesanger (Jingle Bells, Stille natt, Deck the Halls, We Wish
  You a Merry Christmas) lages i nettleseren. Musikken er av mens man leser, med mindre man slår den på. Egne lydfiler:
  legg `assets/lyd/peis.mp3` (spilles i loop i stedet for den genererte peisen), og/eller sanger i
  `assets/musikk/` med `musikk.json` som `{"meny": ["a.mp3"], "les": ["b.mp3"]}`.
- Bildene er laget med `verktoy/gen_jul.py` (figurer) og `verktoy/gen_kap.py` (bakgrunn per kapittel, beskrivelsene
  ligger i `verktoy/kap_bilder.json`).

### Klokkemakerverkstedet (klokka, 1.–4. trinn)
Eleven er klokkemaker. Dyrene kommer inn med en rundklokke og en digital klokke som skal vise det samme. Den ene har
stoppet, og eleven stiller den etter den andre: viserne dras rundt, og den digitale klokka stilles med piler.
- **To klokker på samme skjerm:** timeviseren og timetallene er blå, minuttviseren og minuttallene er oransje, på begge
  klokkene. Digital tid skrives 08:59 og 23:46.
- **Spillet bytter på** hvilken klokke som har stoppet, og velger oftest den eleven strever mest med. Noen kunder sier
  tiden med ord («kvart på fire»), og noen har en klokke som går feil, som eleven må finne og rette.
- **Vinduet** viser sol, måne og himmel etter tiden på døgnet, så eleven ser forskjellen på 07:00 og 19:00.
- **Sju nivåer:** hele timer, halve timer, kvarter, fem minutter, alle minutter, 24 timer og 24 timer med alle minutter.
  Eleven starter ett nivå under det trinnet skal kunne, og de to første kundene i hver runde er lette. Tre riktige på
  rad uten hjelp gir neste nivå. Første gang på et nytt nivå henger klokkene sammen, så eleven ser hvordan de følger
  hverandre.
- **Ingen tidtaking og ingen liv.** Ved feil får eleven vite om timen eller minuttene var riktige. Andre gang vises en
  skygge av riktig svar. «Hjelp» koster ingenting.
- **Klokka som skal stilles, lyser gult.** Rundklokka er alltid størst, så viserne er lette å treffe med fingrene.
  Etter et feil svar står oppgaven fortsatt i snakkebobla.
- **Tannhjul** for hver reparerte klokke brukes i pyntebutikken: sju klokker, julepynt, annen pynt og ny utsikt fra
  vinduet. Pynten står framme i butikken mens eleven spiller. En runde er fem kunder.
- **Lekerommet:** klokkene henger sammen, og eleven kan dra fritt og høre tiden sagt med ord.
- Bildene er laget med `verktoy/gen_klokke.py`. Urskivene og skjermene er tomme i bildene, og spillet tegner tall,
  visere og sifre selv. `verktoy/klokke_assets.py` klipper ut bildene og måler hvor skiva og skjermen ligger
  (`spill/klokkemaker/stiler.js`), og setter sammen bakgrunnen av rommet (`bg_utsyn`) og diskplata (`bg_disk`).
  Pynt og figurer klippes ut med `verktoy/cutout_rgba.py`.

## Kjøre lokalt
Åpne `index.html` i nettleseren. Ingen bygging trengs.

## Lage nye bilder
Bildene i `spill/sukkerkick/assets/` er laget lokalt med Qwen-Image (ComfyUI i `D:\DeveloperArea\AssetFactory`) og
klippet ut med BiRefNet i WSL:
```powershell
# Start ComfyUI først: D:\DeveloperArea\AssetFactory\scripts\start_comfyui.ps1
D:\DeveloperArea\AssetFactory\ComfyUI_windows_portable\python_embeded\python.exe verktoy\gen_assets.py hero star --count 2
```
Kandidatene havner i `verktoy/raw/` (ikke i git). Den valgte kandidaten klippes ut med `verktoy/cutout_rgba.py`.

## Legge til et nytt spill
1. Lag `spill/<navn>/index.html`.
2. Legg spillet inn i lista `GAMES` i `index.html` (navn, fag, trinn, bilde og tekst).

## Egne sanger (for eksempel fra Suno)
Spillet lager musikk selv, men kan i stedet spille ferdige sanger. Legg mp3-filene i
`spill/sukkerkick/assets/musikk/` og skriv filnavnene inn i `musikk.json` under riktig verden:
```json
{
  "meny": ["meny-1.mp3"],
  "kake": ["kakeland-1.mp3", "kakeland-2.mp3"],
  "sky": ["sukkerskyene-1.mp3"],
  "regnbue": ["regnbuelandet-1.mp3"],
  "rom": ["godterirommet-1.mp3"]
}
```
- Har en verden flere sanger, spilles en ny tilfeldig sang (ikke den samme) når en er ferdig. To til tre sanger per
  verden gjør at det ikke blir masete.
- Verdener uten filer bruker den genererte musikken. Musikken tones over når du bytter verden, og dempes mens en
  oppgave er åpen.
- Bruk mp3 på 128 kbps (ca. 2–3 MB for 2–3 minutter), så spillet laster raskt på skolens nett.
- Les lisensvilkårene til tjenesten før sangene legges ut. Hos Suno gir gratisplanen bare ikke-kommersiell bruk og
  Suno eier sangene, mens betalte planer gir deg eierskap.
