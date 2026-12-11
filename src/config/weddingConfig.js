// Wedding_Config — the single source of truth for every wedding-specific value.
//
// Requirement 14.6: this file is the ONLY place in the repository that holds any
// of the values requirement 14 enumerates. Components read from here; they never
// restate a couple name, a date, a time, a venue name, or a palette hex.
//
// Two sanctioned exceptions, both documented where they live:
//   - `src/index.css`'s `@theme` block carries the same four palette hexes as
//     *style* tokens, while this file carries them as *data* for the DressCode
//     swatches. Tailwind v4 cannot read a JS module at build time, so the pair
//     is unavoidable and deliberate.
//   - `scripts/generate-placeholders.mjs` carries a third, build-time-only copy
//     to paint the placeholder images. It never ships in the bundle.

// Every numbered .webp in the gallery folder is pulled into the build at once
// via Vite's import.meta.glob (eager), so adding or removing photos is a matter
// of dropping files in src/assets/gallery/ and re-running the converter — no
// import line per image to maintain. The map is keyed by path and unordered, so
// it is sorted by filename to get a deterministic 01 → NN sequence.
const galleryModules = import.meta.glob('../assets/gallery/*.webp', {
  eager: true,
  import: 'default',
})

const galleryFiles = Object.keys(galleryModules).sort()

/**
 * The Ceremony_Datetime as a fixed absolute instant, offset-anchored on purpose
 * (requirement 3.6, 3.3). `Date.parse` resolves the `+08:00` offset at parse
 * time, so every runtime derives the same epoch value regardless of host
 * timezone. Edit this one string to move the wedding.
 */
export const CEREMONY_DATETIME = '2027-02-06T14:00:00+08:00'

/** The Palette. Four entries, each a name and a #rrggbb value. (14.4, 7.2, 7.3) */
export const palette = [
  { name: 'Sage', hex: '#55705f' },
  { name: 'Light Sage', hex: '#a3b899' },
  { name: 'Cream', hex: '#ede0cd' },
  { name: 'Silver Gray', hex: '#c0c0c0' },
]

// Each venue name is written exactly once, as a constant, and then used twice:
// once as the displayed `venueName` and once as the input to the Maps URL below.
// Holding the string in one binding is what makes 14.6 structural rather than a
// convention someone has to remember.
const CEREMONY_VENUE = 'Our Lady of Guadalupe Parish Church, Pagsanjan, Laguna'
const RECEPTION_VENUE = 'La Revelacion Farm Resort, Brgy. Calusiche, Pagsanjan, Laguna'

/**
 * Builds a Google Maps URL from a venue name using Google's documented
 * universal cross-platform search form. This single form resolves correctly on
 * desktop, Android, and iOS, so there is no per-platform branching and no
 * user-agent sniffing anywhere in the site.
 *
 * Deriving the URL rather than pasting a pre-encoded literal is deliberate: the
 * link and the venue name are then incapable of drifting apart. Rename a venue
 * and its map link follows in the same edit. The config test asserts each
 * `mapsUrl` contains `encodeURIComponent(venueName)` for its own venue, and
 * with this construction that assertion holds by definition rather than by
 * someone having remembered to re-encode a string by hand.
 *
 * A `maps.app.goo.gl` short link is deliberately NOT used: those are minted
 * server-side by Google, cannot be constructed offline, and a guessed one 404s.
 *
 * The couple may later paste a precise Maps share link or a place-ID URL over
 * either `mapsUrl` value below — replace `mapsSearchUrl(...)` with the literal
 * string and nothing else in the repository needs to change.
 */
function mapsSearchUrl(venueName) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueName)}`
}

const weddingConfig = {
  // 14.1
  couple: {
    groomName: 'Bricx Carasco',
    brideName: 'Giohannah Mae Manambit',
    displayNames: 'Bricx & Hannah',
    // Kept short on purpose: it sits on one line under "Bricx & Hannah" at 320px.
    tagline: 'One promise, and every day after.',
    // Wedding hashtags. `hashtag` shows in the hero (under the date); `hashtagAlt`
    // shows in the closing footer. Owned here so no component restates them (14.6).
    hashtag: '#itinadHANNAHsiBRICXparakayMAE',
    hashtagAlt: '#BRICXandHANNAHwillgetMAErried',
  },

  // 14.2
  schedule: {
    ceremonyDatetime: CEREMONY_DATETIME,
    displayDate: 'February 6, 2027',
    displayTime: '2:00 PM',
  },

  // 14.3 — one venue name and one Google Maps URL per venue. See mapsSearchUrl
  // above for why the URLs are derived rather than pasted, and for how to swap
  // in a precise share link later.
  ceremony: {
    label: 'Ceremony',
    venueName: CEREMONY_VENUE,
    mapsUrl: mapsSearchUrl(CEREMONY_VENUE),
  },
  reception: {
    label: 'Reception',
    venueName: RECEPTION_VENUE,
    mapsUrl: mapsSearchUrl(RECEPTION_VENUE),
    // The reception follows the ceremony later the same day. Held on the
    // reception group (not `schedule`, which anchors the ceremony instant the
    // countdown and the .ics file are built from) because it is a display-only
    // time for the reception card and drives no date arithmetic.
    displayTime: '4:00 PM',
  },

  palette,

  /**
   * 5.1 — the OurStory section copy. The couple chose to open with scripture
   * rather than a first-person narrative, so `story` now holds a Bible verse
   * and `storyReference` its attribution. OurStory renders the verse as a
   * centred quotation with the reference as a cite line beneath it.
   *
   * A verse is intentionally short — well under the long-form-prose bound the
   * original narrative sat in — so the config test's word floor was lowered to
   * match this shorter, quotation-style copy. To go back to a longer narrative,
   * rewrite `story`, clear `storyReference` (or set it to an empty string), and
   * the section renders the plain paragraph again with no cite line.
   */
  story:
    'For I know the plans I have for you, declares the Lord, plans to prosper ' +
    'you and not to harm you, plans to give you hope and a future.',
  storyReference: 'Jeremiah 29:11',

  /**
   * The Getting-There / Venue section copy. The couple chose to close that
   * section with scripture rather than repeat the ceremony and reception
   * details already shown in Wedding_Details. `Venue` renders `verse` as a
   * centred quotation with `verseReference` as a cite line beneath it — the
   * same blockquote pattern OurStory uses. The two map links themselves now
   * live on the Wedding_Details cards, next to their venue info.
   */
  venue: {
    verse:
      'Love is patient, love is kind. It does not envy, it does not boast, it ' +
      'is not proud. It does not dishonor others, it is not self-seeking, it ' +
      'is not easily angered, it keeps no record of wrongs. Love does not ' +
      'delight in evil but rejoices with the truth. It always protects, always ' +
      'trusts, always hopes, always perseveres.',
    verseReference: '1 Corinthians 13:4-7',
  },

  /**
   * The wedding entourage, in the exact ceremonial order the couple requested.
   * Held here (14.6) so the `Entourage` section never hard-codes a name — swap
   * a placeholder for a real name and nothing else in the repository changes.
   *
   * Shape mirrors how the section groups them on screen:
   *   - `parents`        → two side-by-side groups (groom / bride), each a list
   *                        of { role, name } rows.
   *   - `principalSponsors` → ninongs / ninangs, two columns of plain names.
   *   - `honorAttendants`   → best man / maid of honor, two { role, name } rows.
   *   - `weddingParty`      → groomsmen / bridesmaids, two columns of names.
   *   - `candleVeilSponsors`→ candle / veil, two side-by-side name lists.
   *   - `cordSponsors`      → one list of names.
   *   - `bearers`           → bible / banner / ring / coin { role, name } rows.
   *   - `flowerGirls`       → one list of names.
   *
   * Every value below is a placeholder in `[...]` form on purpose; replace the
   * bracketed text with the real names when they are confirmed.
   */
  entourage: {
    parents: {
      groom: {
        title: 'Parents of the Groom',
        members: [
          { role: 'Father of the Groom', name: 'Romulo Carasco' },
          { role: 'Mother of the Groom', name: 'Nora Carasco' },
        ],
      },
      bride: {
        title: 'Parents of the Bride',
        members: [
          { role: 'Father of the Bride', name: 'Bernie Manambit' },
          { role: 'Mother of the Bride', name: 'Delma Toque' },
        ],
      },
    },
    principalSponsors: {
      title: 'Principal Sponsors',
      ninongs: {
        title: 'Ninongs',
        names: [
          'Jhude Nombre',
          'Luisito Carasco',
          'Edward Almontero',
          'Nichael Trinidad',
          'Florian Ablis',
          'Francis Jay Opelanio',
          'Oliver Joko Santiago',
          'Belden Jake Elbo',
          'Rod Fernandez',
          'Jo Mesina',
          'Norman Goma',
          'Wildan Mirasol',
          'Felipe Cristobal',
          'Greg Rosales',
          'Reynan Osma',
          'Arlbert Bundalian',
          'Pablito Rapiz',
          'Ricky Babaan',
        ],
      },
      ninangs: {
        title: 'Ninangs',
        names: [
          'Gerlyn Nombre',
          'Erlene Carasco',
          'Lolita Cabantog',
          'Leny Banaag',
          'Rosally Ablis',
          'Mylene Espenida',
          'Vivian Tamayo',
          'Marievic Cao',
          'Mirmal Semrau',
          'Theresa Macalalad',
          'Ma. Concepcion Goma',
          'Rosemarie Cruz',
          'Flora Cristobal',
          'Mylene Rosales',
          'Caselyn Osma',
          'Nivea Bundalian',
          'Marlyn Rapiz',
          'Vilma Babaan',
        ],
      },
    },
    honorAttendants: {
      members: [
        { role: 'Best Man', name: 'Jerjecx Carasco' },
        { role: 'Maid of Honor', name: 'Jaycel Madellin Soriano' },
      ],
    },
    weddingParty: {
      groomsmen: {
        title: 'Groomsmen',
        names: [
          'Joemarc Ablis',
          'Zenrick Babaan',
          'Fritz Bautista',
          'Mark Nino Ignacio',
          'John Levy Manalo',
          'John Reigne Febrero',
          'John Aronn Guillermo',
        ],
      },
      bridesmaids: {
        title: 'Bridesmaids',
        names: [
          'Jeline Anne Cabrega',
          'Vanessa Angela Buquid',
          'Katrina Jean Angeles',
          'Jhannelle Carasco',
          'Jerry Mae Hular',
          'Kathleen Joyce Salgado',
          'Ann Jeniel Yusores',
        ],
      },
    },
    candleVeilSponsors: {
      candle: {
        title: 'Candle Sponsors',
        names: ['Naif Quismundo', 'Renalyn Ual'],
      },
      veil: {
        title: 'Veil Sponsors',
        names: ['Julius Ablis', 'Rizzi Elan Ruiz'],
      },
    },
    cordSponsors: {
      title: 'Cord Sponsors',
      names: ['John Veyle Manalo', 'Sheena Carrillo'],
    },
    bearers: {
      members: [
        { role: 'Banner Bearer', name: ['Sebastian Calyx Ong', 'Marien Kier Carasco'] },
        { role: 'Bible Bearer', name: 'Enzo Kiel Bundalian' },
        { role: 'Ring Bearer', name: 'Gabriel Almontero' },
        { role: 'Coin Bearer', name: 'Max Illano' },
      ],
    },
    flowerGirls: {
      title: 'Flower Girls',
      names: [
        'Tifanny Carasco',
        'Kysha Rei Carasco',
        'Charlotte Carasco',
        'Mireya Laelynn Razal',
        'Herminey Mhela Almontero',
      ],
    },
  },

  dressCode: {
    // 7.1 — semi-formal / garden-formal, phrased as an invitation rather than a
    // rule list. It points at the four swatches DressCode renders beside this
    // text (7.2, 7.3) and calls them a guide, not a uniform. The heat and the
    // grass are named because a 2 PM church ceremony followed by a farm-resort
    // reception in Pagsanjan genuinely calls for light fabrics and flat shoes,
    // and telling guests so is kinder than letting them find out on the day.
    guidance:
      'Semi-formal, garden-formal — dressed for an afternoon you will want ' +
      'photographs of. The swatches beside this note are the palette we ' +
      'built the day around; take them as a guide rather than a uniform, and ' +
      'anything resting near sage or soft neutral will sit beautifully ' +
      'in every frame. Pagsanjan in February is warm and humid, so choose ' +
      'light, breathable fabrics over anything you would have to endure. The ' +
      'reception is on grass and the evening runs long, so bring shoes you can ' +
      'stand and dance in.',
  },

  // 14.5 — every entry pairs a bundled import with alternative text. width and
  // height carry the intrinsic dimensions of the files (1200x800 .webp exports
  // of the couple's photos; full-size originals live in originals/gallery/).
  // The array is generated from whatever numbered .webp files sit in the gallery
  // folder (see galleryFiles above), so the count tracks the files on disk.
  // Refine each `alt` to describe its photo when convenient.
  gallery: galleryFiles.map((path, index) => {
    const n = index + 1
    const padded = String(n).padStart(2, '0')
    return {
      subject: `photo-${padded}`,
      src: galleryModules[path],
      alt: `Bricx and Hannah, photo ${n} of ${galleryFiles.length}.`,
      width: 1200,
      height: 800,
    }
  }),

  // Consumed by lib/icalendar.js. There is deliberately NO `location` key here:
  // `buildCeremonyEvent()` reads `ceremony.venueName`, so the venue string
  // exists exactly once in the repository (14.6, 9.3).
  calendar: {
    summary: 'Wedding of Bricx & Hannah',
    description: 'We would love to have you with us.',
    durationMinutes: 90,
  },

  rsvp: {
    formName: 'rsvp',
    minGuests: 1,
    maxGuests: 10,
  },
}

export default weddingConfig
