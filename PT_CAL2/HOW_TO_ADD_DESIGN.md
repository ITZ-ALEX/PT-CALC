# How to Add a New Points Table or Slot List Design Yourself

Both studios are completely data-driven. You never need to edit `index.html`, `script.js`, or `style.css`.

- **Points Table Designs:** images go in `designs/<name>/`, config goes in `designs.js`
- **Hidden / Code-Locked Points Table Designs:** images go in `hidden-designs/<name>/`, config goes in `hidden-designs.js`
- **Slot List Designs:** images go in `slot-designs/<name>/`, config goes in `slot-designs.js`

---

## Step 1: Put Your Images in the Right Folder

- **For a Points Table design:** create `designs/<your_name>/` (e.g. `designs/neon/`)
- **For a Hidden Points Table design:** create `hidden-designs/<your_name>/` (e.g. `hidden-designs/vip/`)
- **For a Slot List design:** create `slot-designs/<your_name>/` (e.g. `slot-designs/neon/`)

Put these two images inside that folder:
- `preview.png` (or `.jpg`) — the sample preview image shown in Step 1 "Choose a Design"
- `blank.png` (or `.jpg`) — the clean editable background without team names/logos/headings
- *(Optional)* default logos/crest if the template has built-in logos (e.g. `crest.png`, `wolf.png`)

---

## Step 2: Run `sync-designs.bat` (If opening `index.html` offline from a folder)

- Double-click **`sync-designs.bat`**. It packs everything in `designs/` and `slot-designs/` into `design-assets.js` in 1 second so PNG export works offline (`file://`) on PC and phone.
- *(If hosted on a web server, skip or run anyway so offline copies stay updated.)*

---

## Step 3: Get Coordinates From Any AI

Upload your **preview image** to any AI and paste:

**For Points Table (`designs.js`):**
> Give me the exact pixel coordinates for this image (tell me its width x height first) formatted for `designs.js`:
> 1. `logos.left`, `logos.right`, `logos.crest`: `{ cx, cy, maxW, maxH }`
> 2. `headings.subHeading` and `headings.mainHeading`: `{ x, y, maxWidth, fontSize, align, color }`
> 3. `table.rowCenters`: array of 12 center Y coordinates from Rank 1 to Rank 12
> 4. `table.columns`: `name`, `booyah`, `pp`, `kills`, `total` (and `rank` if rank numbers are not pre-drawn) with `{ x, maxWidth, fontSize, align }` and `table.color`
> 5. `socials`: `{ y, centerX, color, fontSize }` for the bottom social handles

**For Slot List (`slot-designs.js`):**
> Give me the exact pixel coordinates for this slot list image (tell me its width x height first) formatted for `slot-designs.js`:
> 1. `logos.left`, `logos.right`, `logos.crest`: `{ cx, cy, maxW, maxH }`
> 2. `headings.day` and `headings.stage`: `{ x, y, maxWidth, fontSize, align, color }`
> 3. `slots.rowCenters`: center Y coordinates for the rows (6 rows if two-column left/right, or 12 rows if single-column)
> 4. `slots.left` & `slots.right` (or `slots.single`): `{ x, maxWidth, align }` and `slots.color`
> 5. `socials`: `{ y, centerX, color, fontSize }`

---

## Step 4: Paste Into `designs.js`, `hidden-designs.js`, or `slot-designs.js`

1. Open `designs.js` (public Points Table), `hidden-designs.js` (code-locked Points Table), or `slot-designs.js` (Slot List).
2. Copy one existing design block, add a comma `,` after the previous block, and paste your new block at the end of the array.
3. Update `id`, `name`, `width`, `height`, `previewImage`, `blankImage`, and your coordinates.
   - For **`hidden-designs.js`**, also set `accessCode: 'YOURCODE'` — the design will stay hidden until the user enters that code inside **Custom PT**.
   - To enable/disable any logo or social handles on a design, set `enabled: true` or `enabled: false` on `logos.left`, `logos.right`, `logos.crest`, and `socials`.
4. Save and refresh (and run `sync-designs.bat` if opening `index.html` offline via `file://`).
