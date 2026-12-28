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
