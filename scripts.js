/**
 * @file scripts.js
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Controls webcam input, canvas rendering, UI controls, and the
 * real-time render loop for the AuraFx browser prototype.
 */

const video = document.getElementById("sourceVideo");
const canvas = document.getElementById("outputCanvas");
const context = canvas.getContext("2d", { willReadFrequently: true });

const snowSlider = document.getElementById("snowIntensity");
const scotomaSlider = document.getElementById("scotomaRadius");
const photophobiaSlider = document.getElementById("photophobiaStrength");
const desaturationSlider = document.getElementById("desaturationAmount");
const shimmerSlider = document.getElementById("shimmerAmount");
const verticalSlider = document.getElementById("verticalDistortion");
const fortificationSlider = document.getElementById("fortificationStrength");
const fortificationValue = document.getElementById("fortificationValue");
const flashSlider = document.getElementById("flashStrength");
const flashValue = document.getElementById("flashValue");

const snowValue = document.getElementById("snowValue");
const scotomaValue = document.getElementById("scotomaValue");
const photophobiaValue = document.getElementById("photophobiaValue");
const desaturationValue = document.getElementById("desaturationValue");
const shimmerValue = document.getElementById("shimmerValue");
const verticalValue = document.getElementById("verticalValue");

const toggleEffectButton = document.getElementById("toggleEffect");
const snapshotButton = document.getElementById("snapshotButton");
const statusText = document.getElementById("status");

let effectEnabled = true;
let frameCount = 0;

/**
 * Starts webcam capture and connects it to the hidden video element.
 */
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    video.srcObject = stream;

    if (statusText) {
      statusText.textContent = "Camera active";
    }
  } catch (error) {
    console.error("Unable to access webcam:", error);

    if (statusText) {
      statusText.textContent = "Camera unavailable";
    }

    alert("Unable to access webcam. Check browser camera permissions.");
  }
}

/**
 * Gets the current AuraFx effect settings from the UI sliders.
 *
 * @returns {Object} current effect settings
 */
function getCurrentSettings() {
  return {
    snow: Number(snowSlider.value),
    scotoma: Number(scotomaSlider.value),
    photophobia: Number(photophobiaSlider.value),
    desaturation: Number(desaturationSlider.value),
    shimmer: Number(shimmerSlider.value),
    vertical: Number(verticalSlider.value),
    fortification: Number(fortificationSlider.value),
    flash: Number(flashSlider.value)
  };
}

/**
 * Draws the webcam frame, applies active effects, and schedules the next frame.
 */
function renderFrame() {
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  let imageData = context.getImageData(0, 0, canvas.width, canvas.height);

  if (effectEnabled) {
    const settings = getCurrentSettings();

    imageData = applyAuraEffects(
      imageData,
      settings,
      frameCount,
      canvas
    );
  }

  context.putImageData(imageData, 0, 0);

  frameCount++;
  requestAnimationFrame(renderFrame);
}

/**
 * Coordinates both pixel-based effects and overlay-based effects
 * to produce the final processed frame displayed to the user.
 *
 * The pipeline is intentionally separated into stages so that
 * direct pixel manipulation effects and procedural overlay effects
 * can evolve independently as the project grows.
 *
 * Called once per animation frame from renderFrame() during the
 * browser rendering loop.
 *
 * @param {ImageData} imageData canvas pixel data to process
 * @param {Object} settings active AuraFx effect settings
 * @param {number} frameCount current animation frame count
 * @param {HTMLCanvasElement} canvas canvas associated with the image data
 * @returns {ImageData} processed image data with active effects applied
 */
function applyAuraEffects(imageData, settings, frameCount, canvas) {
  imageData = applyPixelEffects(imageData, settings, frameCount, canvas);
  imageData = applyOverlayEffects(imageData, settings, frameCount, canvas);

  return imageData;
}

/**
 * Saves the current canvas frame as a PNG snapshot.
 */
function saveSnapshot() {
  const link = document.createElement("a");
  link.download = "aurafx-snapshot.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

/**
 * Updates all displayed slider labels to match current slider values.
 */
function updateSliderLabels() {
  snowValue.textContent = snowSlider.value;
  verticalValue.textContent = verticalSlider.value;
  scotomaValue.textContent = scotomaSlider.value;
  photophobiaValue.textContent = photophobiaSlider.value;
  desaturationValue.textContent = desaturationSlider.value;
  shimmerValue.textContent = shimmerSlider.value;
  fortificationValue.textContent = fortificationSlider.value;
  flashValue.textContent = flashSlider.value;
}

/**
 * Connects a slider to the shared slider-label update function.
 *
 * @param {HTMLInputElement} slider range input element
 */
function connectSliderLabel(slider) {
  slider.addEventListener("input", updateSliderLabels);
}

connectSliderLabel(snowSlider);
connectSliderLabel(verticalSlider);
connectSliderLabel(scotomaSlider);
connectSliderLabel(photophobiaSlider);
connectSliderLabel(desaturationSlider);
connectSliderLabel(shimmerSlider);
connectSliderLabel(fortificationSlider);
connectSliderLabel(flashSlider);

document.querySelectorAll(".preset-button").forEach((button) => {
  button.addEventListener("click", () => {
    applyPreset(button.dataset.preset);
  });
});

toggleEffectButton.addEventListener("click", () => {
  effectEnabled = !effectEnabled;
  toggleEffectButton.textContent = effectEnabled ? "Effect On" : "Effect Off";
});

snapshotButton.addEventListener("click", saveSnapshot);

video.addEventListener("loadedmetadata", () => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  renderFrame();
});

updateSliderLabels();
startCamera();