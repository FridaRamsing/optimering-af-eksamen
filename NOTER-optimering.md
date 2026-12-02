# Optimering af eksamensprojektet – samlet dokumentation

Dokumentet beskriver **hvad** der er ændret, **hvorfor** det er ændret, og **hvordan** løsningerne virker. Det kan bruges som noter, opslagsværk og forberedelse til eksamen.

**Det her projekt = det afleverede projekt + forbedringerne i dokumentet.** Det afleverede projekt er ikke ændret.

**Sådan læser du det:**

- **Punkt 1-7** forklarer hver forbedring: problem, løsning og begreber.
- **Punkt 8** gennemgår de vigtigste stykker kode trin for trin.
- **Punkt 9** handler om Supabase, opsætning og iCloud.
- **Punkt 10-12** indeholder fejl og læring, alle ændrede filer og eksamensspørgsmål.
- **Ordlisten** til sidst forklarer begreberne kort.

I VS Code kan du vise dokumentet pænt med **Cmd + Shift + V**.

## Indhold

- [Sådan er projektet bygget](#sådan-er-projektet-bygget)
- [Overblik](#overblik)
- [1. Køsiden er med i flowet](#1-køsiden-er-med-i-flowet)
- [2. Billeder på køsiden (venter)](#2-billeder-på-køsiden-venter)
- [3. Ingen QR-kode på betalingssiden](#3-ingen-qr-kode-på-betalingssiden)
- [4. Fast header](#4-fast-header)
- [5. 404-side](#5-404-side)
- [6. Tilgængelighed (a11y)](#6-tilgængelighed-a11y)
- [7. Bedre filtrering og sortering](#7-bedre-filtrering-og-sortering)
- [8. Kodegennemgang](#8-kodegennemgang)
- [9. Opsætning, Supabase og iCloud](#9-opsætning-supabase-og-icloud)
- [Test og resultater for punkt 1-6](#test-og-resultater-for-punkt-1-6)
- [Kendte mangler](#kendte-mangler)
- [10. Fejl og læring](#10-fejl-og-læring)
- [11. Alle ændrede filer](#11-alle-ændrede-filer)
- [12. Eksamensspørgsmål og svar](#12-eksamensspørgsmål-og-svar)
- [Ordliste](#ordliste)
- [Kort forklaring til eksamen](#kort-forklaring-til-eksamen)

---

## Sådan er projektet bygget

Det er nemmere at forstå ændringerne, når man kender projektets opbygning.

### Teknologierne

| Teknologi | Hvad bruges den til? |
|---|---|
| **React** | Bygger siden af komponenter, altså genbrugelige dele. |
| **Next.js** (App Router) | Laver sider ud fra mapper og filer og bygger den færdige hjemmeside. |
| **CSS Modules** | Holder styling adskilt. `.knap` i én fil påvirker ikke `.knap` i en anden. |
| **Supabase** | Database, login og nogle af billederne. |
| **Lottie** | Viser animationer fra JSON-filer, for eksempel stjernen i køen. |
| **GitHub Pages** | Er sat op til at vise den færdige hjemmeside online. |

### Mapperne

| Mappe | Indhold |
|---|---|
| `app/` | Sider. `app/koe/page.js` bliver til adressen `/koe`. |
| `app/components/` | Komponenter, der kan bruges på siderne. |
| `lib/` | Hjælpefunktioner og egne hooks uden udseende. |
| `public/` | Billeder, ikoner og animationer. |

En mappe i firkantede parenteser er en **dynamisk route**. `app/events/[id]/page.js` kan både være `/events/8` og `/events/12`, hvor `id` er den del, der skifter.

### Fra database til skærm

GitHub Pages kan vise færdige filer, men kan **ikke køre en Next.js-server**. Derfor bygges siden med **statisk eksport** (`output: "export"`), og de aktuelle events hentes i browseren:

```text
1. npm run build laver færdige HTML-, CSS- og JavaScript-filer
2. Brugeren åbner siden
3. React gør siden interaktiv i browseren (hydration)
4. useHent henter data fra Supabase
5. React viser data på siden
```

Under build hentes der også nogle data, så Next.js ved, hvilke eventsider der skal laves, og hvad de skal hedde. Kommer der et **nyt event** i Supabase, skal siden bygges igen, før eventet får sin egen statiske side.

### Server Components og Client Components

| | Server Component | Client Component |
|---|---|---|
| Hvordan? | Standard i App Router | `"use client"` øverst i filen |
| Kan bruge | `metadata` og data under build | State, effects, klik og browserfunktioner |
| Komponentens egen kode i browseren? | Nej | Ja |
| Eksempel | `app/not-found.js` | `FilterPanel.js` |

Da siden er statisk, kører Server Components **under build** i den færdige udgave. Next.js kan også lave den første HTML til Client Components på forhånd. `"use client"` betyder derfor ikke, at komponenten **kun** kører i browseren.

Vi bruger kun `"use client"`, når det er nødvendigt. Det kan give mindre JavaScript i browseren.

### Tre steder at gemme information

| Sted | Bruges til | Eksempel |
|---|---|---|
| **State** (`useState`) | Midlertidige ting i en komponent | Om filterpanelet er åbent |
| **URL** | Valg, der skal overleve genindlæsning og kunne deles | Event, dato, filtre og sortering |
| **Supabase** | Data, der skal gemmes permanent | Events, billetter og favoritter |

---

## Overblik

| Punkt | Status | Vigtigste filer |
|---|---|---|
| 1. Køsiden med i flowet | Færdig | `DatoVaelger.js`, `KoeSlider.js`, `lib/useAfslut.js` |
| 2. Billeder på køsiden | **Venter**, billederne skal findes | – |
| 3. Ingen QR-kode på betalingssiden | Færdig | `Billet.js`, `PladsVaelger.js` |
| 4. Fast header | Færdig | `Header.module.css`, `globals.css` |
| 5. 404-side | Færdig | `app/not-found.js`, `app/not-found.module.css` |
| 6. Tilgængelighed (a11y) | Automatisk test: 86 → 0 forekomster | Flere filer, se punkt 6 |
| 7. Bedre filtrering og sortering | Færdig | `Dropdown.js`, `KalenderFelt.js`, `FilterPanel.js`, `lib/eventFiltre.js`, `lib/dato.js` |

Komponenterne ligger i `app/components/`.

---

## 1. Køsiden er med i flowet

### Problemet

Der var to fejl:

1. Datovælgeren sendte brugeren direkte til `/pladser`, så køen blev sprunget over.
2. Åbnede man selv `/koe`, sendte køen brugeren til `/pladser` **uden** event og dato. Så vidste pladssiden ikke, hvilket event det handlede om.

```text
Før:  Event → Pladser → Login (hvis nødvendigt) → Betaling → Bekræftelse
Nu:   Event → Kø → Pladser → Login (hvis nødvendigt) → Betaling → Bekræftelse
```

### Løsningen

**Trin 1: Datovælgeren sender brugeren i kø** (`DatoVaelger.js`)

```js
router.push(lavUrl("/koe", { event: eventId, dato: valgtId }));
// Resultat: /koe?event=8&dato=16
```

Vi genbruger `lavUrl` fra `lib/filterUrl.js`, så vi ikke skal sætte URL'en sammen i hånden. Funktionen udelader tomme værdier.

**Trin 2: Køen læser valget og sender det videre** (`KoeSlider.js`)

```js
const { event, dato } = Object.fromEntries(useSearchParams());

router.replace(lavUrl("/pladser", { event, dato }));
```

- `useSearchParams()` læser det, der står efter `?` i URL'en.
- `Object.fromEntries()` laver det om til et objekt: `{ event: "8", dato: "16" }`.
- Vi bruger **destructuring** til at hente `event` og `dato` ud af objektet.

**Trin 3: `Suspense` rundt om `KoeSlider`** (`app/koe/page.js`)

Siden bliver bygget til statiske filer, før nogen besøger den. På det tidspunkt kender Next.js ikke URL-parametrene. `Suspense` gør, at resten af siden kan bygges på forhånd, mens `KoeSlider` først bliver vist i browseren.

### Hvorfor `push` det ene sted og `replace` det andet?

| Metode | Hvad sker der i browserhistorikken? | Hvor bruges den? |
|---|---|---|
| `router.push` | Tilføjer en ny side | Event → kø |
| `router.replace` | Erstatter den nuværende side | Kø → pladser |

Når brugeren trykker tilbage fra pladssiden, kommer de til **eventet**. Med `push` ville de komme tilbage i køen og blive sendt frem igen.

### Hvorfor ligger valget i URL'en?

- Valget bliver bevaret, hvis man genindlæser siden.
- Resten af købsflowet bruger allerede samme metode.
- Vi behøver ikke global state, for eksempel Context.

En bruger kan selv ændre en URL. Derfor må man ikke stole på den til ting som pris eller rettigheder. Den kontrol skal ske i databasen eller på en server.

### Ekstra fejl: man kunne sidde fast

Før gik brugeren først videre, når Lottie sendte hændelsen `complete`. Men `lottie-react` starter **ikke** animationen automatisk, hvis brugeren har slået *Reducer bevægelse* til på sin enhed. En animation, der aldrig starter, bliver heller aldrig færdig. Derfor kom man ikke videre fra **køen** eller fra **"Vi behandler dit køb"**.

Løsningen er vores egen **custom hook**, `useAfslut`. Den bruges begge steder:

```js
const afslut = useAfslut(gaaTilPladser, MAKS_VENTETID);

<Lottie subscriptions={{ complete: afslut }} />
```

Brugeren går videre, når det **første** af de to sker:

- animationen er færdig
- den maksimale ventetid er gået: 12 sekunder i køen eller 10 sekunder ved betaling

Det kaldes en **fallback**: en plan B, hvis det normale ikke sker.

| Del af hooken | Hvorfor? |
|---|---|
| `useRef` (`erAfsluttet`) | Husker, om vi allerede er gået videre, så det kun sker én gang. En ref ændrer ikke det, der vises, så den giver ingen ny rendering. |
| `useRef` (`nyesteOnFaerdig`) | Gemmer den nyeste funktion, uden at timeren starter forfra. |
| `useEffect` | Starter timeren, når komponenten er vist. |
| `clearTimeout` i `return` | **Oprydning (cleanup):** stopper timeren, hvis man forlader siden. Ellers kunne man blive sendt videre senere. |
| `useCallback` | Beholder den samme `afslut`-funktion mellem renderinger, så timeren ikke starter forfra. |

---

## 2. Billeder på køsiden (venter)

Vi har ikke ændret billederne endnu. Køsidens nuværende billede ligger allerede i projektet og ikke i Supabase:

```text
public/assets/images/anne-linnet-koe-billede.jpg
```

I koden skriver man stien uden `public`:

```jsx
<Image src="/assets/images/anne-linnet-koe-billede.jpg" alt="" fill />
```

Billedet er ens for alle events. Skal hvert event have sit eget billede, kan vi bruge event-id'et fra URL'en til at vælge det. Vi skal også have et standardbillede til events, der ikke har deres eget.

---

## 3. Ingen QR-kode på betalingssiden

### Problemet

Betalingssiden viste en QR-kode, før brugeren havde betalt. En QR-kode ligner en gyldig billet, så den bør først vises efter købet.

### Løsningen

Projektet har to billetkomponenter:

| Komponent | Bruges hvor? | QR-kode? |
|---|---|---|
| `Billet` | "Dit valg" og "Din ordre", **før** købet | Nej |
| `BilletKort` | Bekræftelse og Mine billetter, **efter** købet | Ja |

`Billet` havde en prop, `visQr`, som kunne slå QR-koden til og fra. Pladssiden havde allerede slået den fra. Da betalingssiden heller ikke skulle vise den, var der ingen steder tilbage, hvor den skulle være slået til. Derfor **fjernede vi `visQr`** i stedet for at sende `visQr={false}` begge steder.

Det kaldes **refaktorering**: at gøre koden enklere. Vi fjernede også **død kode**, altså kode, der aldrig bliver brugt. Nu viser `Billet` altid teksten "Pris" og beløbet.

---

## 4. Fast header

### Hvorfor `sticky` og ikke `fixed`?

| | `position: fixed` | `position: sticky` |
|---|---|---|
| Bliver synlig, når man scroller | Ja | Ja, inden for sit overordnede element |
| Fylder stadig i layoutet | Nej | Ja |
| Skal indholdet rykkes ned? | Ja, ellers starter det bag headeren | Nej |

```css
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
}
```

- `top: 0` bestemmer, hvor headeren sætter sig fast. Uden `top` bliver den ikke i toppen.
- `z-index` bestemmer, hvad der ligger øverst, når elementer overlapper.
- Headeren er stadig udgangspunkt for menuerne, som har `position: absolute`.

Brugeren oplever headeren som fast, selvom den teknisk set er `sticky`.

### Hvorfor virkede `sticky` ikke bare?

Et `sticky` element følger sin nærmeste **scroll-container**, altså det element, det scroller i. Før havde både `html` og `body` `overflow-x: hidden`. Derfor blev `body` en ekstra scroll-container, selvom det i praksis var hele siden (viewporten), der scrollede.

```css
html { overflow-x: hidden; }
body { overflow-x: clip; }
```

`clip` skjuler også det, der stikker ud til siden, men laver **ikke** en ny scroll-container.

To steder blev `body` låst med `overflow: hidden`, når noget lå oven på siden: `BehandlerKoeb.js` og `EventInfoPanel.module.css`. Nu låser vi `html` i stedet, så headeren bliver ved med at virke.

### Headerens højde ligger i en CSS-variabel

Headeren er højere på små skærme, fordi indholdet fordeler sig på flere linjer. Vi målte højden i Chrome:

| Skærmbredde | Højde |
|---|---:|
| Over 1250 px | 89 px |
| 561-1250 px | 106 px |
| Op til 560 px | 143 px |

Højden ligger i **CSS-variablen** (også kaldet en custom property) `--header-hoejde` i `globals.css`. Den ændres med **media queries**. Før stod der 94 px på køsiden, men det passede ikke med den målte højde.

**Husk:** Ændrer I headerens højde, skal tallene i `globals.css` også ændres.

Variablen bruges her:

| Sted | Hvorfor? |
|---|---|
| `scroll-padding-top` på `html` | Links som `#datoer` stopper under headeren og ikke bag den. |
| Køsiden og 404-siden | `calc(100dvh - var(--header-hoejde))` giver skærmens højde minus headeren. På køsiden er det højden, og på 404-siden er det minimumshøjden. |
| Dropdown-menuer og søgepanel | `max-height` og `overflow-y: auto` gør, at man kan scrolle i dem. Ellers kunne man ikke nå bunden på lave skærme. |
| Den lille bjælke i eventgeneratoren | Den lå med `top: 0` og ville være skjult bag headeren. Nu ligger den lige under. |

`dvh` betyder *dynamic viewport height*. Den tager højde for, at browserens adresselinje på mobilen kan komme frem og forsvinde.

### Den lille bjælke i eventgeneratoren

Bjælken bruger **IntersectionObserver**, som holder øje med, om et element er synligt. Browseren ved ikke, at headeren dækker toppen af siden. Derfor trækker vi headerens højde fra det område, den holder øje med:

```js
{ rootMargin: `-${headerHoejde}px 0px 0px 0px` }
```

JavaScript læser højden fra CSS-variablen med `getComputedStyle()`, når komponenten vises. `parseInt("89px")` giver tallet `89`. Højden bliver ikke læst igen, hvis man ændrer vinduets størrelse. Bjælkens placering følger stadig med, fordi den styres af CSS.

---

## 5. 404-side

### Problemet

Projektet brugte Next.js' engelske standardside. Den passede ikke til designet og manglede en vej videre. På en mørk side kunne den også give dårlig kontrast. **64 af de 86 forekomster** i den første a11y-måling var på denne side.

### Løsningen

Vi har lavet `app/not-found.js`. Next.js genkender filen på navnet. Det kaldes en **filkonvention**. Siden bruges, når:

- URL'en ikke findes, for eksempel `/findes-ikke`
- koden kalder `notFound()`, for eksempel når et event ikke findes

`app/layout.js` ligger rundt om siden, så header og footer kommer automatisk med. Siden har en forklaring og links til forsiden og eventgeneratoren.

### Tekniske valg

- **Server Component:** Siden har ingen state eller klik-funktioner og behøver derfor ikke `"use client"`. Next.js sender koden fra den øverste `not-found.js` med til alle sider, så den skal være enkel.
- **`<Link>`** skifter side uden at genindlæse hele hjemmesiden.
- **`aria-hidden="true"` på 404-tallet:** Tallet er pynt. Skærmlæsere får fejlen forklaret i `<h1>`.
- **`clamp(120px, 22vw, 240px)`** gør tallet fleksibelt: mindst 120 px, helst 22 % af skærmens bredde og højst 240 px.

### 404 på GitHub Pages

GitHub Pages viser filen `404.html`, når en side ikke findes. Vi bruger `trailingSlash: true`, og derfor ligger vores 404-side i `out/404/index.html`. `deploy.yml` kopierede den allerede til `out/404.html`, så den fil skulle ikke ændres.

---

## 6. Tilgængelighed (a11y)

**A11y** er en forkortelse af *accessibility*: **a** + 11 bogstaver + **y**. Det handler om, at så mange som muligt kan bruge siden, også med skærmlæser, tastatur, nedsat syn eller følsomhed over for bevægelse.

**WCAG** er internationale retningslinjer for tilgængelighed. De har fire principper:

1. **Opfattelig:** Man kan opfatte indholdet, for eksempel med god kontrast og alt-tekster.
2. **Anvendelig:** Man kan bruge siden, for eksempel kun med tastatur.
3. **Forståelig:** Indhold og funktioner er til at forstå, for eksempel tydelige fejlbeskeder.
4. **Robust:** Koden virker med forskellige browsere og hjælpemidler.

### Tastatur og fokus

**Fokus** viser, hvilket element tastaturet styrer. Man flytter det typisk med Tab.

- **"Spring til indhold"** er det første, man kommer til med Tab. Linket er ellers skjult. Så behøver man ikke gå gennem hele menuen på hver side.
- `tabIndex={-1}` på indholdet gør, at linket kan flytte fokus dertil. Indholdet bliver ikke et ekstra stop med Tab.
- **Tydeligere fokusramme:** Den blå ramme havde en beregnet kontrast på ca. **2,65:1** mod `#181818`. WCAG kræver mindst **3:1** for vigtige dele af brugerfladen. Den nye farve er `#fff2c2` og ligger i `--color-focus`.
- **`:focus-visible`** viser typisk kun rammen, når den er nyttig, især ved brug af tastatur.
- **`:where()`** giver den fælles regel lav **specificitet**. Derfor kan en komponent nemt få sin egen fokusstil.
- Skyderne, filterfelterne, søgefeltet og eventkortene har også fået tydeligere fokus.
- **Søgning:** Escape lukker panelet og flytter fokus tilbage til søgeknappen. Panelet lukker også, når man går videre med Tab. Det tjekker vi med `relatedTarget`, som er det element, der får fokus.

### Skærmlæsere

| Ændring | Hvad gør den? |
|---|---|
| Sidetitler | Næsten alle sider har nu en beskrivende titel, for eksempel "Betaling \| Ticketmaster eksamen". Før havde alle den samme. Forsiden bruger standardtitlen, og den gamle testside `/events` er ikke ændret. |
| `aria-label="Hovedmenu"` | Giver hovedmenuen et navn. |
| `aria-label` på søgefeltet | Giver feltet et navn. En placeholder er ikke nok som label. |
| `aria-live="polite"` | Gør, at antallet af søgeresultater kan blive læst op, når det ændrer sig. |
| `aria-pressed` på søgeforslag | Fortæller, hvilket forslag der er valgt. |
| `aria-current="step"` | Fortæller, hvilket trin i købet man er på. |
| Trinlinjen er en `<section>` med navn | Det bliver en **landmark**, som man kan hoppe til med en skærmlæser. |
| Trinnenes navne på mobil | De er skjult visuelt, men kan stadig læses op. Det kan de ikke med `display: none`. |
| `.kunSkaermlaeser` | Bruges til ekstra tekst til skærmlæsere, for eksempel "(færdig)" og "Tid tilbage". |
| Tekst på køsiden | Fortæller, at man automatisk bliver sendt videre. |
| `alt={event.kunstner ?? ""}` | Bruger en tom alt-tekst, hvis kunstnerens navn mangler. `??` bruger værdien til højre, hvis den til venstre er `null` eller `undefined`. |

**Sidetitler:** `metadata` kan kun eksporteres fra Server Components. Pladser, betaling, bekræftelse, login og eventgenerator har en `page.js` med `"use client"`. Derfor ligger deres titel i en lille `layout.js`. Kategorier og events bruger `generateMetadata()`, fordi titlen afhænger af URL'en.

### Semantisk HTML

**Semantisk HTML** betyder, at man vælger elementer efter, hvad indholdet betyder, og ikke kun hvordan det ser ud.

På eventsiden lå `<dt>` og `<dd>` i en `<div>` for meget. I en `<dl>` må man gerne samle dem i en `<div>`, men den må ikke indeholde endnu en `<div>` rundt om dem:

```html
<dl>
  <div>
    <dt>Spillested</dt>
    <dd>Testsalen</dd>
  </div>
</dl>
```

Ikonet ligger nu i `<dt>` og placeres med CSS, så felternes layout stort set er det samme.

### Farver og kontrast

- **Valgte pladser** har nu både grøn farve og et flueben. Information må ikke kun vises med farve, for eksempel af hensyn til farveblinde. I `content: "✓" / ""` er teksten efter `/` den tekst, skærmlæsere får. Her er den tom, fordi knappen allerede fortæller, om pladsen er valgt.
- **Tekst i søgefeltet:** Den grå placeholder havde en beregnet kontrast på ca. **1,95:1** mod den grå baggrund. Nu er den lys. Normal tekst skal have mindst **4,5:1** for at opfylde WCAG AA.
- **Kommende trin:** Cirklerne har fået en mørkere grå, så det hvide tal er lettere at læse.

### Mindre bevægelse

Nogle bliver svimle eller utilpasse af animationer. CSS kan tjekke, om brugeren har valgt mindre bevægelse:

```css
@media (prefers-reduced-motion: reduce) {
  .stjerne { animation: none; }
}
```

Stjernerne over footeren står nu stille for de brugere. Køen og betalingen virker også uden animation, som forklaret i punkt 1.

### Andre rettelser i søgningen

- `key={kunstner}` brugte et helt objekt som key. Det blev til teksten `[object Object]`, så alle kunstnere fik samme key. Nu bruger vi `kunstner.kunstner`, som er unik i listen. React bruger **keys** til at kende elementerne i en liste fra hinanden.
- Vi fjernede `console.table(data)`, som kun blev brugt til fejlsøgning.

---

## 7. Bedre filtrering og sortering

Filteret er bygget ud fra skærmbilleder af Figma-komponenterne. Farver er aflæst på billederne, og mål er beregnet ud fra dem. De kan derfor afvige lidt fra Figma.

### Det er ændret

| Del | Før | Nu |
|---|---|---|
| Genrer i panelet | Alle blev vist | "Alle" + 4 genrer og "Se +X mere" / "Se færre" |
| Dato | Browserens datofelt, fra datoen og frem | Egen kalender, **kun den valgte dag** |
| Byer | Browserens dropdown | Egen dropdown, hvor bydele er samlet |
| Sortering | 3 valg, kun i eventgeneratoren | 5 valg, også på kategorisiderne |
| Pristekst | "0 - 300 kr." | "0–300 kr." og "1.000+ kr." |

Skyderne til pris og alder, kønsvalget og Filtrer-knappen fandtes i forvejen og passede til designet på billederne. De har derfor samme udseende som før.

### Sådan hænger filerne sammen

```text
FilterPanel ──→ KalenderFelt ──→ lib/dato.js
     │
     ├────────→ PrisSkyder ────→ lib/pris.js
     │
     └──┐
        ├───→ Dropdown
SorterVaelger ┘

Kategoriside og eventgenerator ──→ lib/eventFiltre.js
```

`Dropdown` bruges til **både byer og sortering**. Det er **genbrug**: Retter vi en fejl ét sted, bliver den rettet begge steder. Beregningerne ligger i `lib`, så komponenterne mest handler om det, brugeren ser. Det kaldes **separation of concerns** (opdeling af ansvar).

### Kladde og URL: to slags state

Valgene i panelet ligger først i `useState` som en **kladde**. De kommer i URL'en, når man klikker på "Vis resultater":

```text
Vælg i panelet → kladde i useState → "Vis resultater" → URL → nye resultater
```

Så ændrer resultaterne sig ikke, mens man stadig vælger. Filtre i URL'en virker med tilbage-knappen og kan deles som link. Sortering ligger uden for panelet og kommer derfor i URL'en med det samme.

URL'en kan redigeres af brugeren. Ugyldige datoer og ukendte sorteringer bliver derfor ignoreret, for eksempel `?dato=hest`. Det kaldes **validering**.

### Filtrering på en bestemt dag

```js
function erPaaDag(event, dag) {
  const datoer = event.event_dato?.length ? event.event_dato : [event];
  return datoer.some((d) => danskDag(d.starts_at) === dag);
}
```

- Før blev kun eventets egen `starts_at` tjekket. Nu tjekker vi alle datoer i `event_dato`.
- Har eventet ingen rækker i `event_dato`, bruger vi eventets egen dato.
- `some()` giver `true`, hvis **mindst én** dato passer.
- `event_dato(starts_at)` i `select` henter de tilknyttede datoer i samme kald. Det kaldes en **relation**. Vi læser kun data, så Supabase bliver ikke ændret.

**Kortet viser stadig eventets første dato.** Filtrerer man på den 20., kan der derfor stå "Fra 10. dec" og "+ 1 dato".

### Hvorfor er tidszoner vigtige?

Supabase kan gemme tidspunkter i **UTC**, en fælles international tid. `2026-12-20T23:30:00Z` er kl. 00.30 **den 21. december** i Danmark. `danskDag()` bruger derfor tidszonen `Europe/Copenhagen`. Ellers kunne eventet blive vist på den forkerte dag.

**Jeres rigtige data:** Datoerne vi tjekkede, havde **ingen tidszone**, for eksempel `2027-02-03T20:00:00`. JavaScript læser dem som lokal tid på brugerens computer. Det passer i Danmark, men kan give en forkert tid eller dag i en anden tidszone. Testen med UTC viser, at koden også kan læse tidspunkter, der **har** en tidszone.

Kalenderens dage er tekst i formatet `2026-11-21`. Det har to fordele:

- De kan sammenlignes direkte som tekst, fordi år, måned og dag står i den rækkefølge.
- Kalenderens beregninger sker i UTC, så sommer- og vintertid ikke flytter datoen.

### Hvad sker i Supabase, og hvad sker i browseren?

| Supabase | Browseren |
|---|---|
| Kategori, genre, pris, alder og køn | Dato, by og sortering |

Dato, by og sortering bruger events, der **allerede er hentet**. Derfor skal vi ikke hente eventene igen, når de ændres. Testen viste, at et skift i sorteringen ikke gav nye kald. Vi styrer det med nøglen til `useHent`, som kun indeholder de filtre, der kræver nye data.

Løsningen passer til et mindre antal events. Med mange tusinde events bør mere ske i databasen, og resultaterne bør deles op på sider (**paginering**). Supabase har også normalt en grænse for, hvor mange rækker der hentes ad gangen.

### Dansk sortering

```js
a.titel.localeCompare(b.titel, "da")
```

`localeCompare` med `"da"` sætter Æ, Ø og Å til sidst. Tallet, den returnerer, fortæller `sort()`, hvilket event der skal stå først:

- negativt tal: `a` før `b`
- positivt tal: `b` før `a`
- 0: de står lige

`sort()` ændrer den liste, den bruges på. Vi bruger derfor `filter()` først, fordi den laver en ny liste. Så bliver de hentede data ikke ændret. Det kaldes at undgå **mutation**.

**Aarhus:** Danske regler behandler "Aa" som "Å", så Aarhus ville stå sidst. I Figma står den først. Derfor kommer byer, der starter med "Aa", før resten. Det gælder kun bylisten. Eventtitler følger de almindelige danske regler.

### Samlede byer

`byNavn()` fjerner bydelen til sidst:

```text
"Aarhus C"    → "Aarhus"
"København V" → "København"
```

Det sker med et **regulært udtryk (regex)**, som finder mønstre i tekst. Gamle links med `?by=Aarhus%20C` virker stadig, men viser nu hele Aarhus. Bykortene på forsiden bruger også hele byen.

### Genrer, der kan foldes ud

Vi viser de første 4 genrer. Er en skjult genre valgt, bliver den også vist, så man altid kan se sit valg:

```js
muligheder.filter((m, i) => i < ANTAL_SYNLIGE || m.vaerdi === valg)
```

`||` betyder "eller". Tallet i "Se +X mere" bliver **beregnet**. Med genrelisten i testen er det 13 og ikke 11 som i Figma. `pop` og `rock` er heller ikke slået sammen, fordi de er to forskellige værdier i vores data.

### Tilgængelighed i dropdown og kalender

Browserens egne felter har indbygget tastaturstyring. Når vi laver vores egne, skal vi selv bygge den. Løsningen er inspireret af mønstre fra **ARIA Authoring Practices Guide (APG)**.

| Tast | Dropdown | Kalender |
|---|---|---|
| Enter / mellemrum | Åbner eller vælger | Åbner eller vælger |
| Pil op / ned | Forrige / næste valg | En uge tilbage / frem |
| Pil venstre / højre | – | En dag tilbage / frem |
| Home / End | Første / sidste valg | Mandag / søndag |
| Page Up / Page Down | – | En måned tilbage / frem |
| Bogstav | Næste valg, der starter med bogstavet | – |
| Escape | Lukker listen | Lukker kalenderen |

De to komponenter styrer fokus forskelligt:

- **Dropdown:** Fokus bliver på knappen. `aria-activedescendant` fortæller skærmlæseren, hvilket valg man er på.
- **Kalender:** Fokus flytter mellem dagene. Kun én dag har `tabIndex={0}`, og resten har `-1`. Det kaldes **roving tabindex**. Så skal man ikke trykke Tab gennem alle månedens dage.

Andre valg:

- **Escape lukker én ting ad gangen.** `stopPropagation()` forhindrer, at tastetrykket også lukker filterpanelet. At hændelser går videre til elementerne udenom, kaldes **event bubbling**.
- **Månedspilen bruger `aria-disabled`.** Med `disabled` kunne knappen miste fokus. Vi forhindrer selv, at et klik gør noget.
- **`useKlikUdenfor`** er en custom hook, som bruges af panelet, kalenderen og dropdownen. `pointerdown` virker med mus, finger og pen.
- **`useId`** giver hver dropdown sit eget id, så ARIA-attributterne peger på de rigtige elementer.
- **Fluebenet** er lysere end i Figma, så det er lettere at se på den mørkeblå baggrund.

### `null` og tom tekst betyder noget forskelligt

| Værdi for by | Betyder | Vises som |
|---|---|---|
| `null` | Man har ikke valgt endnu | "Vælg by" |
| `""` | Man har valgt alle | "Alle byer" |

Ingen af dem giver et byfilter i URL'en, fordi `lavUrl` udelader tomme værdier. Når panelet åbnes igen, står der derfor "Vælg by".

### Andre rettelser

- Skillelinjerne i panelet kunne skrumpe til 0 px. `flex-shrink: 0` forhindrer det.
- Der står nu "1 mulighed" i stedet for "1 muligheder".
- "Ryd alle filtre" på kategorisiden beholder sorteringen, ligesom i eventgeneratoren.
- Filtermærkerne viser dato, pris og by på samme måde som panelet.

### Test af filtrering

Testen brugte en **falsk Supabase** med ni events. De havde blandt andet flere datoer, danske bogstaver, bydele og et tidspunkt tæt på midnat.

- **44 af 44 tjek** gik godt i den sidste kørsel.
- Vi testede alle fem sorteringer, dato, by, URL, tilbage-knap, tastatur, klik udenfor og mobil (390 px).
- axe fandt **0 forekomster** i de åbne dele, vi testede: sortering, kalender, byliste og filterpanelet på mobil. Scanningen af alle sider gav også 0.
- Der var ingen JavaScript-fejl. ESLint og build virkede.

**Fejl, vi fandt undervejs:** Aarhus stod sidst på bylisten. En test ledte også efter "Gospel", selvom genren hedder "Gospel / Kor". En anden test ventede for kort tid på, at URL'en skiftede. Vi gjorde testen mere stabil ved at vente på selve ændringen i stedet for kun et fast antal sekunder. Det er vigtigt at undersøge, om en fejl ligger i **koden** eller i **testen**.

### Tjek med de rigtige data

Bagefter blev forbindelsen til den rigtige Supabase tjekket **kun ved at læse data**:

- Der var **12 events**: 9 under musik, 2 under oplevelse og 1 under underholdning. Der var ingen under sport, så den side er tom.
- Alle havde titel, pris, by og mindst én dato i `event_dato`. Ét event havde flere datoer.
- Musik viste alle 9 events i Chrome uden fejlbesked, og A-Å-sorteringen var rigtig.
- Forsiden, Musik og Eventgeneratoren svarede med status **200** (OK). En ukendt side svarede med **404**.

De andre filtre er testet med falske data, men ikke ét for ét med de rigtige. Filtreringen er heller ikke testet med en rigtig skærmlæser eller i Safari og Firefox.

### Prøv det selv

1. Åbn Musik, og vælg "Alfabet (Å-A)". Tjek, at valget kommer i URL'en.
2. Fold genrerne ud, vælg en af de nederste, og klik på "Se færre". Den valgte skal stadig kunne ses.
3. Vælg en dag, hvor et event har en **ekstra** dato.
4. Vælg Aarhus, og tjek, at events i Aarhus C også kommer med.
5. Brug kun tastaturet i kalenderen, og luk den med Escape. Panelet skal blive åbent.
6. Gentag det på mobil og i eventgeneratoren.

---

## 8. Kodegennemgang

Her gennemgår vi den vigtigste kode trin for trin. Nogle eksempler er forkortet, så det er lettere at se det vigtigste.

### 8.1 `lavUrl`: byg en URL

```js
export function lavUrl(sti, filtre) {
  const params = new URLSearchParams();

  for (const [navn, vaerdi] of Object.entries(filtre)) {
    if (vaerdi) params.set(navn, vaerdi);
  }

  const query = params.toString();
  return query ? `${sti}?${query}` : sti;
}
```

Funktionen fandtes i forvejen. Nu bruger vi den også i køen.

1. `URLSearchParams` er browserens værktøj til query-parametre. Det sørger også for, at mellemrum og specialtegn bliver skrevet rigtigt (**encoding**).
2. `Object.entries()` laver et objekt om til par: `{ event: 8 }` bliver til `[["event", 8]]`.
3. `for...of` gennemgår parrene, og `[navn, vaerdi]` pakker hvert par ud.
4. `if (vaerdi)` springer **falsy** værdier over, for eksempel `undefined`, `null`, `""` og `0`.
5. Til sidst bruger vi en **ternary operator**: `betingelse ? hvis sand : hvis falsk`. Der kommer kun et `?` i URL'en, hvis der er noget at skrive efter det.

### 8.2 `useAfslut`: kom altid videre

```js
export function useAfslut(onFaerdig, maksTid) {
  const nyesteOnFaerdig = useRef(onFaerdig);
  const erAfsluttet = useRef(false);

  useEffect(() => {
    nyesteOnFaerdig.current = onFaerdig;
  }, [onFaerdig]);

  const afslut = useCallback(() => {
    if (erAfsluttet.current) return;
    erAfsluttet.current = true;
    nyesteOnFaerdig.current();
  }, []);

  useEffect(() => {
    const timer = setTimeout(afslut, maksTid);
    return () => clearTimeout(timer);
  }, [afslut, maksTid]);

  return afslut;
}
```

1. **To input:** `onFaerdig` er den funktion, der skal køre til sidst. `maksTid` er den længste ventetid i millisekunder.
2. **To refs:** Den ene gemmer den nyeste funktion. Den anden husker, om vi allerede er gået videre. En ref læses med `.current`.
3. **Den første effect** opdaterer funktionen, når den ændrer sig.
4. **`afslut`** stopper, hvis den allerede har kørt. Det er vigtigt, fordi både animationen og timeren kan kalde den.
5. **Den anden effect** starter timeren. Funktionen efter `return` stopper den, når komponenten forsvinder, eller når effecten skal køre igen.
6. **Hooken returnerer `afslut`**, så Lottie kan kalde den, når animationen er færdig.

**Hvorfor en ref til den nyeste funktion?** `gaaTilPladser` bliver lavet på ny, hver gang `KoeSlider` renderes. Var timeren afhængig af den, kunne den starte forfra hver gang. Samtidig undgår vi, at timeren bruger en gammel funktion med gamle værdier. Det problem kaldes en **stale closure**.

```text
Animationen slutter ──┐
                      ├──→ afslut() ──→ kørt før? ──nej──→ gå videre
Timeren slutter ──────┘                     └──ja──→ gør ingenting
```

### 8.3 `useHent`: hent data uden gamle svar

```js
useEffect(() => {
  let aktuel = true;
  Promise.resolve(hent())
    .then((resultat) => aktuel && setSvar(resultat))
    .catch((error) => aktuel && setSvar({ error }));
  return () => {
    aktuel = false;
  };
}, [noegle]);
```

Hooken fandtes i forvejen. Den er vigtig for filtreringen, fordi data hentes igen, når `noegle` ændrer sig.

- Et **Promise** er et resultat, der kommer senere, for eksempel fra Supabase.
- `.then()` kører, når hentningen er færdig, og `.catch()` kører ved en fejl. Supabase sender dog ofte fejl i feltet `error`, så siden tjekker også det.
- `aktuel` forhindrer en **race condition**. Det er, når to hentninger er i gang, og det ældste svar kommer til sidst. Uden `aktuel` kunne det gamle svar erstatte det nye.

**Nøglen bestemmer, hvornår kategorisiden henter igen:**

```js
JSON.stringify({ kategori, genre, pris })
```

Objekter sammenlignes normalt efter **reference**. To objekter med samme indhold er derfor ikke det samme objekt. `JSON.stringify` laver objektet om til tekst, og tekster sammenlignes efter **indhold**.

Dato, by og sortering er **ikke** med i nøglen, fordi de bruges på events, der allerede er hentet.

I den rigtige fil er der en ESLint-kommentar ved `[noegle]`. Den slår en advarsel fra, fordi vi med vilje ikke har `hent` med. `hent` bliver lavet på ny ved hver rendering og ville ellers starte nye hentninger hele tiden. **Derfor skal alle værdier, der ændrer forespørgslen, være med i nøglen.**

### 8.4 `filtrerOgSorter`: fra alle events til resultater

```js
return events
  .filter((event) => !dato || erPaaDag(event, dato))
  .filter((event) => !by || byNavn(event.by) === byNavn(by))
  .sort(sammenlign[sort ?? "dato"]);
```

Det kaldes **method chaining**: Resultatet fra én metode bruges af den næste.

1. `!dato ||` betyder: Er der **ikke** valgt en dato, beholder vi alle events. Ellers tjekker vi datoen.
2. Byen virker på samme måde. Vi bruger `byNavn` på **begge** værdier, så både "Aarhus" og "Aarhus C" passer.
3. `sammenlign[...]` finder den rigtige funktion i et objekt. Det kaldes et **opslagsobjekt** og erstatter en lang række `if`/`else`.
4. `sort ?? "dato"` bruger dato som standard, hvis der ikke er valgt en sortering.

**Eksempel:** Vi har tre events og vælger Aarhus og laveste pris:

```text
Start:            A (Aarhus C, 500)   B (Herning, 100)   C (Aarhus, 300)
Efter by-filter:  A (Aarhus C, 500)   C (Aarhus, 300)
Efter sortering:  C (Aarhus, 300)     A (Aarhus C, 500)
```

### 8.5 `byNavn`: forstå regex

```js
by?.trim().replace(/\s+(C|K|N|S|V|Ø|NV|NØ|SV|SØ)$/, "");
```

| Del | Betydning |
|---|---|
| `?.` | **Optional chaining:** Stop og giv `undefined`, hvis `by` er `null` eller `undefined`. |
| `trim()` | Fjern mellemrum i starten og slutningen. |
| `\s+` | Find ét eller flere mellemrum. |
| `(C\|K\|N...)` | Find én af bydelene. `\|` betyder "eller". |
| `$` | Det skal stå til sidst i teksten. |
| `""` | Erstat det fundne med ingenting. |

`$` og kravet om et mellemrum gør, at for eksempel "Odense" ikke ændres. Reglen fjerner kun de bydele, der står i listen.

### 8.6 `lavByer`: en liste uden dubletter

```js
[...new Set(raekker?.map((r) => byNavn(r.by)).filter(Boolean))]
```

Læs den indefra og ud:

1. `map` henter bynavnet fra hver række.
2. `filter(Boolean)` fjerner tomme værdier.
3. `new Set()` fjerner **dubletter**, fordi en Set kun kan indeholde den samme tekst én gang.
4. `[... ]` bruger **spread** til at lave resultatet om til en almindelig liste.

Listen sorteres med:

```js
b.startsWith("Aa") - a.startsWith("Aa") || a.localeCompare(b, "da")
```

Når man trækker `true` og `false` fra hinanden, bliver de til `1` og `0`. Byer med "Aa" kommer derfor først. Giver det `0`, fordi begge eller ingen af byerne starter med "Aa", bruger `||` den danske sortering.

### 8.7 Datoer: tjek en dag fra URL'en

```js
export function erGyldigDag(dag) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dag ?? "")) return false;
  const dato = tilDato(dag);
  return !Number.isNaN(dato.getTime()) && tilDag(dato) === dag;
}
```

Datoen bliver tjekket i to trin:

1. **Format:** `\d` er et ciffer, og `{4}` betyder fire af dem. `^` er starten, og `$` er slutningen. "hest" bliver afvist her.
2. **Findes dagen?** JavaScript kan ændre `2026-02-31` til en dag i marts. Vi laver derfor datoen om til tekst igen. Er den ikke den samme som før, findes dagen ikke.

`Number.isNaN()` finder datoer, som JavaScript slet ikke kan læse. `NaN` betyder *Not a Number*.

### 8.8 Datoer: skift måned

```js
const dagIMaaneden = dato.getUTCDate();
dato.setUTCDate(1);
dato.setUTCMonth(dato.getUTCMonth() + antal);
// Find månedens sidste dag
dato.setUTCDate(Math.min(dagIMaaneden, sidsteDag));
```

Hvis man lægger en måned til 31. januar, kan JavaScript springe til marts, fordi 31. februar ikke findes. Derfor:

1. husker vi dagen, for eksempel 31
2. går vi til den 1., som findes i alle måneder
3. skifter vi måned
4. vælger vi det **mindste** tal af den gamle dag og månedens sidste dag

```text
31. januar 2027 + 1 måned = 28. februar 2027
```

I den fulde kode finder vi månedens sidste dag ved at bede om **dag 0 i måneden efter**. JavaScript går så en dag tilbage.

### 8.9 Kalenderen: lav uger

```js
export function ugedag(dag) {
  return (tilDato(dag).getUTCDay() + 6) % 7;
}
```

I JavaScript er søndag `0`, men vores uge starter mandag. `%` (**modulo**) giver resten efter en division:

| Dag | JavaScript | Regnestykke | Vores tal |
|---|---:|---|---:|
| Mandag | 1 | (1 + 6) % 7 | 0 |
| Lørdag | 6 | (6 + 6) % 7 | 5 |
| Søndag | 0 | (0 + 6) % 7 | 6 |

`ugerIMaaned` laver månedens uger sådan:

1. Laver tomme felter (`null`) før den første dag.
2. Tilføjer dagene én ad gangen, så længe de er i samme måned.
3. Tilføjer tomme felter, til antallet kan deles med 7.
4. Bruger `slice` til at dele listen op i uger.

Eksempel fra november 2026, hvor den 1. er en søndag:

```text
ma  ti  on  to  fr  lø  sø
 –   –   –   –   –   –   1
 2   3   4   5   6   7   8
...
30   –   –   –   –   –   –
```

### 8.10 Kalenderen: flyt fokus på det rigtige tidspunkt

```js
useEffect(() => {
  if (!erAaben || !flytFokus.current) return;
  flytFokus.current = false;
  kalenderRef.current
    ?.querySelector(`[data-dag="${aktivDag}"]`)
    ?.focus({ preventScroll: true });
}, [erAaben, aktivDag]);
```

**Hvorfor en effect?** Skifter man måned, findes den nye dag ikke på siden, før React har opdateret den. Effecten kører bagefter, så vi kan finde dagen og give den fokus.

**Hvorfor `flytFokus`?** Fokus skal flytte, når man bruger piletasterne, men **ikke** når man klikker på "Næste måned". Ellers skulle man finde tilbage til knappen efter hvert klik. Det er en ref, fordi værdien ikke skal vises på siden.

`data-dag` er en **data-attribut**. Den gemmer dagen i HTML'en, så vi kan finde den rigtige knap.

Tasterne står i et opslagsobjekt med funktioner:

```js
const flyt = {
  ArrowLeft: () => laegDageTil(aktivDag, -1),
  ArrowDown: () => laegDageTil(aktivDag, 7),
  PageDown: () => laegMaanederTil(aktivDag, 1),
  // ... og de andre taster
};
```

`() =>` gør, at beregningen først kører, når vi kalder `flyt[e.key]()`. `preventDefault()` forhindrer også, at siden scroller, når man bruger tasterne.

### 8.11 Dropdown: samme komponent, forskellige props

```jsx
<Dropdown
  label="Sortér efter"
  pladsholder="Sortér efter"
  muligheder={SORTERINGER}
  vaerdi={filtre.sort ?? null}
  onChange={skift}
  svaevende
/>
```

- **Props** bestemmer indhold og opførsel. Derfor kan den samme komponent bruges til både byer og sortering.
- Dropdownen gemmer ikke selv det endelige valg. Den får `vaerdi` og fortæller om et nyt valg med `onChange`. Det gør valget **kontrolleret** af forælderen.
- `svaevende` er det samme som `svaevende={true}`. Sorteringslisten ligger oven på siden. I filterpanelet skubber listen i stedet indholdet ned, så man kan scrolle til den.
- Om listen er åben, og hvilket valg tastaturet er på, er derimod dropdownens **egen state**.

**Musen og fokus:** Når man klikker i listen, ville browseren normalt kunne flytte fokus væk fra knappen. `preventDefault()` på `onMouseDown` forhindrer det. Safari giver ikke altid en knap fokus ved klik, så det gør vi selv.

### 8.12 Filterpanelet: fra kladde til URL

```js
router.push(
  lavUrl(sti, { ...filtre, [felt]: valg, pris, dato, by }),
  { scroll: false },
);
```

- `...filtre` kopierer de nuværende valg. Sortering, alder og køn forsvinder derfor ikke.
- `[felt]` er en **computed property**. Er `felt` lig med `"genre"`, bliver det til `genre: valg`. I eventgeneratoren bliver det til `kategori: valg`. Derfor kan samme panel bruges begge steder.
- `pris`, `dato` og `by` er kort for `pris: pris`, `dato: dato` og `by: by`.
- Det, der står sidst, overskriver det, der står før. Derfor vinder de nye valg over de gamle.
- `{ scroll: false }` gør, at siden ikke hopper op til toppen.

Når panelet åbnes, kopieres valgene **fra URL'en til kladden**. Når man klikker på "Vis resultater", kommer de **fra kladden til URL'en**. URL'en er derfor det fælles udgangspunkt for de aktive filtre, en **single source of truth**.

### 8.13 `useKlikUdenfor`: luk ved klik udenfor

```js
if (!ref.current?.contains(e.target)) luk();
```

- `e.target` er det element, man klikkede på.
- `contains()` tjekker, om elementet ligger **inde i** vores boks.
- `!` vender svaret om: Ligger klikket ikke i boksen, så luk.

Hooken lytter kun, mens noget er åbent, og rydder op bagefter. Lukkefunktionen er lavet med `useCallback`, så lytteren ikke bliver fjernet og tilføjet igen ved hver rendering.

### 8.14 Tastatur: luk kun det øverste

Dropdownen og kalenderen ligger inde i filterpanelet. En tastehændelse starter i det inderste element og går derefter ud til elementerne udenom:

```text
Kalender → filterpanel → resten af siden
```

Derfor bruger vi `e.stopPropagation()`, når Escape lukker kalenderen eller listen. Første tryk lukker kun den. Næste tryk lukker filterpanelet.

**Forveksl ikke de to:**

| Metode | Hvad gør den? |
|---|---|
| `preventDefault()` | Stopper browserens normale handling, for eksempel scroll. |
| `stopPropagation()` | Stopper hændelsen, så elementerne udenom ikke får den. |

### 8.15 Sidetitler med en skabelon

```js
export const metadata = {
  title: {
    default: "Ticketmaster eksamen",
    template: "%s | Ticketmaster eksamen",
  },
};
```

`%s` erstattes af den enkelte sides titel. `title: "Du er i kø"` bliver derfor til **"Du er i kø | Ticketmaster eksamen"**. `default` bruges, når en side ikke har sin egen titel.

Eventsider finder titlen med data:

```js
export async function generateMetadata({ params }) {
  const { id } = await params;
  const { data } = await supabase
    .from("event")
    .select("titel")
    .eq("id", id)
    .maybeSingle();
  return { title: data?.titel ?? "Event" };
}
```

- `params` er et Promise i denne version af Next.js, så vi skal bruge `await`.
- `maybeSingle()` giver ét event eller `null`, hvis det ikke findes.
- `?? "Event"` er vores fallback, hvis titlen mangler.

Titlen hentes under build. Ændres eventets navn i Supabase, skal siden bygges igen, før titlen i den statiske fil bliver opdateret.

### 8.16 "Spring til indhold"

```jsx
<a href="#indhold" className="springLink">Spring til indhold</a>
<Header />
<div id="indhold" tabIndex={-1} className="sideIndhold">
  {children}
</div>
```

- `href="#indhold"` peger på elementet med `id="indhold"`.
- Linket ligger **før** headeren, så man kommer til det først med Tab.
- `children` er den side, man er på. `layout.js` er rammen, som går igen på alle sider.
- CSS flytter linket uden for skærmen med `transform: translateY(-200%)`. Når det får fokus, kommer det frem. Med `display: none` kunne det ikke få fokus.

---

## 9. Opsætning, Supabase og iCloud

### Start projektet

```bash
npm ci        # installer pakkerne (kun når de mangler)
npm run dev   # start siden lokalt
```

Åbn adressen, der står i terminalen, normalt `http://localhost:3000`. Stop siden med **Ctrl + C**.

| Kommando | Hvad gør den? |
|---|---|
| `npm ci` | Sletter `node_modules` og installerer versionerne i `package-lock.json`. |
| `npm run dev` | Starter siden, så man kan se ændringer, mens man koder. |
| `npm run lint` | Leder efter fejl og problemer med ESLint. |
| `npm run build` | Bygger den færdige side. Den skal bruge forbindelse til Supabase. |

**`package.json`** viser projektets pakker og kommandoer. **`package-lock.json`** låser de præcise versioner. **`node_modules`** er selve pakkerne. De ligger ikke i Git, fordi de kan installeres igen.

### `.env.local`

Forbindelsen til Supabase ligger i `.env.local` direkte i projektmappen:

```text
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Værdierne kaldes **miljøvariabler**. De holder opsætningen adskilt fra koden.

- `NEXT_PUBLIC_` betyder, at værdien kan bruges i browseren. **Besøgende kan derfor også se den.**
- En **publishable key** må bruges i browseren. Databasen skal beskyttes med **RLS** (*Row Level Security*), som bestemmer, hvilke rækker hver bruger må læse og ændre.
- En **secret key** eller **service_role key** må **aldrig** ligge i en variabel, der starter med `NEXT_PUBLIC_`.
- `.gitignore` gør, at `.env.local` normalt ikke kommer med i Git. Derfor følger den ikke med, når man henter projektet fra GitHub.
- På GitHub skal de samme værdier ligge som **secrets** til deploy. `deploy.yml` bruger dem under build.

### Samme Supabase som det afleverede projekt

Det nye projekt bruger **den eksisterende Supabase**. Vi bruger det, der allerede ligger der, men opretter ikke nye mapper. Nye billeder lægges i `public`.

**Koden er adskilt, men data er fælles.** Købes en plads i den nye version, bliver den også optaget i den originale. Nye profiler og favoritter gemmes også i den fælles database.

Filtrering og sortering læser kun events og ændrer ikke databasen.

### Hvad skete der med iCloud?

Projektet ligger på Skrivebordet, og iCloud er slået til for Skrivebordet i Finders indstillinger. Disken var næsten fuld, og mange filer mistede deres lokale kopi. De var **ikke slettet**, men skulle hentes, før de kunne åbnes.

Filerne var markeret som `dataless`. Man kan se deres navn, men indholdet ligger ikke på Mac'en. Derfor ventede ESLint, build og `npm run dev` på filerne.

- Installationen af `node_modules` fyldte ca. 419 MB, og testfilerne fyldte ca. 668 MB. **De kan have været med til at udløse problemet**, men årsagen er ikke bevist.
- De midlertidige testmapper blev slettet, og alle projektets filer blev hentet igen.
- Git-tjekket `git fsck` fandt ingen fejl. Det tjekker Git-historikken, men ikke ændringer, der ikke er committet. `app` og `lib` blev derfor også sammenlignet med den testede kopi, og de var ens.

**Undgå det igen:** Hold god plads på disken, og brug **Behold hentet** på projektmappen i Finder, hvis muligheden findes. Push også arbejdet til GitHub. Synkronisering er ikke det samme som **versionsstyring**.

### Git og GitHub

| Begreb | Betydning |
|---|---|
| **Commit** | Gemmer en version af ændringerne i Git på computeren. |
| **Push** | Sender commits til GitHub. |
| **Branch** | Et separat spor, hvor man kan arbejde uden at ændre `main`. |
| **Pull request** | Et forslag om at samle en branch med en anden, hvor andre kan se ændringerne. |
| **Deploy** | Lægger den færdige side online. |

Et push til `main` starter automatisk `deploy.yml`. Brug derfor en branch, indtil `basePath` er rettet (se Kendte mangler).

---

## Test og resultater for punkt 1-6

Testene kørte på en kopi af projektet med en **mock**, altså en falsk Supabase med testdata. **Den rigtige database blev ikke brugt.** Loginet og gemningen af købet i betalingstesten var også falske.

| Test | Før | Efter |
|---|---|---|
| ESLint | Ingen fejl | Ingen fejl |
| Produktionsbuild | Virker | Virker |
| axe, automatisk a11y-test | **86 forekomster** | **0 forekomster** |
| Kø, animationer slået til | Ikke med i flowet | Videre efter ca. 9 sek. med rigtigt event og dato |
| Kø, animationer slået fra | Ikke testet; animationen starter ikke ifølge Lotties kode | Videre efter ca. 12 sek. med rigtigt event og dato |
| Betaling, animationer slået fra | **Sad fast**, da testen stoppede efter 16 sek. | Bekræftelse efter ca. 10 sek. |
| Tilbage fra pladssiden | Ikke testet | Går til eventet og ikke køen |
| QR-koder i testen | Ikke talt | 0 på betaling, 1 på bekræftelse |
| Fast header | Ikke målt | Bliver i toppen ved ni bredder fra 320 til 1512 px |
| Link til `#datoer` | Ikke målt | Stopper lige under headeren |
| Søgning med tastatur | Ikke testet | Escape lukker og flytter fokus tilbage |
| JavaScript-fejl i browsertesten | Ikke målt | 0 |

**Om a11y-testen:** axe testede 14 URL'er i to skærmbredder, 1512 og 390 px. Tallet 86 er alle forekomster lagt sammen. Den samme fejl kan derfor tælle flere gange.

**0 forekomster betyder ikke, at siden er 100 % tilgængelig.** Automatiske værktøjer finder kun en del af problemerne. For eksempel kan axe ikke vurdere, om en alt-tekst giver mening. Testen åbnede heller ikke alle menuer og paneler. Siden bør derfor også testes manuelt, for eksempel med VoiceOver (`Cmd + F5` på mange Macs).

### Test det selv

1. Tryk Tab på forsiden, og brug "Spring til indhold".
2. Åbn søgningen med Enter, og luk den med Escape.
3. Vælg den **anden** dato på et event. Tjek, at den stadig er valgt på pladssiden.
4. Slå *Reducer bevægelse* til, og gå gennem køen igen.
5. Åbn en side, der ikke findes, for eksempel `/findes-ikke`.
6. Scroll på både computer og mobil, og tjek headeren.

**Husk, at databasen er fælles med det afleverede projekt.** Køb, nye profiler og favoritter gemmes i den. Købte pladser bliver derfor også optaget i originalen (se punkt 9).

---

## Kendte mangler

- **Dropdown-menuerne** åbner kun med mus. Genrerne er tekst og ikke links. De bør laves til rigtige links, før menuerne gøres tilgængelige med tastatur.
- **Søgeresultaterne** kan ikke klikkes på.
- **Nogle knapper virker ikke endnu**, for eksempel "Venteliste", "Tilføj til Wallet", fanerne på Mine billetter og "Spørgsmål?".
- **Animationer, der kører hele tiden**, bør kunne sættes på pause, for eksempel på forsiden.
- **På mobil** fylder headeren 143 px. Med bjælken i eventgeneratoren dækker de ca. 250 px. Headeren kan eventuelt gøres mindre, når man scroller.
- **Tidszone:** Datoerne, vi tjekkede i Supabase, har ingen tidszone. De passer i Danmark, men kan blive forkerte i andre lande.
- **Dato på eventkortet:** Kortet viser stadig eventets første dato, også når man har filtreret på en senere.
- **Billeder på køsiden** mangler stadig, og alle events viser det samme billede.
- **Deploy:** `next.config.mjs` bruger stadig `/ticketmaster-eksamen`, men det nye repository hedder `optimering-af-eksamen`. Skal siden ligge på GitHub Pages under det navn, skal `basePath` ændres. Ellers passer stierne til sider, billeder og CSS ikke.
- **Gemning af køb:** En kommentar i `Betalingsformular.js` siger, at købet gemmes under animationen. Men Supabase sender først forespørgslen, når koden bruger `await`, og det sker **efter** animationen. Vi har ikke ændret det.

---

## 10. Fejl og læring

Oversigten viser fejl i koden, testene og arbejdet og det, vi kan lære af dem.

| Problem | Årsag | Løsning | Læring |
|---|---|---|---|
| Event og dato forsvandt efter køen | Køen gik til `/pladser` uden parametre | Send værdierne videre i URL'en | Test hele flowet og ikke kun én side |
| Man kunne sidde fast i køen og ved betaling | Koden ventede på en animation, der aldrig startede | Timer som fallback | Vigtige funktioner må ikke afhænge af pynt |
| `sticky` kunne blive forhindret | `body` var blevet en ekstra scroll-container | `overflow-x: clip` | Et element kan blive påvirket af elementerne udenom |
| Headerens højde var forkert | 94 px var skrevet direkte i koden, men den rigtige højde var 89 px | Mål højden, og brug en variabel | Mål i stedet for at gætte |
| Den lille bjælke ville være skjult | Den lå også øverst på skærmen | Placér den under headeren | Tjek, hvad en ændring ellers påvirker |
| Aarhus stod sidst | Danske regler behandler "Aa" som "Å" | En særlig regel for bylisten | Sortering afhænger af sprog |
| Skillelinjerne forsvandt | Flexbox kunne gøre dem 0 px høje | `flex-shrink: 0` | Se også på siden, for automatiske test finder ikke alt |
| Der stod "1 muligheder" | Teksten tog ikke højde for ental | Vælg teksten ud fra antallet | Test med 0, 1 og flere resultater |
| En test ledte efter "Gospel" | Genren hedder "Gospel / Kor" | Ret testen | Fejlen kan ligge i testen |
| En test fejlede kun nogle gange | Den ventede et fast stykke tid | Vent på, at URL'en skifter | En ustabil test kaldes en **flaky test** |
| Build og lint gik i stå | Filer skulle hentes fra iCloud | Test på en lokal kopi, og hent filerne | Tjek også computeren og ikke kun koden |
| Pakker og testfiler brugte plads | Diskplads og iCloud blev ikke tjekket først | Slet testmapperne, og hent filerne | Tjek plads og synkronisering, før du installerer meget |

### Arbejdsmetoden

1. **Forstå koden**, før den ændres.
2. **Mål før ændringen**, så der er noget at sammenligne med. Det kaldes en **baseline**.
3. **Find årsagen** i stedet for kun at skjule fejlen.
4. **Lav en løsning**, der passer til resten af projektet.
5. **Test** både normale situationer og **edge cases**, altså særlige tilfælde, for eksempel et event tæt på midnat.
6. **Tjek resten af siden**, så noget andet ikke er gået i stykker. Det kaldes **regressionstest**.
7. **Skriv ned**, hvad der er lavet, og hvad der mangler.

---

## 11. Alle ændrede filer

I alt er **52 eksisterende filer ændret**. Der er **16 nye kodefiler** plus dette dokument. `.env.local` er ikke talt med, fordi Git ignorerer den.

### Nye filer

| Fil | Formål |
|---|---|
| `lib/useAfslut.js` | Hook, der sørger for, at man kommer videre efter en animation |
| `lib/useKlikUdenfor.js` | Hook, der lukker noget ved klik udenfor |
| `lib/dato.js` | Funktioner til datoer og kalender |
| `lib/pris.js` | Læser og viser prisfilteret |
| `lib/eventFiltre.js` | Dato- og byfilter, sortering og bynavne |
| `app/components/Dropdown.js` | Fælles dropdown til byer og sortering |
| `app/components/Dropdown.module.css` | Dropdownens udseende |
| `app/components/KalenderFelt.js` | Datofelt med kalender |
| `app/components/KalenderFelt.module.css` | Kalenderens udseende |
| `app/not-found.js` | 404-siden |
| `app/not-found.module.css` | 404-sidens udseende |
| `layout.js` i `app/bekraeftelse`, `app/betaling`, `app/eventgenerator`, `app/login` og `app/pladser` | Fem filer med sidetitler |

### Ændrede sider og fælles filer

| Fil | Ændring |
|---|---|
| `app/layout.js` | Titelskabelon, "Spring til indhold" og ramme om indholdet |
| `app/globals.css` | Headerhøjde, scroll, fokusramme og tekst kun til skærmlæsere |
| `app/koe/page.js` | Titel, `Suspense` og tekst til skærmlæsere |
| `app/koe/page.module.css` | Højden bruger headerens variabel |
| `app/pladser/page.js` | Kommentar om det nye flow |
| `app/events/[id]/page.js` | Eventets navn som sidetitel |
| `app/kategori/[kategori]/page.js` | Kategoriens navn som sidetitel |
| `app/kategori/[kategori]/KategoriIndhold.js` | Nye filtre, sortering og ental/flertal |
| `app/kategori/[kategori]/page.module.css` | Filtrering og sortering ved siden af hinanden |
| `app/eventgenerator/page.js` | Fælles filtrering og sortering |
| `app/favoritter/page.js`, `app/mine-billetter/page.js` | Sidetitler |
| `lib/forside.js` | Links til hele Aarhus og København |
| `lib/ordre.js` | Kommentar om det nye flow |

### Ændrede komponenter

Filnavnene i tabellerne herunder ligger i `app/components/`.

| Fil | Ændring |
|---|---|
| `DatoVaelger.js` | Sender brugeren til køen |
| `KoeSlider.js` | Beholder event og dato og bruger `useAfslut` |
| `KoebLoading.js` | Bruger `useAfslut` |
| `BehandlerKoeb.js` | Låser scroll på `html` |
| `Billet.js` | Ingen QR-kode og ingen `visQr` |
| `PladsVaelger.js` | Sender ikke længere `visQr` |
| `HeaderNavigation.js` | Navn til hovedmenuen |
| `Soegning.js` | Escape, fokus, label, oplæsning og unikke keys |
| `GeneratorTopbar.js` | Tager højde for headeren |
| `EventHero.js` | Sikker alt-tekst |
| `EventInfoBar.js` | Korrekt `<dl>`-struktur |
| `Trinlinje.js` | Landmark, nuværende trin og tekst til skærmlæsere |
| `FilterPanel.js` | Udfoldelige genrer, kalender og ny bydropdown |
| `FilterMaerker.js` | Nye tekster for dato, pris og by |
| `PrisSkyder.js` | Fælles pristekst |
| `SorterVaelger.js` | Fem valg og den fælles dropdown |
| `KategoriIngenResultater.js` | Beholder sorteringen |

### Ændret CSS i komponenter

| Fil | Ændring |
|---|---|
| `Header.module.css` | Fast header, scroll i menuer og bedre kontrast i søgefeltet |
| `Billet.module.css` | Kommentarer passer til den nye billet |
| `GeneratorTopbar.module.css` | Bjælken ligger under headeren, ny fokusfarve |
| `EventInfoPanel.module.css` | Låser scroll på `html`, ny fokusfarve |
| `EventInfoBar.module.css` | Placering af ikoner |
| `EventCard.module.css` | Fokusramme om hele kortet |
| `PladsVaelger.module.css` | Flueben på valgte pladser |
| `Trinlinje.module.css` | Bedre kontrast, og navne til skærmlæsere på mobil |
| `StjernerFooter.module.css` | Stjernerne står stille ved reduceret bevægelse |
| `FilterPanel.module.css` | Udfoldning af genrer, skillelinjer og fokus |
| `SorterVaelger.module.css` | Kun bredden er tilbage. Resten ligger i dropdownen |
| `AlderSkyder.module.css`, `PrisSkyder.module.css` | Tydeligere fokus på skyderne |
| `Betalingsformular`, `DatoVaelger`, `DelKnap`, `FavoritKnap`, `FilterLinje`, `GenreFilter`, `LoginKort` og `TilbageKnap` (alle `.module.css`) | Ny, lysere fokusfarve |

---

## 12. Eksamensspørgsmål og svar

Prøv først at svare selv.

### Flow og React

**Hvorfor sender I event og dato i URL'en?**
Så bliver valget bevaret ved genindlæsning, og det passer til resten af købsflowet. Man må dog ikke stole på URL'en til ting som pris og rettigheder, fordi brugeren kan ændre den.

**Hvad er forskellen på `push` og `replace`?**
`push` tilføjer en side til historikken. `replace` erstatter den nuværende. Vi bruger `replace` efter køen, så tilbage-knappen går til eventet.

**Hvorfor lavede I en custom hook?**
Køen og betalingen havde samme problem. Med `useAfslut` ligger løsningen ét sted, så vi ikke gentager koden.

**Hvad er forskellen på `useState` og `useRef`?**
Når state ændres, kan React opdatere det, der vises. Når `ref.current` ændres, sker der ikke en ny rendering. Vi bruger derfor en ref til at huske, om funktionen allerede har kørt.

**Hvorfor skal man rydde op i `useEffect`?**
Ellers kan timere og lyttere blive ved med at køre. En gammel timer kunne for eksempel sende brugeren videre, efter de havde forladt køen.

**Hvorfor bruger I `Suspense` ved `useSearchParams`?**
URL-parametrene kendes ikke, når den statiske side bygges. `Suspense` afgrænser den del, der må vente til browseren.

**Hvornår skal man bruge `"use client"`?**
Når komponenten for eksempel skal bruge state, effects eller klik. Ellers kan den ofte være en Server Component.

### CSS og layout

**Hvorfor brugte I `sticky` og ikke `fixed`?**
`sticky` fylder stadig i layoutet, så indholdet ikke starter bag headeren.

**Hvorfor virker `sticky` nogle gange ikke?**
Det kan skyldes et element udenom, som er en scroll-container. Derfor bruger vi `overflow-x: clip` på `body`. `sticky` skal også have for eksempel `top`.

**Hvorfor bruger I en CSS-variabel til headerens højde?**
Højden bruges flere steder. Med en variabel skal den kun rettes ét sted for hver skærmstørrelse.

**Hvad gør `clamp()`?**
Den giver en fleksibel værdi med en nedre og øvre grænse.

### Tilgængelighed

**Hvad betyder a11y?**
Det er en forkortelse for *accessibility*, altså tilgængelighed. Der er 11 bogstaver mellem a og y.

**Betyder 0 axe-fejl, at siden er 100 % tilgængelig?**
Nej. Automatiske værktøjer finder kun nogle af problemerne. Man skal også teste manuelt, for eksempel med tastatur og skærmlæser.

**Hvorfor skal man helst bruge semantisk HTML?**
Elementer som `<button>` har indbygget betydning og tastaturstyring. ARIA kan give ekstra information, men tilføjer ikke selv tastaturfunktioner.

**Hvorfor er et flueben bedre end kun en grøn farve?**
Nogle kan ikke se forskel på farverne. Fluebenet viser det samme på en anden måde.

**Hvorfor er en placeholder ikke nok som label?**
Den forsvinder, når man skriver, og er ikke et pålideligt navn til feltet.

**Hvad er forskellen på `aria-activedescendant` og roving tabindex?**
Med `aria-activedescendant` bliver fokus på ét element, men skærmlæseren får at vide, hvilket valg der er aktivt. Med roving tabindex flytter det rigtige fokus mellem elementerne.

### Filtrering og data

**Hvorfor sker noget af filtreringen i browseren?**
Dato, by og sortering kan bruge events, der allerede er hentet. Derfor skal de ikke hentes igen. Med mange tusinde events bør mere ske i databasen.

**Hvorfor tjekker I `event_dato`?**
Et event kan have flere datoer. Tjekker man kun `starts_at`, kan et event mangle på en dag, hvor det faktisk finder sted.

**Hvorfor kan tidszoner give en forkert dato?**
Samme tidspunkt kan være to forskellige dage i to lande. Kl. 23.30 UTC den 20. december er den 21. december i Danmark.

**Hvorfor bruger I `localeCompare` med `"da"`?**
Så følger sorteringen danske regler, og Æ, Ø og Å kommer til sidst.

**Hvad er en race condition?**
Det er, når resultatet afhænger af, hvad der bliver færdigt først. `useHent` ignorerer gamle svar, så de ikke erstatter nye.

**Hvorfor ligger valgene først i en kladde?**
Så ændrer resultaterne sig ikke, mens man vælger. De bliver først brugt, når man klikker på "Vis resultater".

**Hvorfor lavede I én fælles dropdown?**
Byer og sortering fungerer ens. Genbrug giver samme udseende og tastaturstyring og gør koden lettere at vedligeholde.

### Sikkerhed, test og drift

**Er det et problem, at Supabase-nøglen kan ses i browseren?**
En publishable key er lavet til browseren. Data skal beskyttes med RLS. En secret eller service_role key må aldrig bruges der.

**Hvorfor brugte I en falsk Supabase i testene?**
Så ændrede testene ikke rigtige data. Vi kunne også teste særlige tilfælde, for eksempel et event tæt på midnat.

**Hvad gør `notFound()`?**
Den viser 404-siden, når koden opdager, at noget ikke findes, for eksempel et event med et ukendt id.

**Hvad ville I forbedre næste gang?**
Vi ville blandt andet lave genrerne i menuen til rigtige links, gøre søgeresultaterne klikbare, teste med en skærmlæser og i flere browsere og gøre headeren mindre på mobil.

---

## Ordliste

| Begreb | Forklaring |
|---|---|
| **A11y** | Forkortelse for accessibility, altså tilgængelighed. |
| **APG** | ARIA Authoring Practices Guide: vejledning i at bygge tilgængelige komponenter. |
| **ARIA** | HTML-attributter, der giver hjælpemidler ekstra information. Brug almindelig semantisk HTML først, når det er muligt. |
| **axe** | Værktøj, der automatisk finder nogle tilgængelighedsfejl. |
| **Baseline** | En måling før ændringen, som man kan sammenligne med. |
| **basePath** | Den del af stien, som hele hjemmesiden ligger under. |
| **Branch** | Et separat spor i Git. |
| **Callback** | En funktion, der gives videre, så den kan blive kaldt senere. |
| **Cleanup** | Oprydning i `useEffect`, for eksempel når man stopper en timer. |
| **Client Component** | Komponent med `"use client"`. Kan bruge state, effects og klik. Next.js kan stadig lave dens første HTML på forhånd. |
| **Commit** | En gemt version af ændringer i Git. |
| **Computed property** | Et feltnavn, der kommer fra en variabel: `{ [felt]: valg }`. |
| **CSS Modules** | CSS, hvor klassenavne kun gælder der, hvor filen bruges. |
| **CSS-variabel** | Værdi, der kan genbruges i CSS, for eksempel `--color-focus`. |
| **Custom hook** | Egen funktion, der samler React-logik. Navnet starter med `use`. |
| **Data-attribut** | Egen information i HTML, for eksempel `data-dag`. |
| **Deploy** | At lægge den færdige side online. |
| **Destructuring** | Henter værdier ud af et objekt eller en liste: `const { event } = data`. |
| **Dynamisk route** | En side, hvor en del af adressen skifter, for eksempel `/events/[id]`. |
| **Død kode** | Kode, der ikke bliver brugt. |
| **Edge case** | Et særligt eller usædvanligt tilfælde. |
| **Encoding** | At skrive specialtegn, så de kan bruges i for eksempel en URL. |
| **Event bubbling** | En hændelse går videre fra et element til elementerne udenom. |
| **Fallback** | Plan B, hvis det normale ikke virker. |
| **Falsy** | En værdi, der tæller som falsk, for eksempel `0`, `""` eller `null`. |
| **Filkonvention** | Et filnavn, som Next.js giver en bestemt funktion, for eksempel `page.js`. |
| **Flaky test** | En test, der nogle gange fejler, selvom koden er den samme. |
| **Fokus** | Viser, hvilket element tastaturet styrer. |
| **Genbrug** | At bruge samme kode flere steder i stedet for at kopiere den. |
| **Hook** | En funktion, der giver adgang til React-funktioner. Navnet starter med `use`. |
| **Hydration** | Når React kobles på HTML, der allerede er lavet, og gør den interaktiv. |
| **IntersectionObserver** | Holder øje med, om et element er synligt på skærmen. |
| **Key** | Hjælper React med at kende elementerne i en liste fra hinanden. |
| **Komponent** | En genbrugelig del af en React-side. |
| **Kontrast** | Forskellen i lysstyrke mellem to farver, skrevet som for eksempel 4,5:1. |
| **Kontrolleret komponent** | En komponent, hvor forælderen bestemmer værdien. |
| **Landmark** | Område på siden, som skærmlæsere kan hoppe til, for eksempel `<main>`. |
| **localeCompare** | Sammenligner tekst efter et sprogs regler. |
| **Media query** | CSS, der kun gælder under bestemte betingelser, for eksempel på små skærme. |
| **Metadata** | Information om siden, for eksempel titlen i browserfanen. |
| **Method chaining** | At kalde flere metoder efter hinanden. |
| **Miljøvariabel** | Opsætning uden for koden, for eksempel i `.env.local`. |
| **Mock** | Falsk version af noget, som bruges til test. |
| **Modulo (`%`)** | Giver resten efter en division. |
| **Mutation** | At ændre et eksisterende objekt eller en liste direkte. |
| **Opslagsobjekt** | Et objekt, hvor man finder en værdi eller funktion ud fra et navn. |
| **Optional chaining (`?.`)** | Giver `undefined`, hvis værdien før er `null` eller `undefined`. |
| **Paginering** | At dele mange resultater op på flere sider. |
| **Promise** | Et resultat, der kommer senere. |
| **Prop** | Værdi, en komponent får fra sin forælder. |
| **Pull request** | Et forslag om at samle ændringer fra en branch med en anden. |
| **Push** | At sende commits til GitHub. |
| **Query-parametre** | Værdier efter `?` i en URL: `?event=8&dato=16`. |
| **Race condition** | Når resultatet afhænger af, hvad der bliver færdigt først. |
| **Refaktorering** | At forbedre kodens opbygning. Det ændrer normalt ikke, hvad koden gør. |
| **Regex** | Regulært udtryk, der finder mønstre i tekst. |
| **Regressionstest** | Tjekker, at en ændring ikke har ødelagt noget andet. |
| **Relation** | Forbindelse mellem tabeller, for eksempel `event` og `event_dato`. |
| **Rendering** | Når React beregner, hvad en komponent skal vise. |
| **RLS** | Row Level Security: regler for, hvilke rækker en bruger må læse og ændre. |
| **Roving tabindex** | Kun ét element i en gruppe kan nås med Tab. Resten nås typisk med piletasterne. |
| **Scroll-container** | Et element, som indhold kan scrolle i. |
| **Semantisk HTML** | HTML-elementer valgt efter indholdets betydning. |
| **Separation of concerns** | At dele koden op, så hver del har sit eget ansvar. |
| **Server Component** | Standard i Next.js' App Router. Komponentens egen kode sendes ikke til browseren. Her kører den under build, fordi siden er statisk. |
| **Set** | En samling, hvor samme værdi kun kan findes én gang. |
| **Single source of truth** | Ét fælles sted, hvor den gældende værdi findes. |
| **Specificitet** | Hjælper med at afgøre, hvilken CSS-regel der gælder, når flere rammer det samme element. |
| **Spread (`...`)** | Kopierer eller pakker indhold ud fra et objekt eller en liste. |
| **Stale closure** | Når en funktion bruger gamle værdier fra en tidligere rendering. |
| **State** | Data, som React husker. Når de ændres, kan komponenten blive vist på ny. |
| **Statisk eksport** | Hjemmesiden bygges til færdige filer og behøver ikke en Next.js-server. |
| **stopPropagation** | Stopper en hændelse, så den ikke går videre til elementerne udenom. |
| **Suspense** | Viser midlertidigt indhold, mens en del af siden ikke er klar. |
| **Ternary operator** | En kort `if`/`else`: `a ? b : c`. |
| **useCallback** | Bevarer den samme funktion mellem renderinger, så længe dens afhængigheder ikke ændrer sig. |
| **useEffect** | Synkroniserer en komponent med noget uden for React, for eksempel en timer. |
| **useId** | React-hook, der laver et unikt id til en komponent. |
| **useRef** | Husker en værdi eller et element uden at give en ny rendering. |
| **UTC** | Fælles international tid, som lokale tidszoner regnes ud fra. |
| **Validering** | At tjekke, om data er gyldige, før de bruges. |
| **Versionsstyring** | At gemme og følge forskellige versioner af koden, for eksempel med Git. |
| **Viewport** | Den synlige del af siden i browseren. |
| **WCAG** | Internationale retningslinjer for tilgængeligt webindhold. |

## Kort forklaring til eksamen

> "Vi gjorde købsflowet mere sammenhængende ved at sende event og dato gennem køen i URL'en. Vi brugte `replace`, så tilbage-knappen ikke sender brugeren tilbage i køen. Da vi arbejdede med tilgængelighed, fandt vi ud af, at brugere med reduceret bevægelse kunne sidde fast, fordi koden ventede på en animation, der aldrig startede. Det løste vi med en custom hook og en fallback-timer. Headeren er `sticky`, så den stadig fylder i layoutet. Vi lavede også filtreringen om ud fra vores Figma-design med en kalender og en fælles dropdown, som kan bruges med tastatur. Datofilteret tjekker alle eventets datoer, og titlerne sorteres efter danske regler. Automatiske axe-tests gik fra 86 forekomster til 0, men vi ved, at man også skal teste manuelt."
