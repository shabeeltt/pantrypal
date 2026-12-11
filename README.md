<p align="center">
  <img src="site/logo.svg" alt="PantryPal logo" width="96">
</p>

<h1 align="center">PantryPal</h1>

A pantry and food-waste tracker, built in the open as a side project by [shabeeltt](https://github.com/shabeeltt). The idea: add what's in your kitchen, see what expires soon, and waste less food.

**Status:** just getting started. Right now the app is a single "Your pantry is empty" screen. The plan for what comes next is in [PLAN.md](PLAN.md).

## What's here

| Folder | Contents |
|---|---|
| `app/` | The mobile app (React Native with Expo and TypeScript) |
| `server/` | A small Node.js API. A stub for now; it isn't used until accounts and sync arrive |
| `site/` | A simple landing page |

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
