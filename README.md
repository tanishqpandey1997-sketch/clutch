# Clutch

**FOMO, but for saving.** A Gen Z savings app that makes skipping an impulse buy feel like a win.

![Clutch](docs/cover.webp)

[Open the app](https://clutch-app-nine-pink.vercel.app) · [Case study](https://www.tanisqpandey.studio/case-study/clutch/) · [Film](https://www.tanisqpandey.studio/case-study/clutch/#film)

## What it does
- **The hold:** pause a purchase and see its real price in hours of work
- **Clutch Score:** goes up when you skip and save
- **Stash:** goals you fill with the money you didn't spend
- **Squads:** save towards one goal with friends
- **Drops:** spend coins on rewards

| | |
|---|---|
| ![Hold](docs/02-hold.png) | ![Score](docs/03-score.png) |
| ![Squad](docs/04-squad.png) | ![Rewards](docs/05-rewards.png) |

## Run the web app
```bash
python3 -m http.server 5181 --bind 127.0.0.1 --directory app
```
Open http://127.0.0.1:5181. There is nothing to install.

## Run the phone app
```bash
cd mobile && npm install && npx expo start
```

## Built with
JavaScript, Expo and React Native, Firebase Auth and Firestore. The database rules are in `app/firestore.rules`.

The Firebase web key in `store.js` is a public identifier, not a password. The rules decide who can read what. To make your own version, use your own Firebase project.

## Good to know
Clutch tracks savings. It never holds or moves real money.
