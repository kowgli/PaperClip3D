# Universal Paperclips 3D

**[▶ Play online now](https://kowgli.github.io/PaperClip3D/)**

An unofficial clone of [Universal Paperclips](https://www.decisionproblem.com/paperclips/) by Frank Lantz. It uses the original game code and adds a live 3D view, a redesigned interface, time controls, and in-game help.

## Original author and publication permission

**The project maintainer confirms that Frank Lantz, the original author of Universal Paperclips, agreed to the publication of Universal Paperclips 3D.**

This is an independent adaptation, not an official release. Permission to publish this adaptation is separate from the MIT license for the new work in this repository.

## Play

**[Download the game (ZIP)](https://github.com/kowgli/PaperClip3D/archive/refs/heads/main.zip)**, extract it, and open [`dist/index.html`](dist/index.html) in a browser with WebGL 2 support. If you already cloned the repository, just open that file. No build, Node.js, server, or internet connection is required to play.

- Click **Make Paperclip** to start. **Help** explains the controls you have unlocked.
- Drag the scene to rotate it and use **+** and **−** to zoom. Click **System Log** to review recent messages.
- Use the time controls to slow down, pause, or speed up play. Resuming returns to 1x.
- Progress saves in your browser. Click the autosave countdown to save immediately. Return to the same site or offline file in the same browser profile to continue. Online and offline saves are separate.

## Screenshots

Start with a hand press and a spool of wire.

![Manual production with the press, wire supply, and pricing controls](docs/screenshots/workshop.jpg)

<details>
<summary>See how the workshop grows and what comes later (spoilers)</summary>

The workshop changes as you buy equipment. Cartons stack up when production outpaces sales.

![Automated workshop with robotic arms, a price billboard, and a delivery van](docs/screenshots/automation.jpg)

The swarm spreads from the center of the map. Stars turn from blue to red as the swarm reaches them.

![At 46% explored, the red core of the spiral is surrounded by blue, unexplored stars](docs/screenshots/survey.jpg)

</details>

## Build from source

Install Node.js and npm, then run these commands in the repository root:

```sh
npm ci
npm run build
```

The build bundles the game, renderer, styles, and audio into `dist/index.html`. Keep `dist/three-LICENSE.txt` alongside it when distributing the build. The playable build is tracked in Git. After changing the source, rebuild and commit the updated files in `dist/`.

## Development and testing

`build.cjs` packages the supplied game in `ref/`. `adapt.cjs` integrates its scripts with the simulation clock in `clock.js`. The 3D scenes live in `world.js`, `empire.js`, and `survey.js`; the interface is in `ui.html` and `style.css`.

With Chrome installed, run `node test.cjs` for a browser smoke test. It uses a temporary profile, checks input and saving, simulates progression, and captures screenshots. It does not play the entire campaign.

## License and credits

- **New work:** The [MIT License](LICENSE) applies to the original contributions made for this 3D adaptation.
- **Original game:** The source and assets in `ref/`, including their bundled copies, are not relicensed under MIT. They remain the work of their respective rights holders. See the [original game](https://www.decisionproblem.com/paperclips/) for credits.
- **Three.js:** The renderer is distributed under its own MIT license. The build copies its copyright and license notice to `dist/three-LICENSE.txt`.
