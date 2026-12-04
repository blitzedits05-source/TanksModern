# TanksModern

Modern Tanks — 3D tank game built for the browser with HTML, CSS, JavaScript and Three.js.

## Project
- index.html — entry point (redirects to play.html)
- play.html — playable 3D prototype and mobile controls
- hangar.html — 3D hangar / vehicle inspection

## Asset investigation (UnityFS source files)
The supplied UnityFS bundles were unpacked into Unity SerializedFile data for inspection. The following names were confirmed by inspecting the asset metadata:

- tanksshared.assets: tank-related shaders/material metadata, tank animations, tankdebris.fbx, tankflags.fbx, and tank debris texture references.
- tanksattachments.assets: texture entries named Armored_Albedo, Armored_Normal, Hunter_Albedo, Hunter_Normal, plus related roughness / metallic / RMAO maps.
- mapsshared.assets: environment asset references including rustycar.fbx, arenafloor.fbx, road/floor and vegetation textures.
- explosions.assets: explosion and smoke texture/material references and tank_explode.prefab.
- smoke.assets: smoke material references and tank exhaust / smoke prefab references.

IMPORTANT: these are confirmed metadata/path names, not exported, ready-to-use model or texture files. The full tank mesh has not yet been extracted. The .assets and .resS files still require a compatible Unity SerializedFile extractor before converting supported meshes/textures for Three.js.

## Import target
Prefer .glb/.gltf for meshes and .png/.webp for textures. Keep any third-party game assets local unless you have permission to redistribute them.

## Latest update
- hangar.html now uses a generated camouflage CanvasTexture on the in-project T-34-85 model, so the hangar no longer requests missing GLB/ZIP files.
- The supplied UnityFS bundles are unpacked, but the tank texture payloads remain in Unity SerializedFile / resource-stream form. No original APK texture or full tank mesh has been exported yet; the generated camouflage is a temporary project texture, not an extracted game asset.

## Current model update
- Added `tank-model.js`, a shared procedural T-34-85 model with a shaped hull, cast-style turret, 85 mm gun, five road wheels per side, idlers, drive wheels, individual track shoes, hatches, lights, exhausts and stowage details.
- Both `hangar.html` and `play.html` now use this shared model instead of their previous low-detail placeholder tank.
- This is an original procedural approximation, not an extracted original Tanks Blitz asset. It still needs visual inspection and tuning on an Android device.
