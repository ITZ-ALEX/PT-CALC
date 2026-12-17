/**
 * ============================================================================
 * POINTS TABLE DESIGNS CONFIG (Edit ONLY this file to add/update designs!)
 * ============================================================================
 *
 * HOW TO ADD A NEW DESIGN:
 *   1. Create a folder inside `designs/`, e.g. `designs/my_design/`
 *   2. Put two images inside it:
 *        - `preview.png` (or .jpg) -> Shown in Step 1 "Choose a Design"
 *        - `blank.png`   (or .jpg) -> Clean editable background without text
 *   3. Copy one of the design blocks below, paste it at the end of
 *      `window.POINTS_TABLE_DESIGNS`, and update `id`, `name`, image paths,
 *      and the X / Y coordinates.
 *   4. If you open `index.html` directly from your folder (file://),
 *      double-click `sync-designs.bat` once so offline PNG export works.
 *      (If you host on a website / localhost, it works automatically!)
 *
 * See `HOW_TO_ADD_DESIGN.md` for a ready-to-copy AI prompt that reads
 * all X / Y coordinates from your image for you!
 */

window.resolveDesignAsset = function (path) {
  if (!path) return null;
  if (window.DESIGN_ASSETS) {
    if (window.DESIGN_ASSETS[path]) return window.DESIGN_ASSETS[path];
    const lower = path.toLowerCase();
    const matchKey = Object.keys(window.DESIGN_ASSETS).find(k => k.toLowerCase() === lower);
    if (matchKey) return window.DESIGN_ASSETS[matchKey];
  }
  return path;
};

window.POINTS_TABLE_DESIGNS = [
  // --------------------------------------------------------------------------
  // DESIGN 1: Imperial Dark Showdown
  // --------------------------------------------------------------------------
  {
    id: 'vanguard',
    name: 'Imperial Dark Showdown',
    badge: '12 Teams',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'designs/vanguard/preview.jpg',
    blankImage: 'designs/vanguard/blank.jpg',

    logos: {
      left: { enabled: true, cx: 66, cy: 62, maxW: 96, maxH: 96, defaultImage: null },
      right: { enabled: true, cx: 753, cy: 62, maxW: 96, maxH: 96, defaultImage: null },
      crest: { enabled: true, cx: 409.5, cy: 122, maxW: 340, maxH: 195, defaultImage: null }
    },

    headings: {
      subHeading: {
        x: 409.5, y: 230, maxWidth: 650,
        fontSize: 24, weight: 800, font: 'Poppins',
        align: 'center', color: '#ffffff', uppercase: true, skipIfEmpty: false
      },
      mainHeading: {
        x: 409.5, y: 286, maxWidth: 720,
        fontSize: 74, weight: 800, font: 'Oswald',
        align: 'center', color: '#ffffff', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      rowCenters: [409.5, 456.5, 502.5, 549.5, 596.5, 642.5, 689.5, 735.5, 782.5, 829.5, 875.5, 922.5],
      color: '#ffffff',
      font: 'Poppins',
      columns: {
        name: { x: 288, maxWidth: 210, fontSize: 19, weight: 700, align: 'center', uppercase: true },
        booyah: { x: 490, maxWidth: 50, fontSize: 18, weight: 700, align: 'center', hideZero: false },
        pp: { x: 580, maxWidth: 50, fontSize: 18, weight: 700, align: 'center' },
        kills: { x: 655, maxWidth: 50, fontSize: 18, weight: 700, align: 'center' },
        total: { x: 739, maxWidth: 55, fontSize: 18, weight: 800, align: 'center' }
      }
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
  // DESIGN 2: Imperial Desert Showdown
  // --------------------------------------------------------------------------
  {
    id: 'sand',
    name: 'Imperial Desert Showdown',
    badge: '12 Teams',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'designs/sand/preview.jpg',
    blankImage: 'designs/sand/blank.png',

    logos: {
      left: { enabled: true, cx: 78, cy: 72, maxW: 96, maxH: 96, defaultImage: null },
      right: { enabled: true, cx: 730, cy: 56, maxW: 120, maxH: 65, defaultImage: null },
      crest: { enabled: true, cx: 409.5, cy: 96, maxW: 310, maxH: 150, defaultImage: null }
    },

    headings: {
      subHeading: {
        x: 409.5, y: 196, maxWidth: 500,
        fontSize: 26, weight: 800, font: 'Oswald',
        align: 'center', color: '#1c120c', uppercase: true, skipIfEmpty: false
      },
      mainHeading: {
        x: 409.5, y: 272, maxWidth: 680,
        fontSize: 68, weight: 800, font: 'Oswald',
        align: 'center', color: '#1c120c', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      rowCenters: [396.5, 436.5, 477.5, 517.5, 558.5, 599.0, 639.5, 679.5, 719.5, 759.5, 800.5, 840.5],
      color: '#1c120c',
      font: 'Poppins',
      columns: {
        name: { x: 190, maxWidth: 210, fontSize: 17, weight: 700, align: 'left', uppercase: true },
        booyah: { x: 459, maxWidth: 45, fontSize: 17, weight: 600, align: 'center', hideZero: true },
        pp: { x: 540, maxWidth: 45, fontSize: 17, weight: 600, align: 'center' },
        kills: { x: 612.5, maxWidth: 45, fontSize: 17, weight: 600, align: 'center' },
        total: { x: 704.5, maxWidth: 50, fontSize: 17, weight: 800, align: 'center' }
      }
    },

    socials: {
      enabled: true,
      y: 964,
      centerX: 409.5,
      color: '#1c120c',
      fontSize: 16,
      weight: 600,
      font: 'Poppins',
      iconW: 19,
      iconH: 19,
      ytW: 23,
      ytH: 16,
      gap: 32,
      patchOverDefault: {
        x: 110, y: 940, width: 600, height: 52, color: '#ecdbcb',
        defaultIg: 'vanguardesportz',
        defaultYt: 'vanguard esports'
      }
    }
  },

  // --------------------------------------------------------------------------
  // DESIGN 3: The Void Chapionship
  // --------------------------------------------------------------------------
  {
    id: 'void',
    name: 'The Void Championship',
    badge: '12 Teams',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'designs/void/preview.png',
    blankImage: 'designs/void/blank.png',

    logos: {
      left: { enabled: true, cx: 58, cy: 56, maxW: 88, maxH: 88, defaultImage: 'designs/void/wolf.png' },
      right: { enabled: true, cx: 761, cy: 56, maxW: 88, maxH: 88, defaultImage: 'designs/void/wolf.png' },
      crest: { enabled: true, cx: 409.5, cy: 122, maxW: 310, maxH: 170, defaultImage: 'designs/void/crest.png' }
    },

    headings: {
      subHeading: {
        x: 80, y: 196, maxWidth: 260,
        fontSize: 30, weight: 800, font: 'Oswald',
        align: 'left', color: '#ffffff', uppercase: true, skipIfEmpty: true
      },
      mainHeading: {
        x: 409.5, y: 268, maxWidth: 680,
        fontSize: 76, weight: 800, font: 'Oswald',
        align: 'center', color: '#ffffff', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      rowCenters: [409.5, 456.5, 502.5, 549.5, 596.5, 642.5, 689.5, 735.5, 782.5, 829.5, 875.5, 922.5],
      color: '#ffffff',
      font: 'Poppins',
      columns: {
        name: { x: 288, maxWidth: 215, fontSize: 18, weight: 700, align: 'center', uppercase: true },
        booyah: { x: 490, maxWidth: 50, fontSize: 18, weight: 700, align: 'center', hideZero: false },
        pp: { x: 580, maxWidth: 50, fontSize: 18, weight: 700, align: 'center' },
        kills: { x: 655, maxWidth: 50, fontSize: 18, weight: 700, align: 'center' },
        total: { x: 739, maxWidth: 55, fontSize: 18, weight: 800, align: 'center' }
      }
    },

    socials: {
      enabled: true,
      y: 964,
      centerX: 409.5,
      color: '#ffffff',
      fontSize: 16,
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
  // DESIGN 4: The Ascension Cup 
  // --------------------------------------------------------------------------
  {
    id: 'ascension',
    name: 'Ascension Cup',
    badge: '12 Teams',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'designs/Ascension/preview.png',
    blankImage: 'designs/Ascension/blank.png',

    logos: {
      left: { enabled: true, cx: 112, cy: 58, maxW: 80, maxH: 30, defaultImage: null },
      right: { enabled: true, cx: 699, cy: 58, maxW: 80, maxH: 30, defaultImage: null },
      crest: { enabled: true, cx: 409.5, cy: 67, maxW: 150, maxH: 60, defaultImage: null }
    },

    headings: {
      subHeading: {
        x: 409.5, y: 123, maxWidth: 630,
        fontSize: 22, weight: 800, font: 'Montserrat',
        align: 'center', color: '#000000', uppercase: true,
        letterSpacing: 7, skipIfEmpty: false
      },
      mainHeading: {
        x: 409.5, y: 190, maxWidth: 635,
        fontSize: 88, weight: 400, font: 'Oswald',
        align: 'center', color: '#000000', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      rowCenters: [319.5, 370, 421, 472, 527, 578, 629, 679.5, 730.5, 781, 835, 886],
      color: '#000000',
      font: 'Montserrat',
      columns: {
        name: { x: 288, maxWidth: 265, fontSize: 17, weight: 800, align: 'center', uppercase: true },
        booyah: { x: 485, maxWidth: 64, fontSize: 17, weight: 800, align: 'center', hideZero: false },
        pp: { x: 562, maxWidth: 64, fontSize: 17, weight: 800, align: 'center' },
        kills: { x: 642, maxWidth: 64, fontSize: 17, weight: 800, align: 'center' },
        total: { x: 726, maxWidth: 68, fontSize: 17, weight: 800, align: 'center' }
      }
    },

    // Social handles inside the black bottom bar (bar spans y ≈ 944–1000)
    socials: {
      enabled: true,
      y: 971,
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
    id: 'frost',
    name: 'Frost Booyah Showdown',
    badge: '12 Teams',
    resolutionLabel: '1080 × 1350 HD',
    width: 1080,
    height: 1350,

    previewImage: 'designs/frost/preview.png',
    blankImage: 'designs/frost/blank.png',

    // Usable area is x = 50 → 1005 (barbed wire starts at ~1008), so centre = 527
    logos: {
      left:  { enabled: true, cx: 135, cy: 125, maxW: 150, maxH: 150, defaultImage: null },
      right: { enabled: true, cx: 920, cy: 125, maxW: 150, maxH: 150, defaultImage: null },
      crest: { enabled: true, cx: 527, cy: 125, maxW: 420, maxH: 190, defaultImage: null }
    },

    headings: {
      subHeading: {
        x: 527, y: 268, maxWidth: 800,
        fontSize: 30, weight: 800, font: 'Poppins',
        align: 'center', color: '#ffffff', uppercase: true, skipIfEmpty: false
      },
      mainHeading: {
        x: 527, y: 342, maxWidth: 900,
        fontSize: 80, weight: 800, font: 'Oswald',
        align: 'center', color: '#ffffff', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      // first row centre = 512, row pitch ≈ 57.8px, last row = 1148
      rowCenters: [512, 570, 627.5, 685.5, 743, 801, 859, 916.5, 974.5, 1032, 1090, 1148],
      color: '#0d2347',   // dark navy, since the rows are light blue (white would be unreadable)
      font: 'Poppins',
      columns: {
        rank:   { x: 148, maxWidth: 60,  fontSize: 24, weight: 800, align: 'center' },
        name:   { x: 345, maxWidth: 330, fontSize: 25, weight: 700, align: 'center', uppercase: true },
        booyah: { x: 625, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center', hideZero: false },
        kills:  { x: 724, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center' },  // ELIMS
        pp:     { x: 819, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center' },  // PLACE
        total:  { x: 916, maxWidth: 80,  fontSize: 24, weight: 800, align: 'center' }
      }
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
    id: 'divine-dark',
    name: 'Divine Weekly Showdown',
    badge: '12 Teams',
    resolutionLabel: '1080 × 1350 HD',
    width: 1080,
    height: 1350,

    previewImage: 'designs/divine-dark/preview.png',
    blankImage: 'designs/divine-dark/blank.png',

    // Usable width is x = 65 → 990. Side vertical text sits at x < 50 and x > 1055.
    logos: {
      left:  { enabled: true, cx: 150, cy: 130, maxW: 140, maxH: 140, defaultImage: null },
      right: { enabled: true, cx: 930, cy: 130, maxW: 140, maxH: 140, defaultImage: null },
      crest: { enabled: true, cx: 527, cy: 130, maxW: 360, maxH: 170, defaultImage: null }
    },

    // Free area above the header bar is y = 0 → 440, on a light background, so the text is dark
    headings: {
      subHeading: {
        x: 527, y: 300, maxWidth: 700,
        fontSize: 28, weight: 800, font: 'Poppins',
        align: 'center', color: '#111111', uppercase: true, skipIfEmpty: false
      },
      mainHeading: {
        x: 527, y: 392, maxWidth: 800,
        fontSize: 76, weight: 800, font: 'Oswald',
        align: 'center', color: '#111111', uppercase: true
      }
    },

    table: {
      maxTeams: 12,
      // first row centre = 522, last row = 1139, pitch ≈ 56.1px
      rowCenters: [522, 578, 634, 690.5, 746.5, 802.5, 858.5, 914.5, 971, 1027, 1083, 1139],
      color: '#ffffff',   // rows are dark grey, so white text
      font: 'Poppins',
      columns: {
        // Rank numbers 01-12 and the crown are baked into the image, so there is no rank column
        name:   { x: 235, maxWidth: 400, fontSize: 25, weight: 700, align: 'left', uppercase: true },
        booyah: { x: 620, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center', hideZero: false },
        kills:  { x: 717, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center' },  // ELIMS
        pp:     { x: 808, maxWidth: 70,  fontSize: 24, weight: 700, align: 'center' },  // PLACE
        total:  { x: 912, maxWidth: 80,  fontSize: 24, weight: 800, align: 'center' }
      }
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
  },
];
