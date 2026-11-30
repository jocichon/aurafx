/**
 * @file effects.js
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Implements migraine-aura-inspired image processing effects
 * for the AuraFx browser prototype.
 *
 * This file contains both the high-level AuraFx processing
 * pipeline and the individual effect algorithms used to
 * transform live webcam frames rendered through the HTML5
 * canvas API.
 *
 * Effects currently include:
 * - Visual snow
 * - Scotoma / blind spot simulation
 * - Photophobia / light sensitivity
 * - Desaturation
 * - Shimmer distortion
 * - Vertical color-band distortion
 *
 * The applyAuraEffects() function serves as the primary
 * processing pipeline responsible for applying active
 * effects in sequence.
 */


function applyAuraEffects(imageData, settings, frameCount, canvas) {

  imageData = applyPixelEffects(
    imageData,
    settings,
    frameCount,
    canvas
  );

  imageData = applyOverlayEffects(
    imageData,
    settings,
    frameCount,
    canvas
  );

  return imageData;
}


/**
 * Applies the active AuraFx effect pipeline to a webcam frame.
 *
 * Processes canvas image data through a sequence of migraine-aura-
 * inspired visual effects using the current UI control settings.
 *
 * The order of operations is intentionally managed here so that
 * layered effects combine consistently during real-time rendering.
 *
 * @param {ImageData} imageData canvas pixel data to process
 * @param {Object} settings active effect intensity settings
 * @param {number} frameCount current animation frame count
 * @param {HTMLCanvasElement} canvas canvas associated with the image data
 * @returns {ImageData} processed image data with active effects applied
 */
function applyPixelEffects(imageData, settings, frameCount, canvas) {

  imageData = applyShimmer(
    imageData,
    settings.shimmer,
    0.04,
    frameCount * 0.08,
    canvas
  );

  applyVerticalColorDistortion(
    imageData,
    settings.vertical,
    frameCount * 0.05,
    canvas
  );

  applyDesaturation(
    imageData,
    settings.desaturation
  );

  applyPhotophobia(
    imageData,
    settings.photophobia
  );

  applyScotoma(
    imageData,
    settings.scotoma,
    60,
    canvas
  );

  applyVisualSnow(
    imageData,
    settings.snow
  );

  return imageData;
}

/**
 * Applies visual snow to canvas pixel data.
 *
 * @param {ImageData} imageData canvas pixel data to modify in place
 * @param {number} intensity approximate percentage chance that a pixel becomes white
 */
function applyVisualSnow(imageData, intensity) {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() * 100 < intensity) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
  }
}

/**
 * Applies a soft circular scotoma effect.
 *
 * @param {ImageData} imageData canvas pixel data to modify in place
 * @param {number} radius radius of the blind spot
 * @param {number} softness feathered edge width
 */
function applyScotoma(imageData, radius, softness, canvas) {
  if (radius <= 0) {
    return;
  }

  const data = imageData.data;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < radius + softness) {
        let alpha = 1;

        if (distance > radius) {
          alpha = 1 - (distance - radius) / softness;
        }

        const index = (y * canvas.width + x) * 4;

        const grey =
          data[index] * 0.299 +
          data[index + 1] * 0.587 +
          data[index + 2] * 0.114;

        data[index] = data[index] * (1 - alpha) + grey * alpha;
        data[index + 1] = data[index + 1] * (1 - alpha) + grey * alpha;
        data[index + 2] = data[index + 2] * (1 - alpha) + grey * alpha;
      }
    }
  }
}

/**
 * Applies light sensitivity / photophobia washout.
 *
 * @param {ImageData} imageData canvas pixel data to modify in place
 * @param {number} strength washout strength from 0 to 100
 */
function applyPhotophobia(imageData, strength) {
  const data = imageData.data;
  const alpha = strength / 100;

  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i] * (1 - alpha * 0.35) + 255 * alpha * 0.35;
    data[i + 1] = data[i + 1] * (1 - alpha * 0.35) + 255 * alpha * 0.35;
    data[i + 2] = data[i + 2] * (1 - alpha * 0.35) + 255 * alpha * 0.35;
  }
}

/**
 * Applies color desaturation.
 *
 * @param {ImageData} imageData canvas pixel data to modify in place
 * @param {number} amount desaturation amount from 0 to 100
 */
function applyDesaturation(imageData, amount) {
  const data = imageData.data;
  const alpha = amount / 100;

  for (let i = 0; i < data.length; i += 4) {
    const grey =
      data[i] * 0.299 +
      data[i + 1] * 0.587 +
      data[i + 2] * 0.114;

    data[i] = data[i] * (1 - alpha) + grey * alpha;
    data[i + 1] = data[i + 1] * (1 - alpha) + grey * alpha;
    data[i + 2] = data[i + 2] * (1 - alpha) + grey * alpha;
  }
}

/**
 * Applies animated shimmer distortion.
 *
 * @param {ImageData} imageData source canvas pixel data
 * @param {number} amplitude maximum pixel displacement
 * @param {number} frequency wave frequency
 * @param {number} time animation time value
 * @returns {ImageData} distorted image data
 */
function applyShimmer(imageData, amplitude, frequency, time, canvas) {
  if (amplitude <= 0) {
    return imageData;
  }

  const source = new Uint8ClampedArray(imageData.data);
  const output = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offsetX = Math.round(Math.sin(y * frequency + time) * amplitude);
      const offsetY = Math.round(Math.cos(x * frequency + time) * amplitude);

      const sourceX = Math.min(width - 1, Math.max(0, x + offsetX));
      const sourceY = Math.min(height - 1, Math.max(0, y + offsetY));

      const targetIndex = (y * width + x) * 4;
      const sourceIndex = (sourceY * width + sourceX) * 4;

      output[targetIndex] = source[sourceIndex];
      output[targetIndex + 1] = source[sourceIndex + 1];
      output[targetIndex + 2] = source[sourceIndex + 2];
      output[targetIndex + 3] = source[sourceIndex + 3];
    }
  }

  return imageData;
}

/**
 * Applies animated vertical color-band distortion using smoothly blended
 * sine-wave transitions between tinted regions to simulate striped
 * migraine-aura visual artifacts.
 *
 * @param {ImageData} imageData canvas pixel data to modify in place
 * @param {number} strength distortion strength from 0 to 100
 * @param {number} time animation time value
 */
function applyVerticalColorDistortion(imageData, strength, time, canvas) {
  if (strength <= 0) {
    return;
  }

  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  const stripeWidth = 40;
  const alpha = strength / 100;

  for (let x = 0; x < width; x++) {
    const stripeBlend = (Math.sin((x / stripeWidth) * Math.PI * 2 + time) + 1) / 2;
    const wave = Math.sin(x * 0.035 + time);

    for (let y = 0; y < height; y++) {
      const index = (y * width + x) * 4;

      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];

      const warmRed = red * (1 - alpha) + blue * alpha;
      const warmGreen = green * (1 - alpha) + red * alpha * 0.45;
      const warmBlue = blue;

      const coolRed = red;
      const coolGreen = green * (1 - alpha) + blue * alpha;
      const coolBlue = blue * (1 - alpha) + red * alpha * 0.45;

      data[index] =
        warmRed * stripeBlend + coolRed * (1 - stripeBlend) + wave * strength * 0.18;

      data[index + 1] =
        warmGreen * stripeBlend + coolGreen * (1 - stripeBlend) - wave * strength * 0.08;

      data[index + 2] =
        warmBlue * stripeBlend + coolBlue * (1 - stripeBlend) + wave * strength * 0.14;
    }
  }
}
