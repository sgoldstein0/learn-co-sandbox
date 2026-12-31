# Foundry

A graphics engine for Entail. This public source snapshot includes the native Windows engine, a macOS OpenGL 4.1 renderer and an offline WebGL range. It contains no commercial game data, campaign scripts, saves or prebuilt executables.

## Try the range

From the source root, run `python3 -B web/pack.py` and open `build/Foundry.html` in a desktop browser with WebGL 2. The page works offline. The packer needs only Python's standard library. [The numeric range](web/range.fdy) comes from the [Entail scene](web/bake/), including the gait samples and CPU rasterizer. The [WebGL implementation](web/src/) handles the live view.

| Control | Action |
|---|---|
| 1 / 2 / 3 | Chase camera, cabin or free flight |
| Drag / wheel | Turn the camera and change distance |
| WASD / Q / E | Move the free camera |
| F | Fire a test pulse |
| Space / H / R | Pause, hide the interface or reset |

See the [scene packet specification](web/FDR1.md) for the units and layout. Regenerating the numerical input requires the separate Entail runtime modules in the scene manifest. The bundled packet suffices to build the demo.

## Run the native Mac check

Use an Apple silicon Mac with macOS 13 or later, a graphical desktop, Xcode command line tools and Node.js 18 or later. From the root run

```sh
python3 -B web/pack.py
node mac/emit.mjs
node tests/verify.mjs
bash mac/test.sh
```

The [renderer](mac/programs.entail) includes the world, clipped landscape, sky, interface, vegetation, bloom, final composite and effects programs. The [startup procedure](mac/launch.entail) hands native pixel format selection to a worker while the [macOS host](mac/platform.h) pumps window events. [The emitter](mac/emit.mjs) translates this project's Machine V1 records to C11. Only use it on trusted source.

The [native test](mac/smoke.c) links the eight programs, draws a triangle across the clip boundaries with the landscape program and draws an opaque panel with the HUD program. It checks the centre pixel after each draw. Expect white, followed by RGB 32, 128, 223. The [observer](mac/witness.swift) runs three instances in succession and checks both macOS Quit and normal window close. It uses a temporary working directory under `build/`. Timing starts inside each process at pixel format selection. The test includes no movie player, campaign logic or original game files.

## Windows engine

[Native 07](windows/native.entail) is the Entail Windows x64 implementation with its OpenGL 4.3 compatibility renderer, camera, fixed-step simulation, pose interpolation, effects, HUD, collision and terrain damage. [Project.entail](windows/Project.entail) is the build manifest for a compatible Entail compiler. A Windows play session also needs the separate Ridgebreak level pack `valley.dat`. The compiler and level pack are outside this source release.

## Scope

The numeric browser example and generated Mac test geometry are self-contained. A game using this engine supplies its own content separately. Public CI only fetches this public commit and uses the generated scene. It has no access to private repositories. Test digests in [verify.mjs](tests/verify.mjs) pin this snapshot. Review changes before updating them.
