# 3D Craft Playbook — Bruno Simon's folio-2025

This is a practical reference for future work on this portfolio. It records techniques verified by inspecting Bruno Simon's public `brunosimon/folio-2025` source. The goal is to learn the craft and apply it to Erion's own world—not to paste generic Three.js effects onto it.

## The central lesson

**Model the object as an authored 3D asset first; use code to make it part of the world.**

The landing letters in Bruno's current source are not a `TextGeometry` title generated at runtime. `LandingArea.setLetters()` retrieves the Blender-authored `letters` references and attaches contact-force events to their existing physical colliders. The visual form, bevels, proportions, topology, and physical collider setup are authored in the 3D scene/assets. Runtime code supplies behaviour.

Do not replace authored scene geometry with a font extrusion and call it equivalent.

## Verified source patterns

### 1. Blender-authored scene assets and references

- Bruno's repository includes the editable Blender source (`resources/folio-2025.blend`) and exported GLB scene assets (including `static/areas/areas.glb`).
- Area models contain named objects and reference markers. The area system parses those references and registers eligible scene children.
- `Area.setObjects()` calls `game.objects.addFromModel()` for scene children, then parses references.
- `Objects.getFromModel()` interprets model names containing physical-type markers and child collider names such as `cuboid`, `hull`, `trimesh`, `tube`, and `ball`.
- This separates render geometry from collision geometry. Use simple collision proxies where possible; do not use expensive render-mesh trimeshes without a reason.

### 2. Visual and physical objects are paired

- `Objects.add()` stores a visual object and a Rapier physical body as one game object.
- The physical body's transform drives the visual object's transform while it is awake.
- Fixed objects are positioned from the physical body's transform on registration.
- For the name sculpture, prefer a Blender-authored visual mesh plus one or more deliberately designed simple colliders, registered through the project's existing object pipeline.
- Never create a second unrelated rigid body or manually sync transforms if the existing object manager can own the object.

### 3. Materials must belong to the environment

- Bruno's `MeshDefaultMaterial` is not a plain standard material. It integrates scene lighting, core/drop shadows, terrain-colour light bounce, fog, water handling, and the game's reveal effect.
- For world objects, start with the project's material system and tune material properties there. A standalone `MeshStandardMaterial` or `MeshBasicMaterial` can look pasted-on because it bypasses parts of the world shading.
- Use physically plausible roughness/metalness and restrained emissive accents. Let actual lighting and environment reflections create colour; avoid an obvious arbitrary rainbow vertex gradient as a substitute for material design.
- Verify cast/receive shadows and the object's appearance in the actual scene and camera, not an isolated material preview only.

### 4. Behaviour is authored in the scene, orchestrated in code

- `LandingArea.setLetters()` only adds contact-force events and plays the existing brick-hit audio. It does not generate the letters.
- Use named Blender references for anchors, interaction points, collider helpers, and object groups.
- Use the existing ticker, event, physics, and audio systems. Avoid ad-hoc per-frame loops or new parallel abstractions.
- GSAP is used in the project for authored transitions/cinematics. Animate meaningful scene states, not decorative motion for its own sake.

### 5. Projects are a world interaction, not a card list

Bruno's `ProjectsArea` is a full interaction system:
- A named interaction point opens the area.
- It uses a dedicated cinematic camera position and target.
- It has explicit open/opening/closed/closing states.
- It uses GSAP transitions, shader-driven material/text/image mixing, hover states, navigation, and project-specific scene elements.
- The world geometry and reference points provide the physical context; code coordinates the presentation.

For Erion's portfolio, preserve this principle: projects should feel discovered and presented by the world. Do not turn them into generic floating HTML cards.

## Design brief for the Erion Beka name sculpture

The current runtime-generated title is not the final direction. Replace the approach, not just its colour.

1. **Art direction before implementation:** design a distinctive sculptural name object that belongs to this landscape. The form should read clearly as ERION BEKA from the intended driving camera and at a distance.
2. **Create the mesh as a real asset:** use Blender-authored geometry with considered letterforms, bevel widths, depth, edge treatment, topology, and deliberate proportions. Avoid default font extrusion, cheap bevels, and thin floating text.
3. **Make it a designed object:** give it a coherent silhouette and construction language—e.g. a monolithic sign/plinth or crafted architectural name sculpture—with supporting details only where they strengthen the design. Do not add random decoration.
4. **Material response:** use a restrained palette sampled from the actual world. Let the scene's lighting, shadows, fog, and material response do the work. No flat white title and no obvious multi-colour gradient.
5. **Physical integration:** create intentional simple Rapier collider geometry that matches the designed object. Decide whether it should be fixed, dynamic, or multiple objects based on how it should behave in play. Do not approximate the whole silhouette with one inaccurate oversized box unless that is the deliberate design.
6. **Scene composition:** choose scale, placement, orientation, ground contact, negative space, and camera readability together. Test from the player's actual approach and camera framing.
7. **Behaviour:** collisions, subtle animation, sound, and interaction should reinforce the object. Do not animate it just to make it move.
8. **Performance:** keep geometry and collider complexity sensible for the existing WebGL fallback. Reuse the game's material and object systems; avoid expensive post-processing or unnecessary per-frame work.

## Required review before calling it finished

- Inspect the result in the actual running scene, including the normal player camera and close-up.
- Check the word is legible at approach distance and on desktop/mobile aspect ratios.
- Check grounding, shadows, material response, collisions, and physics stability.
- Check it does not obstruct the car or the intended route.
- Check the project still builds and the browser smoke test exercises the actual name object, not just the source code or a mocked object.
- A passing CI build is not proof of good art direction or proof on the user's physical GPU/browser.

## Source references

- Bruno Simon, folio-2025: https://github.com/brunosimon/folio-2025
- Landing letters: `sources/Game/World/Areas/LandingArea.js`
- Area scene import/reference parsing: `sources/Game/World/Areas/Area.js`
- Visual/physical object manager and Blender collider conventions: `sources/Game/Objects.js`
- Rapier body/collider construction: `sources/Game/Physics/Physics.js`
- Environment-integrated shader: `sources/Game/Materials/MeshDefaultMaterial.js`
- Projects presentation: `sources/Game/World/Areas/ProjectsArea.js`
- Editable Blender scene: `resources/folio-2025.blend`

Respect the upstream repository's license and attribution requirements when reusing code or assets. Prefer original modelling and art direction for Erion's identity.
