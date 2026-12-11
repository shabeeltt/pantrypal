<p align="center">
  <img src="site/logo.svg" alt="PantryPal logo" width="96">
</p>

<h1 align="center">PantryPal</h1>

A pantry and food-waste tracker, built in the open as a side project by [shabeeltt](https://github.com/shabeeltt). The idea: add what's in your kitchen, see what expires soon, and waste less food.

<p align="center">
  <a href="https://github.com/shabeeltt/pantrypal/releases/latest"><strong>Download the Android APK</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/list.webp" alt="Pantry list" width="200">
  <img src="docs/screenshots/add.webp" alt="Add item screen" width="200">
  <img src="docs/screenshots/settings.webp" alt="Settings" width="200">
  <img src="docs/screenshots/dark.webp" alt="Pantry list in dark mode" width="200">
</p>

**Status:** v0.1 is out. It works fully offline and your items stay on your phone. The plan for what comes next is in [PLAN.md](PLAN.md).

## Features

- Add, edit and delete items with quantity, unit, category, expiry date and notes
- Items sorted by what expires first, with a colour for each: expired, soon or fine
- Search, plus Fridge, Freezer and Shelf filters
- Light, dark or system theme

## Install

Android only for now. Open the [latest release](https://github.com/shabeeltt/pantrypal/releases/latest) on your phone, download the `.apk` file and open it. Android will ask you to allow installing apps from your browser, because the app isn't on the Play Store yet.

## What's here

| Folder | Contents |
|---|---|
| `app/` | The mobile app (React Native with Expo and TypeScript) |
| `server/` | A small Node.js API. A stub for now; it isn't used until accounts and sync arrive |
| `site/` | A simple landing page |
| `docs/` | Screenshots used in this README |

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer. From the repository root:

```bash
npm install
npm run app
```

This starts the Expo dev server. Open the app on an Android phone with the Expo Go app by scanning the QR code, or press `w` in the terminal to try it in a browser.

| Command | What it does |
|---|---|
| `npm run app` | Start the Expo dev server |
| `npm run server` | Start the API on http://localhost:3000 |
| `npm run typecheck` | Type-check the app and server |
| `npm run lint` | Check the app code for likely mistakes |
| `npm run format` | Format the app code with Prettier |
| `npm test` | Run the unit tests |

Every pull request runs the type-check, lint, formatting check and tests on GitHub, so you can see whether a change is ready before it's merged.

## Come and join in

This is a learning project, and you're welcome to learn alongside it. You don't need to be an expert; being curious is enough. A few ways to take part:

- **Ask or suggest:** open an [issue](../../issues) with a question, an idea or a bug.
- **Chat:** start a [discussion](../../discussions) about design, React Native, or how something works.
- **Try your first pull request:** fix a typo, tidy a screen, or pick something small. It's a safe place to practise forking, branching, opening a PR and going through a code review.
- **Follow along:** read the code and the plan, and see how a project like this takes shape.

This is a side project, so replies may take a while. Thanks for your patience.
