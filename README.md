# Rayhan Uddin Nayeem — 3D Motorcycle Portfolio

An interactive 3D portfolio: visitors ride a motorcycle along a mountain road and stop at eight checkpoints (About, Education, Skills, Projects, Experience, Milestones, Adventures, Contact). There is also a classic scrolling version, and visitors who can't run 3D get that version automatically.

Built with React + Vite, Three.js, React Three Fiber and Drei. The world (terrain, road, river, bridges, trees, bike, rider, checkpoint models) is generated in code, so there are no heavy model files to download.

## Run it on your computer (E: drive)

1. Install Node.js 20 or newer from nodejs.org.
2. Unzip this folder to `E:\rayhan-portfolio`.
3. Open a terminal in that folder:

   ```
   E:
   cd \rayhan-portfolio
   npm install
   npm run dev
   ```

4. Open the address it prints (usually http://localhost:5173).

`npm install` puts all dependencies in `E:\rayhan-portfolio\node_modules`, so everything stays on the E: drive.

## Put it online with Vercel

**Option A: GitHub (recommended, auto-updates on every push)**

1. Create a new GitHub repository and push this folder to it.
2. Go to vercel.com, sign in with GitHub, click **Add New → Project** and import the repository.
3. Vercel detects Vite automatically (build command `npm run build`, output folder `dist`). Click **Deploy**.

**Option B: from the terminal**

```
npm install -g vercel
vercel        # first time: log in and accept the defaults
vercel --prod
```

## Updating the content

Everything written on the site is in **`src/data/profile.js`**:

- `contact`: add your email, GitHub, LinkedIn (each one appears once it is filled in; adding an email also turns on the contact form).
- `cvUrl`: put your CV at `public/cv.pdf` and set `cvUrl: '/cv.pdf'` to show the **Download CV** button.
- `projects`: add GitHub links (`github`) and screenshots (`image`, e.g. `/projects/sinwar.png` in `public/projects/`).
- `photos`: every photo with its title, caption, tags and the section it appears in. To add one, put it in `src/assets/photos/`, import it at the top of the file and add an entry. Clicking any photo opens a full-screen viewer (arrow keys to browse, Esc to close).
- `achievements`: add competitions, awards or certificates as they happen.

The profile photo is `src/assets/profile.jpg`. Some photos also hang on frames inside the 3D world (workshop, campsite, university, timeline board); those are set in `src/world/Checkpoints.jsx`.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Throttle |
| S / ↓ | Brake / reverse |
| A D / ← → | Steer |
| E | Open the nearby checkpoint |
| Esc | Close the panel |

Phones and tablets get on-screen buttons. The **Contact** button and the **Sections** menu are always on screen, so nobody has to ride to find your details.

## Project structure

```
src/
  data/profile.js     ← all portfolio content
  data/sections.js    ← the 8 checkpoints (names, colours)
  world/track.js      ← road, terrain, river and checkpoint layout (maths)
  world/Landscape.jsx ← terrain, road, bridges, water, distant mountains
  world/Scenery.jsx   ← instanced trees and rocks (+ tree collision)
  world/Motorcycle.jsx← bike + rider model
  world/Checkpoints.jsx← the 8 checkpoint objects
  world/World.jsx     ← canvas, lighting, bike physics, camera
  ui/                 ← welcome screen, HUD, panels, mobile controls, classic page
```

Tip: open the site with `#debug` at the end of the address to get `window.__bike` in the browser console for testing.
