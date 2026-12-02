# Motion: lägesbilden som video (prototyp)

En 37 sekunder lång video (1920×1080, 30 fps) byggd med [Remotion](https://www.remotion.dev/) ur den skarpa
ögonblicksbilden i `snapshots/`. Ingenting räknas om: index, tillstånd och percentiler är ögonblicksbildens egna.

1. **Titel.** Frågan: var ändras takten?
2. **Serie för serie.** Takt mot förändring i takt, båda som percentil mot seriens egen historik. Grenarna kommer in en
   i taget. Glyf och ord bär riktningen, färgen bara förstärker (blått mer takt, orange mindre, grått oförändrat),
   samma palett som hemsidan (`web/src/lib/design/tokens.ts`).
3. **Diffusionsindex per gren.** Punkterna flyger in i sin grens stapel. Gränserna 0,33 och 0,67 och kravet på minst
   tre källfamiljer kommer från ögonblicksbildens `rules`. Grenar utan tillstånd ritas streckade.
4. **Läget.** Samma mening som startsidan, och förbehållet från T1 att tillstånden beskriver men inte är visade att
   förutsäga.

Bara serier med `publish=True` och percentil blir punkter. Övriga räknas i indexet som i ögonblicksbilden, och
videon säger hur många som visas (43 av 56 för 2026-11).

## Köra

```bash
pip install -e ../..            # extract.py läser katalogen för publish-flaggan
npm install
python extract.py --month 2026-11   # skriver src/data.json (gitignorerad)
npm run studio                  # förhandsvisning i webbläsaren
npm run render                  # out/lage.mp4
```

I molnmiljön utan nedladdad Chrome: lägg till
`--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## Licens

Remotion är gratis för privatpersoner och små organisationer, men kräver företagslicens för större bolag (se
remotion.dev/license). Kontrollera innan videon används kommersiellt.
