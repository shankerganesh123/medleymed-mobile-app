# MedleyMed PharmaOS field agent app

Interactive prototype of the mobile app for field agents: login, home, collection, delivery, handover, expenses and end of day. 61 screens, in light and dark mode.

All data is sample data. OTP, camera, QR payment, bank and location steps are simulated.

## Open it

Online: https://shankerganesh123.github.io/medleymed-mobile-app/

Open `PharmaOS_Redesign.html` in a browser. It is one file and works offline. The demo login code is `123456`.

To see it on a phone, open `Start phone preview.command` on a Mac and type the address it shows into the phone's browser. Both must be on the same Wi-Fi.

## Folders

| Path | Contents |
|---|---|
| `index.html` | Start page for GitHub Pages; opens the prototype |
| `PharmaOS_Redesign.html` | The built prototype |
| `screens/` | Picture of every screen; dark mode in `dark/` |
| `src/` | Source: design tokens, components, screens, motion |
| `src/illustrations/` | 3D models and the script that renders them |

## Change it

Edit the files in `src`, then build:

```sh
cd src
python3 build.py
```

Do not edit the built HTML by hand; the next build replaces it.

The pictures in `src/assets/art` only need rendering again when a 3D model changes. That needs Node, Google Chrome, and the packages `playwright-core` and `three@0.170`:

```sh
NODE_PATH=<folder with the packages>/node_modules node illustrations/render.js
```
