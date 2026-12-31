# ALTERA Studio

**A local workspace inside ComfyUI for recurring AI characters, product photography and short videos.**

**[Download for Windows](https://github.com/catalin1986/ALTERA-Studio/archive/refs/heads/main.zip)** · [Installation and model packs](SETUP.md) · [Evaluation license](LICENSE)

Extract the ZIP and double-click **Install-ALTERA.cmd**. The installer checks for ComfyUI Portable, Python dependencies, FFmpeg and selected models. Choose **Studio only** to explore the interface or **UGC MiniMax H3** for automatic ads. UGC requires about 50 GiB of models in addition to ComfyUI. After setup, run **Porneste ALTERA Studio.bat**.

**New in 1.3.1** Camera Director lets you accept the AI camera for each shot or set framing, movement, angle, lens, focus and speed yourself. [Camera settings](SETUP.md#camera-director)

**Director and storyboard** Direct a UGC ad with local Ollama or use the standard storyboard. Review shot timing, visual references, framing, gestures and dialogue. Validate your changes before sending the approved shots to MiniMax H3. [Director and storyboard guide](SETUP.md#director-and-storyboard)

**UGC formats and brands** Choose an automatic ad, hands-on demo, product close-up, natural review or vertical story. Save a shared brand profile, preview the shots and optionally add your logo at export. [Using UGC formats and brands](SETUP.md#ugc-formats-and-brands)

**Already installed?** Open **Actualizări** in the Studio sidebar. ALTERA checks GitHub when the interface loads and every six hours. After you confirm, updater 1.1.0 and later restart ComfyUI and reload the current Studio tab automatically. [Update and recovery instructions](SETUP.md#updating-altera-studio)

[Watch the MP4](https://raw.githubusercontent.com/catalin1986/ALTERA-Studio/main/media/tracking.mp4) · [Read the story on Civitai](https://civitai.red/articles/42688/altera-studio-inside-comfyui-on-an-rtx-3060-with-12-gb-of-vram) · [Share feedback](https://github.com/catalin1986/ALTERA-Studio/issues)

![ALTERA Studio dashboard concept showing character, wardrobe, photo and video tools](media/studio.png)

*Dashboard concept in Romanian. The optional integrations shown in the sidebar are planned.*

I built ALTERA Studio around a question I kept running into on my RTX 3060 with 12 GB of VRAM. When I come back for another shoot next week, how do I pick up with the same character, outfit and location?

I switch to **Nodes** to work on the ComfyUI graph and back to **Studio** to work on the shoot. The character profile, references, shots and exports stay together in a local project.

## Evaluation build

The [ALTERA extension](altera_studio) is available for local, non-commercial testing under the [evaluation license](LICENSE). See [setup and dependencies](SETUP.md) before installing. The demo media, third-party tools and model weights have separate rights.

In **Reclame → Reclamă automată**, choose a saved character, a product from the shared catalog and a duration between 5 and 60 seconds. Preview the timed actions before rendering. The default uses ambient H3 audio. Romanian, Italian and English dialogue are optional. Product codes stay out of automatic dialogue and export overlays.

Check the final clip for changes to product lettering, hand position, identity and unexpected sounds. The renderer checks stream presence and duration. It cannot certify that a product is accurately depicted.

## A walk through an Italian courtyard

Meet **Chantalle Vitale**, a fictional AI character. I wanted a casual walk with a grey two-piece outfit, a floral wallet and two small pieces of jewelry. Watch the wallet as her hand moves and the edge of the top as she turns.

<p align="center">
  <img src="media/demo.gif" width="484" alt="Moving comparison of Chantalle walking on the left and color-coded clothing and wallet masks on the right">
</p>

<p align="center"><a href="https://raw.githubusercontent.com/catalin1986/ALTERA-Studio/main/media/tracking.mp4">View or download the full comparison · MP4 · 4 seconds</a></p>

The left side shows the original AI-generated clip. The right side shows where the tracker placed its masks. The colors let me check whether each selection follows the right item.

## Inside a project

| Workspace | What I can do in the current build |
| --- | --- |
| Character Creator & Identity Engine | Save a character profile, choose a primary portrait and compare alternate views. |
| Visual libraries | Organize clothing, location and product references for reuse across scenes. |
| Photo Studio | Generate stills, import footage, inspect catalog matches and review masks frame by frame. |
| Commercial Studio | Turn a product brief into a draft script and storyboard. |
| Video Studio | Reorder shots, set durations, add audio and export an MP4. |
| Life Studio & Content Manager | Record character background details and plan posts on a calendar. |

### Checking character continuity

![Two comparison rows showing Chantalle at five points in the clip](media/identity.png)

I compare matching moments across two versions of a shot. The profile views make changes around the eyes and jaw easier to spot. This is a visual review, and automatic identity correction across an entire clip is still in development.

### What happens when the product is tiny?

![Four-times enlarged crops of the pendant and anklet](media/details.png)

The accessory detector enlarges regions around the neck and ankles before looking for details. Here is what happened in one **408 × 832** clip at **16 fps**.

| Detail | Frames with a detection | What still needs checking |
| --- | ---: | --- |
| Pendant | 65 of 65 | The reference has two hearts. The crop does not clearly distinguish both. |
| Anklet | 2 of 65 | The initial is hard to read and the tracker loses the anklet after the second frame. |

These counts describe one clip. They measure detection coverage, not product accuracy. Studio shows the closest catalog reference beside the crop so I can check the design myself.

## What I’m building next

- Recover small accessories after they disappear behind clothing or move out of view.
- Flag identity changes across shots and correct them locally.
- Generate motion directly from storyboard shots.
- Use Blender to place the camera and character in a reusable location.

**What would you want Studio to remember between shoots?** [Open an issue](https://github.com/catalin1986/ALTERA-Studio/issues/new) with your use case, GPU and available VRAM. I’m particularly interested in workflows on 12 GB cards.
