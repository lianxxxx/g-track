# Learn

Mga natutunan sa bawat step, simple Taglish.

## Step 1: 2026 stays

**Ano ang ginawa.** May year picker na ang Wrapped. Dati, current UTC year lang ang binabasa nito, kaya pagdating ng January 1, 2027 (8:00 AM sa Pinas) mawawala ang 2026 sa page kahit nasa database pa. Ngayon, binabasa nito lahat ng naka-save na araw, inaalam kung aling years ang may contributions, at yung pinakabago ang bubuksan. Lalabas mag-isa ang 2027 pag may unang contribution na. Yung year na walang data, 404.

**3 pinaka-importanteng files**

1. `src/lib/wrapped.ts`: lahat ng logic ng year. Pure functions, walang database, kaya madaling i-test sa kahit anong petsa.
2. `src/db/queries/wrapped.ts`: kumukuha ng rows sa database, tapos ipinapasa sa logic.
3. `tests/wrapped.test.ts`: naka-set ang oras sa January 1, 2027 at chine-check na buo pa ang 2026.

**Pinakamahirap na decision.** Ano ang gagawin sa 2025. May data ka na mula 2025, pero huling mga buwan lang, kasi isang taon lang pabalik ang binibigay ng GitHub. Hindi ko tinago, pero sinasabi ng page at ng picture kung anong dates lang ang sakop, tapos naka-dim ang mga buwang walang data. Mas okay yun kaysa magmukhang wala kang ginawa buong 2025.

**Ano ang pwedeng masira**

- Pag nag-off ka ng private contributions sa GitHub, o may binurang repo, pwedeng bumaba ang bilang ng 2026 sa susunod na sync. Hindi nabubura ang araw, pero sinusunod natin ang bilang ng GitHub.
- UTC ang basehan ng bagong taon. Ang commit mo ng 7:00 AM ng January 1 ay bilang na sa 2027 sa calendar, pero ang event nito (repos at mix) ay nasa 2026 pa.
- Huwag gamitin sa local test ang database na nasa `.env`. Gumamit ng throwaway na database para hindi magalaw ang totoong data.

**3 tanong**

1. Bakit nawala sana ang 2026 kung hindi naman ito binubura?
2. Bakit hiwalay ang `src/lib/wrapped.ts` sa database query?
3. Bakit ligtas ang 2026 kahit mag-sync araw-araw sa 2027?

**Sagot**

1. Kasi ang query ay "January 1 ng current year pataas" lang. Nandun ang data, hindi lang binabasa.
2. Para matest ang logic nang walang database, at mapeke ang petsa. Ipapasa mo lang ang `now`.
3. Kasi upsert ang sync: dagdag kung bago ang araw, update kung meron na. Walang delete.

## Step 2: Story cards

**Ano ang ginawa.** Yung listahan ng facts sa Wrapped, naging cards na sina-swipe. Isang fact bawat card, at ang roast ang huli at pinakamalaki. Lahat ng drawing gawa sa contribution squares, at may isang square na may mukha na kasama mo sa bawat card. Ganun din ang public na `/wrapped`, pero gawa-gawang data ang laman.

**3 pinaka-importanteng files**

1. `src/lib/wrapped-cards.ts`: anong cards ang lalabas at anong sasabihin. Walang React, kaya madaling i-test.
2. `src/components/wrapped-art.tsx`: ang mga drawing, isang SVG bawat card.
3. `src/components/wrapped-story.tsx`: ang pag-swipe, arrow keys at buttons. Ito lang ang kailangan ng JavaScript sa browser.

**Pinakamahirap na decision.** Anong gagawin pag tie. Dati, pag parehong busy ang Sunday at Wednesday, laging Sunday ang panalo kasi nauna lang sa listahan. Mali yun. Ngayon, pag tie, walang panalo, kaya hindi lalabas ang card na yun. Mas okay ang kulang ng isang card kaysa maling fact.

**Ano ang pwedeng masira**

- Pag hinabaan mo ang text sa card, pwedeng tumama sa drawing. I-check sa 320px.
- 44 squares lang ang kasya sa streak drawing. Pag mas mahaba ang streak, sinasabi ng card na naubusan ng lugar ang snake.
- Bagong card? Idagdag sa `CardId`. Magrereklamo ang TypeScript kung wala pa itong drawing.

**3 tanong**

1. Bakit native scroll ang gamit at hindi carousel library?
2. Paano nalalaman ng page kung aling card ang nasa gitna?
3. Bakit walang repo card sa public na `/wrapped`?

**Sagot**

1. Kasi kaya na ng browser ang swipe at snap (CSS scroll snap). Mas konting code, at natural ang galaw sa phone.
2. Pag tumigil ang scroll, hinahanap ng code ang card na pinakamalapit sa gitna.
3. Kasi sinasabi ng page na hindi pinapakita sa public ang repo names. Dapat tugma ang example sa pangako.

## Step 3: Save

**Ano ang ginawa.** Pwede nang i-save ang Wrapped bilang 1080x1920 na JPEG (pang-story) o PDF, kasama ang month chart. Kung anong year ang nakapili, yun ang mase-save. Walang repo names sa files.

**3 pinaka-importanteng files**

1. `src/lib/wrapped-saved.ts`: pumipili kung ano lang ang pwedeng lumabas sa file. Dito hinaharang ang repo names.
2. `src/components/wrapped-poster.tsx`: ang itsura ng picture.
3. `src/app/dashboard/wrapped/image/route.tsx`: gumagawa ng JPEG o PDF pag pinindot ang save.

**Pinakamahirap na decision.** Paano gumawa ng PDF nang walang bagong library. Kaya ng PDF na magdala ng JPEG nang buo, kaya mga 40 lines lang ang kailangan (`src/lib/pdf.ts`). Ang kapalit: picture ang laman ng PDF, kaya hindi mo ma-select ang text.

**Ano ang pwedeng masira**

- Pag may bagong field sa `savedWrapped` na may repo name, lalabas ito sa file. Kaya may test na gumagawa ng totoong picture at hinahanap ang repo names.
- Limitado ang kaya ng `next/og`: inline styles lang, at bumabagal bawat SVG (mga 0.25 seconds isa). Kaya mga simpleng box ang bullets.
- Basic Latin letters lang ang font. Pag may emoji o Japanese ang pangalan, username na lang ang lalabas, kasi hihingi sana ng font ang `next/og` sa Google at masasama ang pangalan mo.
- Naka-lista na ang `sharp` sa `package.json`. Kasama na ito dati ng Next, pero direkta na natin itong gamit, kaya huwag tanggalin.

**3 tanong**

1. Bakit JPEG at hindi PNG?
2. Bakit hiwalay ang `savedWrapped` at hindi na lang ipinasa ang buong `wrapped` sa poster?
3. Paano natin nasigurong gumagana ang test para sa repo names?

**Sagot**

1. Yun ang tinatanggap ng halos lahat ng story apps, at maliit ang file. PNG lang ang kaya ng `next/og`, kaya si `sharp` ang nagko-convert.
2. Para hindi makarating sa poster ang repo names. Hindi mo maisusulat sa picture ang hindi mo natanggap.
3. Sinadya naming ilagay ang repo name sa picture. Bumagsak ang test. Tapos ibinalik namin sa tama.
