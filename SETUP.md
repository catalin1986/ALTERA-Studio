# Testing ALTERA Studio on Windows

Use a separate test copy of ComfyUI Windows Portable. Back up existing data before updating. Keep the server on localhost. The extension exposes local file and rendering operations without its own login.

1. Place the included batch launcher next to ComfyUI_windows_portable. Copy the complete altera_studio folder into ComfyUI_windows_portable/ComfyUI/custom_nodes/.
2. Use a ComfyUI build with MiniMax H3 support and Manager enabled. The server Python needs aiohttp, Pillow and PyAV. Put FFmpeg on PATH. The launcher expects the standard python_embeded directory.
3. Supply your own licensed models. The exact H3 node types and filenames are in [the workflow](altera_studio/h3_template.json). Configure the corresponding ComfyUI model folders. The graph uses a reference video model, text encoder, video and audio VAEs and a four-step LoRA.
4. Run **Porneste ALTERA Studio.bat** and open [ComfyUI](http://127.0.0.1:8190). Keep port 8190 for automatic ads. Refresh the browser after updating.
5. Save a character with a reference photo and add a product with a front photo in the global library. An extra view named interior helps with wallet demonstrations. Open **Reclame**, select both entries and choose **Vezi scenariul** to inspect the plan. **Generează reclama** runs the local H3 queue and exports a vertical MP4. Leave the server running.

The extension creates Characters, Projects, Products and Campaigns next to the portable folder. Keep these private. This source snapshot excludes personal libraries, sample tracking textures, dashboard artwork, model files and generated campaigns.

## Optional integrations

- Set ALTERA_MODELS to a shared models directory for the portrait checkpoint, SAM and face recognition paths. The default is the local ComfyUI models folder. Configure ComfyUI model search paths separately.
- Tracking uses a second Python environment with MediaPipe, OpenCV, SciPy and NumPy. Set ALTERA_TRACKING_PYTHON to its Python executable. The default is Miniconda under the home directory. Supply compatible face.task and pose.task files under tracking, a local DINOv2 model and config under tracking/dino, and the SAM and face recognition weights referenced in the scripts. Catalog analysis also needs PyTorch, transformers and SciPy in the server environment. Legacy accessory replacement expects custom heart.png, ank.png and print.png textures.
- For Blender blocking set ALTERA_BLENDER to the Blender executable. Optional local language and vision tools use Ollama on port 11434.
- Other engines need additional models and nodes. Check the selected workflow before running. Third-party software, weights and sample assets have their own licensing requirements.

## Licensing

Read [LICENSE](LICENSE) before testing. The evaluation restriction applies only to eligible original code. [ComfyUI](https://github.com/Comfy-Org/ComfyUI) is a separate dependency. GPL-covered portions retain the rights in [GPL version 3](GPL-3.0.txt).
