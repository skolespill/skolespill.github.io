# Bildeprompter for Polkahopp i håndmalt stil

Alle 71 bildene i Polkahopp kan lages på nytt i én felles stil. Promptene er hentet fra `verktoy/handmalt_polkahopp.py`. Endrer du stilen der, kan du lage denne fila på nytt.

## Felles stil (legg til på slutten av hver prompt)

```
Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**Negativ prompt:**

```
photo, photorealistic, realistic skin, realistic detailed faces, 3d render, CGI, plastic, glossy, airbrushed, smooth digital gradients, hyperdetailed, sharp focus, bokeh, lens flare, anime, manga, uncanny, creepy, scary, text, title, caption, words, letters, numbers, typography, logo, watermark, signature, poster, book cover, panels, split screen, collage, frame, border, blurry, lowres
```

## Male om bildene som finnes (anbefalt)

Mal om de eksisterende bildene med et redigeringsverktøy (Qwen-Image-Edit, ChatGPT/GPT-Image eller Flux Kontext). Da beholder bildene motivet, og kapitlene henger fortsatt sammen med teksten. Last opp bildet sammen med denne prompten:

```
Repaint this entire picture as a Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book. Keep exactly the same scene, composition, characters, number of characters, poses, clothing colors and layout, including the calm, darker lower part. Replace any photographic, glossy or 3D look with flat gouache paint and visible brush strokes. Make all faces simple and friendly. No text.
```

Kapittelbildene bruker prompten over. Bok- og bakgrunnsbildene bruker den samme prompten uten «including the calm, darker lower part». Figurene skal ha «and the plain white background» der, og må klippes ut etterpå.

## Lage nye bilder fra tekst

| Type | Størrelse | Antall |
|---|---|---|
| Kapittelbilder `assets/kap/*.jpg` | 768x1344, stående | 47 |
| Bakgrunner `bg_*.jpg` | 768x1344, stående | 2 |
| Bokbilder `bok_*.jpg` | 1344x768 (lagres 896x512) | 10 |
| Figurer, Polka, pepperkake og stjerne `*.png` | 1024x1024, hvit bakgrunn, klippes ut | 12 |

### Kapittelbilder

**gaven_1** (768x1344)

```
A young woman of about twenty with very long, wavy chestnut-brown hair falling to her knees, wearing a plain grey dress, sits by a small frosted window counting a few coins on her palm, snow falling outside over New York rooftops at dusk. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**gaven_2** (768x1344)

```
The same young woman of about twenty with very long, wavy chestnut-brown hair, wearing an old brown coat and a small brown hat, hurries along a snowy New York street toward a shop with a hanging sign, gas lamps glowing in the evening. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**gaven_3** (768x1344)

```
A thin young man of about twenty-two with short dark hair, wearing a worn dark overcoat and no gloves, stands still in an open doorway with snow on his shoulders, staring at the same young woman, now with short tight chestnut-brown curls and a plain grey dress. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**gaven_4** (768x1344)

```
The young woman with short chestnut-brown curls and a plain grey dress holds two shining tortoiseshell hair combs with small glittering stones, while the thin young man with short dark hair and a worn dark overcoat smiles gently beside her, a single candle lighting their faces. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**gaven_5** (768x1344)

```
Three wise men in long robes on camels follow a bright star across a deep blue night sky above a distant small town. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grantreet_1** (768x1344)

```
A small young spruce tree stands alone in a snowy forest clearing at the top of the picture, while a white hare leaps over its tip beneath tall dark spruces. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grantreet_2** (768x1344)

```
Two men in long wool coats and fur hats lift a small young spruce tree onto a wooden sled in falling snow, with sparrows on a branch nearby. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grantreet_3** (768x1344)

```
A small young spruce tree glows with many lit candles, red apples and a golden star on top, with children in old-fashioned party clothes dancing around it. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grantreet_4** (768x1344)

```
A small young spruce tree with dry branches and a golden star lies in a corner, lit by a thin beam of moonlight, while two small grey mice sit listening. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grantreet_5** (768x1344)

```
Bright sparks from a small courtyard fire rise toward a night sky full of stars, past an old farmhouse roof. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**grotnissen** (768x1344)

```
A little norwegian barn gnome with a red cap happily eating a bowl of rice porridge with a lump of butter in a cozy barn with cows and hay, a girl with a lantern smiling at the door. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**julenatt** (768x1344)

```
A jolly round santa claus with a big sack in a cozy old living room at night, filling christmas stockings on a fireplace mantel, a decorated tree, moonlight through the window. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**julesang** (768x1344)

```
A grumpy old victorian man in a nightgown and nightcap smiling for the first time, opening a window on a snowy christmas morning above an old english street, a small boy with a crutch waving below. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kjetta** (768x1344)

```
A big friendly white polar bear sleeping by a warm iron stove in an old norwegian log farmhouse on christmas eve, small funny trolls with long noses peeking in through the door, snowy mountains through the window. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kornbandet** (768x1344)

```
Many small cheerful birds, sparrows and bullfinches, eating from a golden sheaf of grain on a pole in deep snow outside a red norwegian farmhouse, two girls watching from the window. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kvernen_1** (768x1344)

```
A thin poor man in his thirties with a short brown beard, a patched grey wool coat and a red knitted cap walks away from a big snowy farmhouse with warm lit windows, carrying a ham under his arm. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kvernen_2** (768x1344)

```
An old man with a long white beard and a brown hooded cloak stands by a woodpile in a snowy spruce forest, pointing toward a steep rock face with a glowing open door, while a thin poor man in his thirties with a short brown beard, a patched grey wool coat and a red knitted cap holds a ham. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kvernen_3** (768x1344)

```
A small old stone hand mill on a wooden table in a humble log cabin pours out lit candles, a white tablecloth and Christmas food, while a thin poor man in his thirties with a short brown beard, a patched grey wool coat and a red knitted cap and his surprised wife in a blue dress and headscarf watch. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kvernen_4** (768x1344)

```
A stout rich man with a black beard and a black fur coat runs in panic from a farmhouse kitchen door as porridge and herring pour out behind him and down a snowy road. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**kvernen_5** (768x1344)

```
An old wooden sailing ship sinks low in a grey sea under a pale sky, its deck heaped with white salt around a small old stone hand mill. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_1** (768x1344)

```
Four sisters in an 1860s parlor gather by a glowing fireplace: Meg (16, long brown hair, dark green dress), Jo (15, tall, thick chestnut hair in a loose bun, maroon dress), Beth (13, light brown hair in a net, grey dress) and Amy (12, golden curls, light blue dress with a ribbon), with a pair of worn slippers by the hearth. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_2** (768x1344)

```
A kind mother (about 45, brown hair in a bun, grey wool dress) reads a letter by the fireplace while Meg (16, long brown hair, dark green dress), Jo (15, chestnut hair in a loose bun, maroon dress), Beth (13, light brown hair in a net, grey dress) and Amy (12, golden curls, light blue dress) huddle around her. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_3** (768x1344)

```
Early Christmas morning in a small bedroom, with Jo (15, chestnut hair in a loose bun, white nightgown) sitting up in bed holding a small red book near a frosty window. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_4** (768x1344)

```
Four sisters in warm cloaks carry baskets of bread and milk along a snowy street at dawn toward a small poor house, seen: Meg (16, long brown hair, dark green cloak), Jo (15, chestnut hair, maroon cloak), Beth (13, light brown hair, grey cloak) and Amy (12, golden curls, light blue cloak), with their mother (about 45, brown hair, grey cloak) beside them. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_5** (768x1344)

```
A candlelit attic stage, where a tall cardboard tower is toppling over and Jo (15, chestnut hair, fake black moustache, big boots) bows beside Meg (16, long brown hair, dressed as a grey-haired witch with a pot). One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**marchsostrene_6** (768x1344)

```
A festive dining table with pink and white ice cream, cakes, fruit and four large bouquets of hothouse flowers, while Meg (16, long brown hair, dark green dress), Jo (15, chestnut hair in a loose bun, maroon dress), Beth (13, light brown hair in a net, grey dress) and Amy (12, golden curls, light blue dress) stand amazed in the doorway. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**nordlyset** (768x1344)

```
A boy and a little candy cane character riding a small wooden sledge flying over a snowy norwegian village at night, green and purple northern lights in the sky, glowing windows. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_1** (768x1344)

```
A tall Christmas tree full of lit candles stands in an old-fashioned parlor, with an 8-year-old girl with long light-brown hair, a blue hair ribbon and a light-blue dress with a white collar, and a 7-year-old boy with short blond hair in a green jacket, gazing up at it. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_2** (768x1344)

```
The 8-year-old girl with long light-brown hair, a blue hair ribbon and a light-blue dress with a white collar holds a wooden nutcracker soldier with a big head, red jacket, black hat and white beard, a white ribbon tied around his jaw. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_3** (768x1344)

```
A large mouse king with seven heads, each wearing a small gold crown, rises in front of a tall wall clock showing midnight in a dark parlor. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_4** (768x1344)

```
The wooden nutcracker soldier with a big head, red jacket, black hat and white beard raises a small sword against the seven-headed mouse king, with rows of tin soldiers behind him. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_5** (768x1344)

```
A small old man with a white wig, a black patch over one eye and a long brown coat sits by the bed of the 8-year-old girl with long light-brown hair and a blue hair ribbon, telling a story by candlelight. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_6** (768x1344)

```
The wooden nutcracker soldier with a big head, red jacket, black hat and white beard stands in a doorway holding a candle and a small sabre, with seven tiny gold crowns over his arm. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_7** (768x1344)

```
The 8-year-old girl with long light-brown hair, a blue hair ribbon and a light-blue dress with a white collar walks hand in hand with the wooden nutcracker soldier through a forest of glowing Christmas trees with sugar-white snow on the branches. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**notteknekkeren_8** (768x1344)

```
A marzipan castle with many pastel towers rises above a town of gingerbread houses with chocolate roofs, and the 8-year-old girl with long light-brown hair, a blue hair ribbon and a light-blue dress stands at the gate with the wooden nutcracker soldier. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**pepperkakemannen** (768x1344)

```
A happy gingerbread man running along a snowy country road, an old woman, an old man, a cow and a horse running after him laughing, a little cottage with smoke from the chimney. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**polkastjerne** (768x1344)

```
A cute little candy cane character with a green scarf hopping across a cozy living room carrying a small golden star, a decorated christmas tree, a sleepy orange cat by the fireplace. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**skomakeren** (768x1344)

```
Two tiny happy elves in new little clothes dancing on a shoemaker's workbench at night by candlelight, small finished shoes, an old shoemaker and his wife peeking from the doorway. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_1** (768x1344)

```
High in a dark night sky, a grinning horned troll and his small troll friends fly upward carrying a large cracked mirror that bursts into glittering shards. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_2** (768x1344)

```
A tall pale woman with long white hair, a white fur cloak and a sparkling ice crown stands in a large white sleigh, holding a 9-year-old boy with short blond hair, a blue knitted sweater and a grey wool cap. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_3** (768x1344)

```
An 8-year-old girl with long brown hair in two braids and a red woollen coat stands among tall red roses in a sunny walled flower garden beside an old woman in a wide hat covered with flowers. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_4** (768x1344)

```
A big black crow sits on a snowy window ledge of a golden-lit palace, next to an 8-year-old girl with long brown hair in two braids and a red woollen coat. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_5** (768x1344)

```
Firelit robber hall, a 10-year-old girl with wild black curly hair and a brown fur vest laughs while tickling an old reindeer with big antlers under the chin with a feather, as an 8-year-old girl with long brown hair in two braids and a red woollen coat watches; white doves sleep on the rafters. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_6** (768x1344)

```
Under green and red northern lights at the top, a large reindeer with big antlers runs across the snow carrying an 8-year-old girl with long brown hair in two braids and a red woollen coat. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_7** (768x1344)

```
Glittering ice hall, an 8-year-old girl with long brown hair in two braids and a red woollen coat hugs a 9-year-old boy with short blond hair, a blue knitted sweater and a grey wool cap, sitting on a frozen lake among flat pieces of ice. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**snodronningen_8** (768x1344)

```
An 8-year-old girl with long brown hair in two braids and a red woollen coat and a 9-year-old boy with short blond hair, a blue knitted sweater and a grey wool cap sit hand in hand by an attic window full of blooming red roses, with snowfall and lit candles in the town windows outside. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**tomten** (768x1344)

```
A tiny old norwegian farm gnome with a long white beard and a red cap walking through deep snow on a quiet farm at night, big full moon and stars, a red barn and a sleeping horse in the stable door. One single continuous painting that fills the whole frame, wide and airy composition with the characters fairly small, calm darker and simpler tones toward the bottom. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

### Bakgrunner og bokbilder

**bg_stue** (768x1344)

```
vertical background, cozy norwegian living room on christmas eve at night: a stone fireplace with a warm crackling fire at the bottom, red and white knitted christmas stockings hanging on the mantel, a decorated christmas tree with warm fairy lights and a star on the side, a window with falling snow and a red paper star lamp, wooden walls, warm orange glow, calm open middle area. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bg_ute** (768x1344)

```
vertical background, a small snowy norwegian village at night, red and white wooden houses with glowing windows and colorful american style christmas lights on the roofs, a big decorated christmas tree in the town square, green northern lights in a dark blue starry sky, snow covered fir trees, gentle falling snow, open empty middle sky. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_kjetta** (1344x768)

```
a big friendly white polar bear sleeping by a warm stove in an old norwegian log farmhouse on christmas eve, small funny trolls with long noses peeking in through the door, snowy mountains outside. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_tomten** (1344x768)

```
a tiny old norwegian farm gnome with a long white beard and red cap walking through deep snow on a quiet farm at night under a big full moon and stars, red barn, sleeping horse in the stable door. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_grotnissen** (1344x768)

```
a little norwegian barn gnome with a red cap happily eating a bowl of rice porridge with a big lump of butter in a cozy barn with cows and hay, a girl with a lantern smiling at the door. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_pepperkakemannen** (1344x768)

```
a happy gingerbread man running along a snowy country road, an old woman, an old man, a cow and a horse running after him laughing, a cottage with smoke from the chimney. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_julenatt** (1344x768)

```
a jolly round santa claus with a big sack in a cozy living room at night, filling christmas stockings hanging on a fireplace mantel, a decorated tree, moonlight through the window. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_julesang** (1344x768)

```
a grumpy old victorian man in a nightgown and nightcap smiling for the first time, opening a window on a snowy christmas morning in an old english street, a small boy with a crutch waving. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_skomakeren** (1344x768)

```
two tiny happy elves in new little clothes dancing on a shoemaker's workbench at night, candlelight, small finished shoes, an old shoemaker and his wife peeking from the doorway. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_polkastjerne** (1344x768)

```
a cute little candy cane character with a green scarf hopping across a cozy living room carrying a small golden star, a decorated christmas tree, a sleepy orange cat, a fireplace. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_kornbandet** (1344x768)

```
many small cheerful birds, sparrows and bullfinches, eating from a golden sheaf of grain on a pole in deep snow outside a red norwegian farmhouse, two girls watching from the window. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**bok_nordlyset** (1344x768)

```
a boy and a little candy cane character riding a small wooden sledge flying over a snowy norwegian village at night, green and purple northern lights dancing in the sky, glowing houses. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

### Figurer

**hero** (1024x1024)

```
a cute little candy cane character named Polka, a peppermint candy cane with red and white diagonal stripes and a curved hook on top, happy eyes and rosy cheeks on the straight part, small smile, tiny green knitted scarf, two tiny stubby feet, jumping pose, front view. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**hero_happy** (1024x1024)

```
a cute little candy cane character, peppermint candy cane with red and white diagonal stripes and a curved hook on top, eyes closed in joy like ^ ^, wide open smiling mouth, tiny arms up cheering, tiny green knitted scarf, two tiny stubby feet, front view. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**pepperkake** (1024x1024)

```
a single heart shaped gingerbread cookie with white icing swirl decoration. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**stjerne** (1024x1024)

```
a shiny golden christmas star ornament with a cute smiling face, sparkles around it. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_nisse** (1024x1024)

```
a cute little norwegian farm gnome nisse, small old man with long white beard, red pointy knitted cap, grey wool jacket and brown knee pants, wooden clogs, holding a small bowl of rice porridge, full body standing, three-quarter view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_rein** (1024x1024)

```
a cute little reindeer calf with soft brown fur, small antlers, a red scarf, rosy cheeks, full body standing on all four hooves, side view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_snomann** (1024x1024)

```
a cute little snowman with a carrot nose, coal buttons, a blue knitted hat and red scarf, stick arms waving, full body, three-quarter view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_pepperkakemann** (1024x1024)

```
a cute little gingerbread man cookie character with white icing details, gumdrop buttons, big happy eyes, waving, full body standing, front view. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_marsipangris** (1024x1024)

```
a cute little pink marzipan pig candy with a little red bow, shiny sugary surface, full body standing on four legs, side view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_isbjorn** (1024x1024)

```
a cute little polar bear cub with fluffy white fur, a red and white knitted christmas sweater, rosy cheeks, full body standing on hind legs, three-quarter view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_rev** (1024x1024)

```
a cute little white arctic fox with a big fluffy tail, tiny green elf hat, rosy cheeks, full body standing on all four paws, side view facing right. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```

**fig_ugle** (1024x1024)

```
a cute little snowy owl, round white fluffy body with small grey speckles, tiny red scarf, big round yellow eyes, full body standing, front view. Single character, full body, centered, on a plain flat pure white background, no ground shadow, clean edges so it can be cut out. Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded shapes, characters with simple friendly faces (small dark dot eyes, rosy cheeks, soft smile), warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, warm candlelight glow, cozy, calm and tender, like a classic Scandinavian picture book.
```
