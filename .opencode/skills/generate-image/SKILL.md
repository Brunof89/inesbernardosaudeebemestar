---
name: generate-image
description: Use when the user asks to create, generate, or edit images for this project. Covers choosing the right image model, writing effective prompts, saving assets into the repo, and handling common image-generation failures.
---

# Generate Image

## When to use
- The user asks to generate a new image, illustration, photo-style visual, icon, banner, or hero image.
- The user asks to edit an existing image (style change, background, variations, cleanup) and provides the source image.
- The user asks to create images for a specific page/section and place them in the project.

## Before generating
1. **Confirm intent and constraints** (only if unclear): subject, style (photorealistic vs illustration), aspect/orientation, text-in-image needs, and where it will be used.
2. **Check rights/sensitivity**: do not copy branded/copyrighted artwork; avoid generating real-person likenesses unless the user provided the source and has rights.
3. **Pick an output path** in the repo (prefer `assets/` or a relevant subfolder). Use a descriptive filename (e.g. `assets/services/mtc.jpg`).

## Choose a model
- Only use an image model that is actually available in the current OpenCode environment.
- If the user explicitly names a model/provider, use it.
- Otherwise, discover image models with the Code Mode `opencode` tools (inside `execute`): `tools.opencode.models({ type: "image" })` and pick an available model.
- Do **not** guess unavailable models (e.g. Gemini) unless they appear in the model list.

## How to generate (OpenCode)
Use the `experimental_image_generate` tool (normal tool call, not inside `execute`):
- `prompt`: detailed description (subject, setting, lighting, composition, mood, style, colors, camera cues for photos; include "no text, no watermark" when appropriate).
- `model`: set only when the user requested a specific model/variant.
- `images`: include local paths/URLs only when editing or using references.
- `path`: repo-relative save path when the image should be stored in the project.

The tool runs in the background. After starting it, report what was requested and stop polling; wait for the completion/failure notification.

## Prompting tips
- **Photorealistic**: "photorealistic", lens/lighting cues (e.g. 50mm, soft natural window light), real materials, shallow depth of field, natural color palette.
- **Consistency with this site**: calm wellness aesthetic, neutral beige/sage/earth tones, clean composition, professional clinic/spa feel.
- **Avoid artifacts**: specify "no text, no watermark, no logo, no cartoon" (as needed), and avoid cluttered scenes.
- **For web sections**: mention intended crop/aspect (portrait/landscape/square) and leave safe space if text will overlay.

## After generation
1. Verify the saved file exists and note the final path/format.
2. Integrate it (HTML/CSS) with meaningful `alt` text, appropriate sizing, and `loading="lazy"` when not above-the-fold.
3. If generation fails (e.g. `Invalid credential`, model unavailable), report the exact error and the next step:
   - fix provider credentials/auth for the chosen image model, or
   - pick another available image model, or
   - ask the user to supply an image they have rights to use.

## Project conventions (this repo)
- Static site assets live under `assets/` (e.g. `assets/services/` for service images).
- Prefer optimized web formats/sizes; keep visuals consistent with the site's warm, natural, professional tone.
