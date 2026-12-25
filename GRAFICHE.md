# Grafiche da far creare

Ogni immagine ha un **nome** fisso. Quando la metti nell'app sostituisce il disegno attuale; quelle che mancano restano come sono, quindi puoi farle anche una alla volta.

## Come si usano

1. Copia il prompt nel generatore che preferisci (Gemini, ChatGPT, Midjourney, Firefly...). I prompt sono in inglese perché di solito rendono meglio.
2. Salva il file con il nome indicato e caricalo in `docs/img/`.
3. Aggiungi una riga in `docs/js/art.js`, per esempio `renna: 'img/renna.webp',`. Per i nomi con il trattino servono gli apici: `'renna-vola': 'img/renna-vola.webp',`.

In alternativa manda le immagini a Claude: le ritaglia, le alleggerisce e le collega.

**Per avere uno stile unico:** genera prima la copertina, poi allegala come riferimento di stile a tutte le altre richieste. **Peso:** WebP, sotto i 150 KB per i disegni e sotto i 300 KB per copertina e sfondi. **Trasparenza:** se il generatore non la fa, chiedi uno sfondo verde uniforme e lo si toglie dopo.

## 1. Le più importanti

Sono quelle che cambiano di più l'aspetto dell'app.

### `copertina`

Prende il posto dell'albero di pacchi nella pagina iniziale. Formato: 1600 x 1300, sfondo trasparente.

```text
Two original round mascots, one red and one yellow, bumping foreheads in a playful rivalry, determined grumpy eyebrows, tiny scarves, standing on top of a pyramid of colorful wrapped gift boxes, a small white crown floating between them, sparks where their heads touch. Transparent background (PNG with alpha), full scene visible with small margin. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `anteprima.jpg`

È l'immagine che appare quando mandi il link su WhatsApp. Basta sostituire il file `docs/img/anteprima.jpg`, senza toccare `art.js`. Formato: 1200 x 630, JPG.

```text
Wide banner: two original round mascots, one red and one yellow, bumping foreheads on the right side, gift boxes and confetti around them, small white crown above, deep holly red background with soft glow and falling snow, large empty area on the left third for a title. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `sfondo-natale`

Fondale dei giochi d'azione con il tema Natale. Formato: 1080 x 1440, verticale.

```text
Vertical night landscape for a mobile game background: deep blue sky with a big pale moon in the upper right, soft stars, distant hills with fir trees, tiny snowy village with lit windows only in the bottom fifth. Middle area calm and low contrast because gameplay happens there. No characters. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `sfondo-neutro`

Lo stesso fondale per il tema Tutto l'anno. Formato: 1080 x 1440, verticale.

```text
Vertical sunset landscape for a mobile game background: purple to orange sky, large pale sun in the upper right, layered hills, tiny town with lit windows only in the bottom fifth. Middle area calm and low contrast because gameplay happens there. No characters, no snow, no winter elements. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

## 2. Personaggi e oggetti dei giochi

Sostituiscono i disegni semplici dentro le partite.

### `renna-vola`

La renna in volo tra i camini. Deve guardare verso destra. Formato: 1000 x 800, sfondo trasparente.

```text
Original cartoon reindeer flying to the right, side view, full body, legs stretched, red nose, small yellow scarf blowing back, cheerful focused expression. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `renna`

Icona e giochi della corda e della folla. Formato: 512 x 512, sfondo trasparente.

```text
Original cartoon reindeer face, front view, big antlers, red round nose, friendly eyes. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `pupazzo`

Gira la corda e compare nella folla. Formato: 512 x 512, sfondo trasparente.

```text
Original cartoon snowman, front view, two snowballs, red scarf, carrot nose, small teal hat, one twig arm raised. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `sacco`

Il sacco con cui si prendono i pacchi. L'apertura è in alto. Formato: 800 x 620, sfondo trasparente.

```text
Open red gift sack seen from the front, wide open mouth at the top with a thick yellow trim, soft folds, empty inside. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `carbone`

Da evitare in Acchiappa i pacchi. Formato: 400 x 400, sfondo trasparente.

```text
Lump of dark coal with a mischievous angry face, faceted shape, light grey rim highlight so it stands out on a dark blue background. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `regalo`

Il pacco che cade, il premio del trenino e l'icona dei regali. Formato: 512 x 512, sfondo trasparente.

```text
Teal gift box with yellow ribbon and big bow, slight three quarter view. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `regalo-oro`

Il pacco raro che vale triplo in Acchiappa i pacchi. Formato: 512 x 512, sfondo trasparente.

```text
Golden gift box with red ribbon and big bow, slight three quarter view, a few sparkles. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Same style, palette and rendering as the reference image. No text, no letters, no numbers, no logos, no watermark.
```

### `slitta`

La slitta sul ghiaccio, vista di lato verso destra. Formato: 512 x 512, sfondo trasparente.

```text
Small red sleigh with golden runners, side view facing right, one teal gift inside. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

## 3. Le icone

Compaiono sui pacchi, nel memory, nella cassaforte e nell'intruso. Tutte 512 x 512 con sfondo trasparente. `calza`, `bastoncino` e `guanto` devono essere **asimmetrici**, altrimenti Trova l'intruso diventa impossibile.

### `stella`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Golden five pointed star with rounded tips and a soft highlight. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `albero`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Decorated fir tree with three tiers, colored baubles, yellow star on top. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `campana`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Golden bell with red bow. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `pallina`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Red Christmas bauble with a white wavy band and golden cap. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `candela`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Pink candle with a warm flame on a small holder. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `fiocco`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Light blue snowflake with six thick rounded arms. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `calza`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Red Christmas stocking with white cuff, toe clearly pointing right. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `bastoncino`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Red and white candy cane, hook clearly opening to the right. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `guanto`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Purple mitten with white cuff, thumb clearly on the right side. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `lucchetto`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Golden closed padlock with burgundy keyhole. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `orologio`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Teal stopwatch with white face and burgundy hands, no numerals. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `numeri`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Four rounded puzzle tiles in yellow, pink, teal and red with simple math symbols shaped as plus and minus. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No words, no logos, no watermark. Original characters only.
```

### `fumetto`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
White speech bubble with a red question mark shape. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No words, no logos, no watermark. Original characters only.
```

### `lettere`

Icona. Formato: 512 x 512, sfondo trasparente.

```text
Two wooden letter tiles, slightly overlapping, with abstract letter-like strokes. Single isolated object, centered, fully visible, small even margin, transparent background (PNG with alpha), no ground shadow. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

## 4. Copertine dei 29 giochi

Quando c'è la copertina, il pacco nella griglia la mostra al posto dell'icona, e la stessa immagine apre la scheda del gioco. Tutte 1024 x 1024, senza trasparenza. Conviene farle tutte insieme, o per niente: mescolate alle icone stonano.

### `gioco-renna`

Renna tra i camini. Formato: 1024 x 1024.

```text
Game cover icon: a reindeer flying between two brick chimneys covered with snow. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-quiz`

Quiz. Formato: 1024 x 1024.

```text
Game cover icon: a golden trophy with a big glowing light bulb above it. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-memoria`

Coppie. Formato: 1024 x 1024.

```text
Game cover icon: two face-up cards showing the same red bauble, other cards face down. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-cassaforte`

Cassaforte. Formato: 1024 x 1024.

```text
Game cover icon: a small round safe door with four colored dials, light coming from the crack. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-regali`

Acchiappa i pacchi. Formato: 1024 x 1024.

```text
Game cover icon: an open red sack catching falling gift boxes, one lump of coal on the side. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-indovinelli`

Indovinelli. Formato: 1024 x 1024.

```text
Game cover icon: a mysterious owl wearing round glasses, with a question mark shaped feather. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-ghiaccio`

Slitta sul ghiaccio. Formato: 1024 x 1024.

```text
Game cover icon: a red sleigh sliding on a frozen lake between grey rocks, curved trail behind. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-luci`

Ripeti le luci. Formato: 1024 x 1024.

```text
Game cover icon: four big glowing light bulbs in red, yellow, green and blue, one shining brighter. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-anagrammi`

Lettere mescolate. Formato: 1024 x 1024.

```text
Game cover icon: wooden tiles tumbling in the snow, blank faces. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-riflessi`

Palla di neve al volo. Formato: 1024 x 1024.

```text
Game cover icon: a gloved hand catching a snowball in mid air, speed lines. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-intruso`

Trova l'intruso. Formato: 1024 x 1024.

```text
Game cover icon: a row of identical red stockings with one mirrored, magnifying glass over it. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-alberello`

Accendi le luci. Formato: 1024 x 1024.

```text
Game cover icon: a fir tree half lit and half dark, a finger pressing a bulb. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-cronometro`

Il secondo esatto. Formato: 1024 x 1024.

```text
Game cover icon: a big stopwatch with a thumb pressing the button, sparks. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-serie`

Che numero viene dopo. Formato: 1024 x 1024.

```text
Game cover icon: a row of stepping stones growing in size, the last one missing with a glowing outline. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-puzzle`

Puzzle scorrevole. Formato: 1024 x 1024.

```text
Game cover icon: a three by three sliding tile puzzle of a star, one empty slot, one tile moving. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-trenino`

Il trenino dei regali. Formato: 1024 x 1024.

```text
Game cover icon: a toy train curving, its wagons loaded with gift boxes. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-parola`

La parola nascosta. Formato: 1024 x 1024.

```text
Game cover icon: five blank tiles in a row, one green, one yellow, three grey, a magnifying glass. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-torre`

La torre di pacchi. Formato: 1024 x 1024.

```text
Game cover icon: a tall wobbly tower of gift boxes, one more dropping from above. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-filo`

Il filo delle luci. Formato: 1024 x 1024.

```text
Game cover icon: a tangled string of lights forming a path to a glowing star. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-unisci`

Unisci i pacchi. Formato: 1024 x 1024.

```text
Game cover icon: two identical gift boxes colliding and merging into a bigger one with a burst. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-sudoku`

Sudoku lampo. Formato: 1024 x 1024.

```text
Game cover icon: a small grid board with colored round tokens and a lightning bolt. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-impronte`

Impronte nella neve. Formato: 1024 x 1024.

```text
Game cover icon: glowing footprints on some snow tiles of a grid, moonlight. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-campo`

Sotto la neve. Formato: 1024 x 1024.

```text
Game cover icon: a small red flag planted in snow, a coal lump with a fuse half buried. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-colori`

Colore bugiardo. Formato: 1024 x 1024.

```text
Game cover icon: a paint bucket with a sly face pouring a different color than its label. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-calcolo`

Conti a raffica. Formato: 1024 x 1024.

```text
Game cover icon: an abacus with beads flying off at speed, sparks. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-piramide`

La piramide dei conti. Formato: 1024 x 1024.

```text
Game cover icon: a pyramid of ten blank gift boxes, three in a diagonal line glowing. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in teal, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-corda`

Salta la corda. Formato: 1024 x 1024.

```text
Game cover icon: a reindeer jumping over a rope swung by two snowmen. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in purple, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-taglio`

Il taglio perfetto. Formato: 1024 x 1024.

```text
Game cover icon: a cake being sliced exactly by a big knife, clean cut, crumbs flying. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in blue, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```

### `gioco-folla`

Conta la folla. Formato: 1024 x 1024.

```text
Game cover icon: a busy crowd of reindeer, snowmen and little trees crossing in both directions. Square composition, one clear subject centered in the upper two thirds, readable at 150 pixels, simple flat background in holly red, bottom quarter left plain because a label covers it. Style: modern flat vector illustration with soft shading, chunky rounded shapes, thick clean silhouettes, subtle grain, warm playful party-game mood. Limited palette: holly red #D0103A, ribbon yellow #FFCF33, teal #0B6F71, purple #7B3FA0, blue #2459A6, blush pink #FFDBE3, dark burgundy #4A0A1F for outlines and details. No text, no letters, no numbers, no logos, no watermark. Original characters only.
```
