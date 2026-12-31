# Install ALTERA Studio on Windows

Use Windows 10 or 11 x64, a recent NVIDIA RTX driver compatible with CUDA 13, an internet connection and a folder you can write to. The tested setup uses an RTX 3060 with 12 GB VRAM. Models have different GPU and system RAM needs. Detecting CUDA alone cannot guarantee a successful render.

1. [Download the GitHub ZIP](https://github.com/catalin1986/ALTERA-Studio/archive/refs/heads/main.zip). Extract **all** files into a short path such as `C:\AI\ALTERA`. Keep the installer, extension and launcher together.
2. Review [LICENSE](LICENSE) and the model terms below. Close ComfyUI before installing or updating. Double-click **Install-ALTERA.cmd**. A new installation downloads [ComfyUI Windows Portable](https://docs.comfy.org/installation/comfyui_portable_windows) v0.50.0 and [7zr](https://github.com/ip7z/7zip/releases/tag/26.04). Allow at least 12 GiB free before models. Extraction can take several minutes.
3. Choose a pack. The installer checks the GPU, missing files, disk space, Python modules and FFmpeg. Confirm with **D** or **Y**. The first run may take hours on a slow connection. Run setup again to resume interrupted transfers.
4. After **Ready**, run **Porneste ALTERA Studio.bat** and open [ComfyUI on port 8190](http://127.0.0.1:8190). Leave the server running. Hard-refresh after an update. Keep this server on localhost because it provides file and rendering operations without its own login.

For existing Windows Portable installations use the directory **containing** ComfyUI_windows_portable as the root. The root must be separate from the ComfyUI source folder. The installer does not upgrade existing ComfyUI or GPU drivers. For older builds without H3, use a fresh directory.

## Choose a pack

Menu option 1 installs Studio only. Option 2 installs UGC. Option 3 adds Qwen photos to UGC. Option 4 selects every listed model. Use option 5 for a comma-separated selection.

| Pack | Use | Approximate model download if selected alone |
| --- | --- | ---: |
| core | Interface, library, imported media and editing | 0 |
| ugc | [MiniMax H3](https://huggingface.co/Comfy-Org/MiniMax-H3) reference video, audio, text encoder and four-step LoRA | 49.8 GiB |
| qwen | [Qwen Image 2.1](https://huggingface.co/Comfy-Org/Qwen-Image-2.1) | 16.1 GiB |
| photo | [H3 Image](https://huggingface.co/Comfy-Org/MiniMax-H3-Image) and shared encoder | 45.9 GiB |
| portrait | [Juggernaut XL Ragnarok](https://huggingface.co/Kandoo/Juggernaut-XL-Ragnarok) | 6.6 GiB |
| h3video | H3 first-frame video with audio | 48.0 GiB |
| motion | [SDPose](https://huggingface.co/Comfy-Org/SDPose), H3 ControlNet and UGC | 53.7 GiB |
| wan | [Wan 2.2](https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_repackaged) image to video | 35.4 GiB |
| ltx | [LTX 2.3](https://huggingface.co/Kijai/LTX2.3_comfy) with [Gemma scaled FP8](https://huggingface.co/Comfy-Org/ltx-2) | 39.6 GiB |
| tracking | [SAM](https://huggingface.co/Comfy-Org/sam3), [DINOv2](https://huggingface.co/facebook/dinov2-small), MediaPipe face and pose tasks | 1.7 GiB |
| all | All 30 model files, shared files counted once | 193.4 GiB |

Downloads come directly from the listed providers. [The manifest](installer/models.json) records source revisions, sizes and SHA-256 checksums. Review the upstream licenses for each selected pack. Availability and allowed uses can vary. The installer does not accept license agreements on your behalf. It installs missing Python packages into the portable environment and uses a local imageio-ffmpeg executable if FFmpeg is unavailable.

## Check, install or repair from PowerShell

Run these commands from the extracted repository. Replace the sample path as needed. The first command checks only. The second runs an attended install. The third checks existing files by SHA-256 and can take several minutes.

```powershell
.\Install-ALTERA.cmd -Root "D:\AI\Studio" -Packs ugc -Check
.\Install-ALTERA.cmd -Root "D:\AI\Studio" -Packs "ugc,qwen"
.\Install-ALTERA.cmd -Root "D:\AI\Studio" -Packs "ugc,qwen" -Check -Verify
```

- Omit `-Root` to use the extracted repository. Use `-Yes` only for unattended installation after reviewing the selected packs. The default unattended pack is UGC.
- Exit codes are 0 for success, 2 for an incomplete check and 1 for cancellation or failure. A check does not bootstrap a missing runtime.
- The installer recognizes standard paths and category entries in ComfyUI/extra_model_paths.yaml. Portrait and tracking use fixed local paths. By default existing models are checked by size. Every new download is verified by SHA-256. With `-Verify`, existing models are hashed too. Move conflicting files aside and rerun. Incomplete downloads use .part files.
- Changed extension files and the launcher are backed up under .altera-cache before replacement. Back up your work before updating. Keep Characters, Projects, Products and Campaigns private. The installer does not replace these libraries. Generated files, custom artwork and model weights are excluded from Git.

## First test

Save a character with a reference photo and add a product with a front photo to the global library. An extra view named interior helps with wallet demonstrations. In **Reclame**, select the character and product, then choose **Vezi scenariul** to inspect the plan. **Generează reclama** runs the H3 queue with the ugc pack and exports a vertical MP4. Check the lettering, hands and audio before using the clip.

## Optional integrations

- The tracking pack uses the portable Python when launched by the supplied batch file. Set ALTERA_TRACKING_PYTHON to use another compatible Python. Legacy face correction additionally requires separately licensed insightface/models/buffalo_l/w600k_r50.onnx under models. Legacy accessory replacement expects your own heart.png, ank.png and print.png under altera_studio/tracking. These are separate from catalog tracking.
- Set ALTERA_MODELS to override the portrait checkpoint, SAM and face recognition paths. Configure ComfyUI model search paths separately.
- Blender scene blocking and Ollama language and vision tools remain optional external applications. Configure ALTERA_BLENDER for Blender or Ollama on port 11434. Neither application is required for automatic H3 ads.
- For manual installation copy altera_studio into ComfyUI_windows_portable/ComfyUI/custom_nodes and put the launcher next to ComfyUI_windows_portable. Copy media/studio.png to altera_studio/web/elara.png for the dashboard. Supply dependencies and models from the manifest yourself.

## Updating ALTERA Studio

Use the local interface at http://127.0.0.1:8190. Users of builds without **Actualizări** need to run the new installer once with the same root and the core pack. Close the server before that first upgrade.

1. Open **Actualizări** in the sidebar. A green button indicates an available version. **Verifică acum** refreshes the check, with a 20-second cooldown. Automatic checks run at interface startup and every six hours while the page is open. They contact GitHub for public release information. No library content is sent.
2. Save your changes, finish all exports and let the ComfyUI queue empty. Close other editing tabs. Choose **Instalează actualizarea** and confirm. The updater downloads changed files from one commit in this repository and verifies their SHA-256 values against its version manifest. It trusts this repository and its maintainers. It does not execute setup scripts or install packages.
3. Starting with updater 1.1.0, ComfyUI restarts automatically and the initiating tab reloads once the new server reports the expected version. The active Studio section reopens. Keep that tab open. The restart preserves the port and suppresses opening another browser tab. Other clients connected to the same server will briefly disconnect. Save any graph edits first.

The older 1.0.0 updater needs one last manual restart and browser refresh to activate this feature. If the server does not return within five minutes, check the ComfyUI logs and start the launcher if the server is offline.

The updater changes only listed extension source files and version.json. It leaves Characters, Projects, Products, Campaigns, the environment, models and custom artwork alone. Keep separate backups of your data. The backup under Backups/Updates covers the replaced code only. If a file replacement fails, ALTERA attempts to restore the previous files immediately. For manual recovery, stop ComfyUI and copy the files listed in restore.txt from that backup into ComfyUI/custom_nodes/altera_studio with the same relative paths. Then restart. If a release changes the extension layout or needs new dependencies, use the full installer.

For a shared model directory, put its absolute path on a single line in ALTERA-models.txt next to the portable folder. An explicit ALTERA_MODELS variable takes precedence. Configure ComfyUI search paths separately.

### Publishing an extension update

Run **python installer/release.py X.Y.Z** with a higher numeric version after editing extension files. Commit the generated altera_studio/version.json with the release. Run tests/updater_test.py with the portable Python before publishing. Pass --live after publication to exercise the GitHub download against a temporary installation. The updater only offers higher versions on main. Installer-only changes do not trigger it.
### UGC formats and brands

Choose a character, a product, a duration from 5 to 60 seconds and a format in the automatic UGC panel. For a zip wallet, **Demonstrație** asks the presenter to open it, insert a card and show the interior. Allow at least eight seconds and include an interior reference. **Produs în prim-plan** focuses on the exterior. Generated gestures and colors can vary. Check the rendered clip before publishing.

Use **+ Profil nou** to save a visual tone, two colors, phrases to exclude from scripted dialogue and an optional logo. Profiles are shared across characters. A matching commercial brand name preselects the profile. Choose **Fără profil** to opt out. Color hints apply to the setting. The optional logo is composited at the top left by FFmpeg. Ambient sound is the default. Selecting a spoken language enables scripted dialogue. A blocked phrase stops planning and product codes stay out of speech.

Previewing and then starting reuses the scene seeds. If the plan has changed, preview again. Saved campaigns retain their brand settings. Include Products/brands.json and the original images in Characters when backing up the catalog.

### Director and storyboard

In **Reclamă automată**, choose a character, product, format, brand, duration and audio. For AI direction, write a short brief and select **Creează storyboard cu AI**. The local Ollama service on 127.0.0.1 port 11434 must be running. The director first looks for the local qwen-32k alias, then llama3.1 or llama3. The extension sends selected product attributes, brand tone, restrictions, brief and planned actions to the local model. It omits photos, affiliate links and commissions. The model runs on CPU and is released after planning. Planning can take several minutes. **Storyboard standard** skips Ollama and ignores the AI brief.

Each card shows reference photos, elapsed time, framing, a direction note, three editable actions and either a line or an ambient sound indicator. Reference photos are not generated previews. Review all AI suggestions, dialogue and commercial claims. Write visual directions in English for H3. Choose **Validează modificările** after editing. **Generează din storyboard** reuses the accepted instructions and seeds without calling the director again. Generated movement can vary.

**Reia ciorna** opens the most recent validated storyboard saved in this browser for the current project, character and product. Validate edits before changing selections or leaving the page. A new validated board replaces the previous draft. Browser data clearing removes local drafts. Rendered jobs keep their own copies in Campaigns.

### Camera Director

Select **Creează storyboard cu AI** for automatic per-shot camera choices. Choose **Manual** in any card to change just that shot. Switch back to **Automat** to restore the AI proposal. Standard storyboards and older drafts start with manual controls and do not require Ollama.

Set framing, move, angle, lens and focus. Moving shots also have a speed setting. For a wallet demonstration try a slow dolly forward, a 50 mm lens and focus on the hands. Select **Validează modificările** before rendering. The approved camera settings travel with the draft and campaign. H3 receives text directions, so apparent focal length, focus transitions and camera paths can vary.
