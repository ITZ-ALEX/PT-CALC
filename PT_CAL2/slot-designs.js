/**
 * ============================================================================
 * SLOT LIST DESIGNS CONFIG (Edit ONLY this file to add/update slot designs!)
 * ============================================================================
 *
 * HOW TO ADD A NEW SLOT LIST DESIGN:
 *   1. Create a folder inside `slot-designs/`, e.g. `slot-designs/neon/`
 *   2. Put two images inside it:
 *        - `preview.png` (or .jpg) -> Shown in Step 1 "Choose a Slot List Design"
 *        - `blank.png`   (or .jpg) -> Clean editable background without text
 *   3. Copy one of the design blocks below, paste it at the end of
 *      `window.SLOT_LIST_DESIGNS`, and update `id`, `name`, image paths,
 *      and the X / Y coordinates.
 *   4. If you open `index.html` directly from your folder (file://),
 *      double-click `sync-designs.bat` once so offline PNG export works.
 *      (If you host on a website / localhost, it works automatically!)
 *
 * See `HOW_TO_ADD_DESIGN.md` for details.
 */

window.SLOT_LIST_DESIGNS = [
  // --------------------------------------------------------------------------
  // SLOT DESIGN 1: Imperial Showdown Slot List
  // --------------------------------------------------------------------------
  {
    id: 'imperial',
    name: 'Imperial Showdown',
    badge: '12 Slots',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'slot-designs/imperial/preview.jpg',
    blankImage: 'slot-designs/imperial/blank.jpg',

    logos: {
      left: { cx: 55.5, cy: 55, maxW: 80, maxH: 85, defaultImage: null },
      right: { cx: 762.5, cy: 55, maxW: 80, maxH: 85, defaultImage: null },
      crest: { cx: 409.5, cy: 161.5, maxW: 300, maxH: 205, defaultImage: null }
    },

    headings: {
      day: {
        x: 46, y: 264, maxWidth: 320,
        fontSize: 28, weight: 700, font: 'Poppins',
        align: 'left', color: '#ffffff', uppercase: true, skipIfEmpty: true
      },
      stage: {
        x: 44, y: 334, maxWidth: 490,
        fontSize: 92, weight: 700, font: 'Oswald',
        align: 'left', color: '#ffffff', uppercase: true
      }
    },

    slots: {
      // 'two-column' = Slots 1-6 on left, 7-12 on right (6 rowCenters)
      // 'single-column' = Slots 1-12 stacked vertically (12 rowCenters, uses `single`)
      layout: 'two-column',
      maxSlots: 12,
      rowCenters: [475.5, 521.5, 568.5, 615, 661.5, 708],
      color: '#ffffff',
      font: 'Poppins',
      fontSize: 17,
      weight: 600,
      uppercase: true,
      left: { x: 151, maxWidth: 245, align: 'left' },
      right: { x: 668, maxWidth: 245, align: 'right' }
    },

    socials: {
      enabled: true,
      y: 984,
      centerX: 409.5,
      color: '#ffffff',
      fontSize: 17,
      weight: 600,
      font: 'Poppins',
      iconW: 20,
      iconH: 20,
      ytW: 24,
      ytH: 17,
      gap: 36,
      patchOverDefault: null
    }
  },


  {
    id: 'void',
    name: 'Void',
    badge: '12 Slots',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'slot-designs/Void/preview.png',
    blankImage: 'slot-designs/Void/blank.png',

    logos: {
      left: { cx: 55.5, cy: 55, maxW: 80, maxH: 85, defaultImage: null },
      right: { cx: 762.5, cy: 55, maxW: 80, maxH: 85, defaultImage: null },
      crest: { cx: 409.5, cy: 161.5, maxW: 300, maxH: 205, defaultImage: null }
    },

    headings: {
      day: {
        x: 46, y: 264, maxWidth: 320,
        fontSize: 28, weight: 700, font: 'Poppins',
        align: 'left', color: '#ffffff', uppercase: true, skipIfEmpty: true
      },
      stage: {
        x: 44, y: 334, maxWidth: 490,
        fontSize: 92, weight: 700, font: 'Oswald',
        align: 'left', color: '#ffffff', uppercase: true
      }
    },

    slots: {
      // 'two-column' = Slots 1-6 on left, 7-12 on right (6 rowCenters)
      // 'single-column' = Slots 1-12 stacked vertically (12 rowCenters, uses `single`)
      layout: 'two-column',
      maxSlots: 12,
      rowCenters: [475.5, 521.5, 568.5, 615, 661.5, 708],
      color: '#ffffff',
      font: 'Poppins',
      fontSize: 17,
      weight: 600,
      uppercase: true,
      left: { x: 151, maxWidth: 245, align: 'left' },
      right: { x: 668, maxWidth: 245, align: 'right' }
    },

    socials: {
      enabled: true,
      y: 984,
      centerX: 409.5,
      color: '#ffffff',
      fontSize: 17,
      weight: 600,
      font: 'Poppins',
      iconW: 20,
      iconH: 20,
      ytW: 24,
      ytH: 17,
      gap: 36,
      patchOverDefault: null
    }
  },

  // --------------------------------------------------------------------------
  // SLOT DESIGN 3: Imperial Desert Showdown Slot List
  // --------------------------------------------------------------------------
  {
    id: 'sand',
    name: 'Imperial Desert Showdown',
    badge: '12 Slots',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'slot-designs/sand/preview.jpg',
    blankImage: 'slot-designs/sand/blank.jpg',

    logos: {
      left: { cx: 66.5, cy: 72.5, maxW: 108, maxH: 115, defaultImage: null },
      right: { cx: 748.5, cy: 72.5, maxW: 108, maxH: 115, defaultImage: null },
      crest: { cx: 409.5, cy: 118, maxW: 260, maxH: 150, defaultImage: null }
    },

    headings: {
      day: {
        x: 409.5, y: 250, maxWidth: 640,
        fontSize: 34, weight: 500, font: 'Poppins',
        align: 'center', color: '#1c120c', uppercase: true, skipIfEmpty: true
      },
      stage: {
        x: 302, y: 324, maxWidth: 472,
        fontSize: 94, weight: 700, font: 'Oswald',
        align: 'center', color: '#000000', uppercase: true
      }
    },

    slots: {
      layout: 'two-column',
      maxSlots: 12,
      rowCenters: [436, 476.5, 517, 558, 598, 639],
      color: '#1c120c',
      font: 'Poppins',
      fontSize: 17,
      weight: 500,
      uppercase: true,
      left: { x: 188, maxWidth: 214, align: 'left' },
      right: { x: 628, maxWidth: 206, align: 'right' }
    },

    socials: {
      enabled: true,
      y: 987,
      centerX: 409.5,
      color: '#1c120c',
      fontSize: 17,
      weight: 500,
      font: 'Poppins',
      iconW: 20,
      iconH: 20,
      ytW: 24,
      ytH: 17,
      gap: 40,
      patchOverDefault: null
    }
  },






  {
    id: 'frost-slots',
    name: 'Frost Showdown',
    badge: '12 Slots',
    resolutionLabel: '1080 × 1350 HD',
    width: 1080,
    height: 1350,

    previewImage: 'slot-designs/frost/preview.png',
    blankImage: 'slot-designs/frost/blank.png',

    // Symmetric around the table centre (x = 540). Right logo kept clear of the barbed wire (x > 1030)
    logos: {
      left:  { cx: 120, cy: 85, maxW: 105, maxH: 112, defaultImage: null },
      right: { cx: 960, cy: 85, maxW: 105, maxH: 112, defaultImage: null },
      crest: { cx: 540, cy: 190, maxW: 400, maxH: 230, defaultImage: null }
    },

    // Free space above the table is y = 0 → 480 (snow cap starts at ~490)
    headings: {
      day: {
        x: 100, y: 352, maxWidth: 420,
        fontSize: 34, weight: 700, font: 'Poppins',
        align: 'left', color: '#ffffff', uppercase: true, skipIfEmpty: true
      },
      stage: {
        x: 98, y: 450, maxWidth: 800,
        fontSize: 100, weight: 700, font: 'Oswald',
        align: 'left', color: '#ffffff', uppercase: true
      }
    },

    slots: {
      // 'two-column' = Slots 1-6 on left, 7-12 on right (6 rowCenters)
      layout: 'two-column',
      maxSlots: 12,
      // first row = 596, last row = 944, pitch ≈ 69.6
      rowCenters: [596, 665.5, 735, 804.5, 874, 944],
      color: '#000000',
      font: 'Poppins',
      fontSize: 26,
      weight: 700,
      uppercase: true,
      // Left names start just after the baked-in slot number (ends ~x = 190), stop before the divider (x = 540)
      left:  { x: 205, maxWidth: 320, align: 'left' },
      // Right names end before the baked-in slot number box (starts ~x = 884)
      right: { x: 870, maxWidth: 320, align: 'right' }
    },

    // Sits inside the light-blue strip at the bottom (y ≈ 1272 → 1350)
    socials: {
      enabled: true,
      y: 1311,
      centerX: 540,
      color: '#0d2347',
      fontSize: 22,
      weight: 600,
      font: 'Poppins',
      iconW: 26,
      iconH: 26,
      ytW: 32,
      ytH: 22,
      gap: 44,
      patchOverDefault: null
    }
  },




  {
    id: 'divine-dark-slots',
    name: 'Divine Weekly Showdown',
    badge: '12 Slots',
    resolutionLabel: '1080 × 1350 HD',
    width: 1080,
    height: 1350,

    previewImage: 'slot-designs/divine-dark/preview.png',
    blankImage: 'slot-designs/divine-dark/blank.png',

    // Usable width is x = 95 → 985. Vertical side text sits at x < 50 and x > 1055.
    logos: {
      left:  { cx: 150, cy: 110, maxW: 130, maxH: 130, defaultImage: null },
      right: { cx: 930, cy: 110, maxW: 130, maxH: 130, defaultImage: null },
      crest: { cx: 540, cy: 150, maxW: 360, maxH: 180, defaultImage: null }
    },

    // Free area above the table is y = 0 → 490, on a light background, so the text is dark
    headings: {
      day: {
        x: 107, y: 372, maxWidth: 420,
        fontSize: 32, weight: 700, font: 'Poppins',
        align: 'left', color: '#111111', uppercase: true, skipIfEmpty: true
      },
      stage: {
        x: 105, y: 465, maxWidth: 800,
        fontSize: 92, weight: 700, font: 'Oswald',
        align: 'left', color: '#111111', uppercase: true
      }
    },

    slots: {
      // 'two-column' = Slots 1-6 on left, 7-12 on right (6 rowCenters)
      layout: 'two-column',
      maxSlots: 12,
      // first row = 585, last row = 934, pitch ≈ 69.8
      rowCenters: [585, 655, 725, 795, 864.5, 934],
      color: '#ffffff',   // rows are dark grey, so white text
      font: 'Poppins',
      fontSize: 26,
      weight: 700,
      uppercase: true,
      // Left names start after the baked-in slot number (ends ~x = 180), stop before the divider (x = 540)
      left:  { x: 205, maxWidth: 320, align: 'left' },
      // Right names end before the baked-in slot number (starts ~x = 895), start after the divider
      right: { x: 875, maxWidth: 320, align: 'right' }
    },

    // Sits inside the dark strip at the bottom (y ≈ 1242 → 1350)
    socials: {
      enabled: true,
      y: 1296,
      centerX: 540,
      color: '#ffffff',
      fontSize: 22,
      weight: 600,
      font: 'Poppins',
      iconW: 26,
      iconH: 26,
      ytW: 32,
      ytH: 22,
      gap: 44,
      patchOverDefault: null
    }
  }
];
