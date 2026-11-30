# Skolespill

Gratis læringsspill for 1.–7. trinn. Alt er vanlige HTML-sider uten innlogging, reklame eller sporing, så de kan
legges ut på GitHub Pages og åpnes av hele klassen på Chromebook, iPad eller PC.

- `index.html` er spillmenyen. Den viser alle spill og kan filtreres på trinn.
- `spill/<navn>/` er ett spill. Hvert spill er en egen `index.html` med egne filer.
- `verktoy/` har skriptene som lager bildene med lokal bildegenerering (ComfyUI + Qwen-Image i AssetFactory).

## Spill

### Jelly-hopp (matte, 1.–7. trinn)
Jelly hopper oppover på kaker, muffins og sukkerspinn. Styr med piltastene, A/D eller ved å trykke på venstre og
høyre side av skjermen. Når Jelly treffer en stjerne, kommer en matteoppgave:
- **Riktig svar** gir sukkerrakett (et stort hopp oppover). Tre riktige på rad gir et ekstra hjerte.
- **Feil svar** viser riktig svar og en forklaring, ofte med bilde (grupper, brøksirkel, klokke, tallinje).

Oppgavene følger kompetansemålene i LK20, med 46 temaer fordelt på trinnene (se `spill/jelly-hopp/matte.js`):

| Trinn | Temaer |
|---|---|
| 1 | Telle, pluss og minus til 10, tiervenner, størst og minst, tallrekker |
| 2 | Pluss og minus til 20 og 100, telle med 2, 5 og 10, dobbelt og halvparten, partall og oddetall, klokka (hel og halv) |
| 3 | Pluss og minus til 1000, gangetabellen 2, 5 og 10, gangetabellen 3 og 4, deling som fordeling, plassverdi, tekstoppgaver |
| 4 | Hele gangetabellen, deling, brøkdel av en mengde, pluss og minus til 10 000, klokka (kvart over og kvart på), måling, gange med tiere |
| 5 | Desimaltall, gange flersifret med ensifret, deling med rest, like store brøker, areal og omkrets, negative tall (temperatur) |
| 6 | Brøk med lik nevner, gange og dele med 10 og 100, prosent (50, 25, 10 og 20 %), regnerekkefølge, gjennomsnitt, negative tall |
| 7 | Prosent og rabatt, brøk–desimal–prosent, enkle likninger, regne med negative tall, areal av trekant, målestokk, median og typetall |

- Hvert tema har tre nivåer. Tre riktige på rad gir neste nivå, to feil på rad gir nivået under.
- Temaer eleven bommer på, kommer oftere. 15 % av oppgavene er repetisjon fra trinnet under.
- Under **Temaer** kan læreren eller eleven krysse av for det klassen øver på nå (for eksempel bare
  gangetabellen 3 og 4).
- Oppgavene kan leses opp på norsk (på som standard for 1. og 2. trinn).
- Norsk skrivemåte: desimalkomma, `·` for gange, `:` for deling, og «halv tre» betyr 2.30.
- Fremgang, godterier og rekorder lagres i nettleseren på maskinen (localStorage). Ingenting sendes noe sted.

## Kjøre lokalt
Åpne `index.html` i nettleseren. Ingen bygging trengs.

## Lage nye bilder
Bildene i `spill/jelly-hopp/assets/` er laget lokalt med Qwen-Image (ComfyUI i `D:\DeveloperArea\AssetFactory`) og
klippet ut med BiRefNet i WSL:
```powershell
# Start ComfyUI først: D:\DeveloperArea\AssetFactory\scripts\start_comfyui.ps1
D:\DeveloperArea\AssetFactory\ComfyUI_windows_portable\python_embeded\python.exe verktoy\gen_assets.py hero star --count 2
```
Kandidatene havner i `verktoy/raw/` (ikke i git). Den valgte kandidaten klippes ut med `verktoy/cutout_rgba.py`.

## Legge til et nytt spill
1. Lag `spill/<navn>/index.html`.
2. Legg spillet inn i lista `GAMES` i `index.html` (navn, fag, trinn, bilde og tekst).
