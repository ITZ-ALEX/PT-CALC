/**
 * ============================================================================
 * CERTIFICATE DESIGNS CONFIG (Top 3 Teams: Champions, Runner Up, 2nd Runner Up)
 * ============================================================================
 *
 * HOW TO ADD A NEW CERTIFICATE DESIGN:
 *   1. Create a folder inside `certificate-designs/`, e.g. `certificate-designs/my_cert/`
 *   2. Put 4 images inside it:
 *        - `preview.jpg` (or .png) -> Champions mockup preview shown in Step 1
 *        - `rank1.jpg`   (or .png) -> Empty Champions (1st place) template
 *        - `rank2.jpg`   (or .png) -> Empty Runner Up (2nd place) template
 *        - `rank3.jpg`   (or .png) -> Empty Second Runner Up (3rd place) template
 *   3. Add an entry to `window.CERTIFICATE_DESIGNS` below and run `sync-designs.bat`.
 */

window.CERTIFICATE_DESIGNS = [
  {
    id: 'vanguard-green',
    name: 'Vanguard Green Achievement',
    badge: 'Top 3 Certificates',
    resolutionLabel: '819 × 1024 HD',
    width: 819,
    height: 1024,

    previewImage: 'certificate-designs/vanguard-green/preview.jpg',
    rankImages: {
      1: 'certificate-designs/vanguard-green/rank1.jpg',
      2: 'certificate-designs/vanguard-green/rank2.jpg',
      3: 'certificate-designs/vanguard-green/rank3.jpg'
    },

    logos: {
      left: { enabled: true, cx: 60, cy: 61.5, maxW: 92, maxH: 98, defaultImage: null },
      right: { enabled: true, cx: 760.5, cy: 61.5, maxW: 92, maxH: 98, defaultImage: null },
      crest: { enabled: false, cx: 0, cy: 0, maxW: 0, maxH: 0, defaultImage: null }
    },

    fields: {
      teamName: {
        x: 409.5,
        y: 482,
        maxWidth: 320,
        maxHeight: 220,
        fontSize: 54,
        minFontSize: 22,
        lineHeight: 1.12,
        weight: 800,
        italic: true,
        font: 'Oswald',
        color: '#0b0b0b',
        align: 'center',
        uppercase: false
      },
      kills: {
        x: 146.5,
        y: 427,
        maxWidth: 92,
        fontSize: 44,
        weight: 800,
        italic: true,
        font: 'Oswald',
        color: '#0b0b0b',
        align: 'center'
      },
      pp: {
        x: 146.5,
        y: 550.5,
        maxWidth: 92,
        fontSize: 44,
        weight: 800,
        italic: true,
        font: 'Oswald',
        color: '#0b0b0b',
        align: 'center'
      },
      total: {
        x: 674,
        y: 427,
        maxWidth: 92,
        fontSize: 44,
        weight: 800,
        italic: true,
        font: 'Oswald',
        color: '#0b0b0b',
        align: 'center'
      },
      wins: {
        x: 674,
        y: 550.5,
        maxWidth: 92,
        fontSize: 44,
        weight: 800,
        italic: true,
        font: 'Oswald',
        color: '#0b0b0b',
        align: 'center'
      }
    },

    socials: {
      enabled: true,
      y: 984.5,
      centerX: 409.5,
      color: '#ffffff',
      fontSize: 18,
      weight: 600,
      font: 'Poppins',
      iconW: 22,
      iconH: 22,
      ytW: 26,
      ytH: 18,
      gap: 48,
      patchOverDefault: null
    }
  }
];
