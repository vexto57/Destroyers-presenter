# DESTROYERS – Cinematic Team Presenter

A professional, interactive web application that creates a **cinematic squad introduction** in the style of modern agency “Meet Our Team” presentations, adapted for a football / soccer team.

**Team:** Destroyers (fully editable)

---

## What it does

1. **Editor**
   - Team name + motto
   - Head Coach (full-body recommended – foot on the ball)
   - Goalkeeper (catching / holding the ball pose)
   - Unlimited field players (arms-crossed portraits work best)
   - Name, position/title, and short bio for every person
   - Photo upload for each member

2. **Cinematic Presentation**
   - Full-screen experience with stadium background
   - Smooth morph-style transitions (scale + fade + movement)
   - Appearance order:
     1. Team title + motto
     2. Head Coach (focused large + side cards of others)
     3. Goalkeeper (focused + ball indicator)
     4. First three players one-by-one (morph focus)
     5. Remaining players in groups of three
     6. Closing “We Destroy Limits”
   - Auto-play (~7.5 seconds per slide → roughly 60–90 seconds)
   - Manual controls + keyboard (Space, ← →, Esc)
   - Progress bar + timer

---

## How to use (local)

1. Unzip the folder.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
3. Upload photos, edit names, positions and bios.
4. Click **Generate Cinematic Presentation**.
5. The presentation starts automatically. Hover at the bottom for controls.

**Photo tips for best results**
- Coach → full body, commanding pose, ideally foot resting on a ball.
- Goalkeeper → catching or set pose holding a ball (matches the reference match-day artwork).
- Field players → arms crossed or confident stance (same style as the screenshots you provided).
- Black jersey with “DESTROYERS” text/logo is ideal (edit photos externally if needed).

---

## Deploy to GitHub Pages (get a public link)

1. Create a new GitHub repository (e.g. `destroyers-presenter`).
2. Upload **all** files and folders from this package:
   ```
   index.html
   css/
   js/
   assets/
   README.md
   ```
3. Go to **Settings → Pages**.
4. Under “Source” choose **Deploy from a branch** → `main` → `/ (root)`.
5. Wait 1–2 minutes. Your live link will be:

   `https://YOUR-USERNAME.github.io/destroyers-presenter/`

Anyone with the link can open the tool and generate presentations.

---

## File structure

```
destroyers-team-presenter/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/
│   ├── stadium-bg.jpg          ← used as cinematic background
│   └── Screenshot_*.jpg        ← reference images (optional)
└── README.md
```

---

## Customisation

- Slide duration → `js/app.js` → constant `SLIDE_DURATION` (milliseconds).
- Background image → `css/style.css` → `#bg-layer`.
- Colours & fonts → CSS variables at the top of `style.css`.
- No build step, no server, no external dependencies required (only Google Fonts).

---

## Notes on face / jersey generation

This browser version displays the photos you upload **exactly as provided**.  
It does **not** perform automatic face-swap or jersey generation (that would require heavy AI models).

For higher-end results:
1. Prepare the photos externally (Photoshop, CapCut, Runway, etc.) so the person is already in a black DESTROYERS jersey and the desired pose.
2. Upload the finished photos into the app.

The presentation will then look fully professional and cinematic.

---

Built for a professional squad reveal.  
**DESTROYERS – We Destroy Limits.**
