/**
 * ============================================================================
 * HIDDEN POINTS TABLE DESIGNS CONFIG (Code-Locked Designs)
 * ============================================================================
 *
 * HOW TO ADD A HIDDEN (CODE-LOCKED) POINTS TABLE DESIGN:
 *   1. Create a folder inside `hidden-designs/`, e.g. `hidden-designs/my_vip/`
 *   2. Put your images inside it:
 *        - `preview.png` (or .jpg / .webp) -> Shown after entering the access code
 *        - `blank.png`   (or .jpg / .webp) -> Clean editable background without text
 *        - (Optional) default logos like `wolf.png`, `crest.png`
 *   3. Copy a design block below, paste it into `window.HIDDEN_POINTS_TABLE_DESIGNS`,
 *      and set:
 *        - `id`: unique ID (different from public designs in `designs.js`)
 *        - `accessCode`: the secret code users must enter in "Custom PT"
 *        - `logos.left.enabled`, `logos.right.enabled`, `logos.crest.enabled`:
 *          set `true` to allow uploading/showing that logo, or `false` to disable it
 *        - `headings.subHeading.enabled`, `headings.mainHeading.enabled`:
 *          set `false` if headings are already baked into the image
 *        - `socials.enabled`: set `true` or `false` to enable/disable social handles
 *   4. If you open `index.html` directly from your folder (file://),
 *      double-click `sync-designs.bat` once so offline PNG export works.
 */

window.HIDDEN_POINTS_TABLE_DESIGNS = [
  // --------------------------------------------------------------------------
  // HIDDEN DESIGN: Torture Esports - Per Match (Code: TORTURE123)
  // --------------------------------------------------------------------------
  {
    id: 'torture',
    name: 'Torture Esports — Per Match',
    badge: 'Hidden • 12 Teams',
    accessCode: 'TORTURE123',
    resolutionLabel: '576 × 768',
    width: 576,
    height: 768,

    previewImage: 'hidden-designs/torture/preview.webp',
    blankImage: 'hidden-designs/torture/blank.webp',

    logos: {
      left: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null },
      right: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null },
      crest: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null }
    },

    headings: {
      subHeading: { enabled: false },
      mainHeading: { enabled: false }
    },

    table: {
      maxTeams: 12,
      rowCenters: [228.5, 264, 300, 337, 372.5, 409, 446, 482.5, 520, 555.5, 591, 628.5],
      color: '#141414',
      font: 'Poppins',
      columns: {
        name: { x: 274.5, maxWidth: 168, fontSize: 14, weight: 700, align: 'center', uppercase: true },
        booyah: { x: 419, maxWidth: 26, fontSize: 14, weight: 700, align: 'center', hideZero: false },
        pp: { x: 458.5, maxWidth: 36, fontSize: 14, weight: 700, align: 'center' },
        kills: { x: 503.5, maxWidth: 36, fontSize: 14, weight: 700, align: 'center' },
        total: { x: 543.5, maxWidth: 28, fontSize: 14, weight: 800, align: 'center' }
      }
    },

    socials: {
      enabled: false
    }
  },

  // --------------------------------------------------------------------------
  // HIDDEN DESIGN: Torture Esports - Overall Standing (Code: TORTURE123)
  // --------------------------------------------------------------------------
  {
    id: 'torture-overall',
    name: 'Torture Esports — Overall Standing',
    badge: 'Hidden • 12 Teams',
    accessCode: 'TORTURE123',
    resolutionLabel: '614 × 768',
    width: 614,
    height: 768,

    previewImage: 'hidden-designs/torture-overall/preview.webp',
    blankImage: 'hidden-designs/torture-overall/blank.webp',

    logos: {
      left: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null },
      right: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null },
      crest: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null }
    },

    headings: {
      subHeading: { enabled: false },
      mainHeading: { enabled: false }
    },

    table: {
      maxTeams: 12,
      rowCenters: [167, 289.5, 329, 368.5, 408, 448, 487.5, 527, 567, 607, 646, 686],
      color: '#ffffff',
      font: 'Poppins',
      columns: {
        name: { x: 254, maxWidth: 215, fontSize: 14, weight: 700, align: 'center', uppercase: true },
        booyah: { x: 396.5, maxWidth: 36, fontSize: 14, weight: 700, align: 'center', hideZero: false },
        pp: { x: 443.5, maxWidth: 36, fontSize: 14, weight: 700, align: 'center' },
        kills: { x: 490.5, maxWidth: 36, fontSize: 14, weight: 700, align: 'center' },
        total: { x: 540, maxWidth: 40, fontSize: 14, weight: 800, align: 'center' }
      },
      rowOverrides: {
        0: {
          columns: {
            name: { x: 478, y: 167, maxWidth: 126, fontSize: 14, weight: 800, color: '#141414', align: 'center', uppercase: true },
            booyah: { x: 400, y: 231, maxWidth: 26, fontSize: 14, weight: 800, color: '#141414', align: 'center', hideZero: false },
            pp: { x: 440.5, y: 231, maxWidth: 26, fontSize: 14, weight: 800, color: '#141414', align: 'center' },
            kills: { x: 480.5, y: 231, maxWidth: 26, fontSize: 14, weight: 800, color: '#141414', align: 'center' },
            total: { x: 520.5, y: 231, maxWidth: 26, fontSize: 14, weight: 800, color: '#141414', align: 'center' }
          }
        }
      }
    },

    socials: {
      enabled: false
    }
  }
];
