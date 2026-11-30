/**
 * @file effects_overlay.js
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Implements overlay-based visual effects used to simulate
 * migraine aura and related neurological visual phenomena.
 *
 * Unlike pixel effects, overlay effects generate procedural
 * visual artifacts that are rendered on top of the processed
 * camera image. Current overlays include fortification spectra
 * and transient flashes or sparks, with supporting drawing
 * utilities for rendering custom geometric effects.
 */

const activeFlashes = [];

// =====================================================
// Overlay Pipeline
// =====================================================

/**
 * Applies overlay-based AuraFx effects.
 *
 * Overlay effects render perceptual artifacts on top of the
 * processed visual field rather than directly modifying existing
 * pixels.
 *
 * @param {ImageData} imageData image data to modify
 * @param {Object} settings active effect settings
 * @param {number} frameCount current animation frame count
 * @param {HTMLCanvasElement} canvas canvas associated with the frame
 * @returns {ImageData} image data with overlays applied
 */
function applyOverlayEffects(imageData, settings, frameCount, canvas) {
  applyFortificationSpectraOverlay(
    imageData,
    settings.fortification,
    frameCount,
    canvas
  );

  applyFlashesOverlay(
    imageData,
    settings.flash,
    frameCount,
    canvas
  );

  return imageData;
}


// =====================================================
// Aura Overlay Effects
// =====================================================

/**
 * Applies a simplified fortification spectra overlay.
 *
 * Renders an animated jagged arc pattern inspired by classic
 * migraine-aura fortification spectra.
 *
 * @param {ImageData} imageData image data to modify
 * @param {number} strength overlay intensity from 0 to 100
 * @param {number} frameCount current animation frame count
 * @param {HTMLCanvasElement} canvas canvas associated with the frame
 */
function applyFortificationSpectraOverlay(
  imageData,
  strength,
  frameCount,
  canvas
) {

  if (strength <= 0) {
    return;
  }

  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  const centerX = width * 0.5;
  const centerY = height * 0.5;

  const cycleLength = 1800;
  const cycleProgress = (frameCount % cycleLength) / cycleLength;
  const radius = 60 + cycleProgress * 220;

  const alpha = Math.min(1, Math.max(0, strength / 100));

  const startAngle = 0;
  const endAngle = Math.PI * 1.2;

  drawSpikyFortificationArc(
    data,
    width,
    height,
    centerX,
    centerY,
    radius,
    startAngle,
    endAngle,
    alpha,
    frameCount
  );

  drawSmoothFortificationArc(
    data,
    width,
    height,
    centerX,
    centerY,
    radius,
    startAngle,
    endAngle,
    alpha * 0.65,
    frameCount
  );
}

/**
 * Draws a thick pixel block centered on a target location.
 *
 * Used by overlay effects that need visible lines or shapes
 * rendered onto the visual field.
 *
 * @param {Uint8ClampedArray} data image pixel data
 * @param {number} width image width
 * @param {number} height image height
 * @param {number} x center x coordinate
 * @param {number} y center y coordinate
 * @param {number} thickness thickness radius
 * @param {number} red red channel value
 * @param {number} green green channel value
 * @param {number} blue blue channel value
 * @param {number} alpha blend strength from 0 to 1
 */
function drawThickPixel(
  data,
  width,
  height,
  x,
  y,
  thickness,
  red,
  green,
  blue,
  alpha
) {

  for (let offsetY = -thickness; offsetY <= thickness; offsetY++) {
    for (let offsetX = -thickness; offsetX <= thickness; offsetX++) {

      const drawX = x + offsetX;
      const drawY = y + offsetY;

      if (
        drawX >= 0 &&
        drawX < width &&
        drawY >= 0 &&
        drawY < height
      ) {

        const index = (drawY * width + drawX) * 4;

        data[index] =
          data[index] * (1 - alpha) + red * alpha;

        data[index + 1] =
          data[index + 1] * (1 - alpha) + green * alpha;

        data[index + 2] =
          data[index + 2] * (1 - alpha) + blue * alpha;
      }
    }
  }
}


/**
 * Applies transient flashes or sparks over the visual field.
 *
 * Randomly creates small bright points that fade over time,
 * simulating brief light flashes associated with some aura experiences.
 *
 * @param {ImageData} imageData image data to modify
 * @param {number} strength flash frequency and brightness from 0 to 100
 * @param {number} frameCount current animation frame count
 * @param {HTMLCanvasElement} canvas canvas associated with the frame
 */
function applyFlashesOverlay(imageData, strength, frameCount, canvas) {

  if (strength <= 0) {
    activeFlashes.length = 0;
    return;
  }

  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  // Larger denominator = fewer flashes.
  // Smaller denominator = more flashes.
  const spawnChance = strength / 350;

  // Controls flash lifetime.
  // Larger values = slower fade.
  const maxLife = 55;

  if (Math.random() < spawnChance) {

    const baseX = Math.floor(Math.random() * width);
    const baseY = Math.floor(Math.random() * height);

    // Higher strengths create small clusters of sparks.
    const clusterCount = strength > 50 ? 3 : 1;

    for (let i = 0; i < clusterCount; i++) {

      activeFlashes.push({

        x: Math.min(
          width - 1,
          Math.max(
            0,
            baseX + Math.floor(Math.random() * 31) - 15
          )
        ),

        y: Math.min(
          height - 1,
          Math.max(
            0,
            baseY + Math.floor(Math.random() * 31) - 15
          )
        ),

        // Controls flash size.
        radius: 5 + Math.random() * 14,

        life: maxLife
      });
    }
  }

  for (let i = activeFlashes.length - 1; i >= 0; i--) {

    const flash = activeFlashes[i];

    const alpha =
      (flash.life / maxLife) *
      (strength / 100);

    drawFlash(
      data,
      width,
      height,
      flash.x,
      flash.y,
      flash.radius,
      alpha
    );

    flash.life--;

    if (flash.life <= 0) {
      activeFlashes.splice(i, 1);
    }
  }
}


// =====================================================
// Overlay Drawing Utilities
// =====================================================

/**
 * Draws a soft circular flash.
 *
 * @param {Uint8ClampedArray} data image pixel data
 * @param {number} width image width
 * @param {number} height image height
 * @param {number} centerX flash center x coordinate
 * @param {number} centerY flash center y coordinate
 * @param {number} radius flash radius
 * @param {number} alpha blend strength from 0 to 1
 */
function drawFlash(data, width, height, centerX, centerY, radius, alpha) {
  const maxRadius = Math.ceil(radius);

  for (let y = centerY - maxRadius; y <= centerY + maxRadius; y++) {
    for (let x = centerX - maxRadius; x <= centerX + maxRadius; x++) {
      if (x < 0 || x >= width || y < 0 || y >= height) {
        continue;
      }

      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= radius) {
        const falloff = 1 - distance / radius;
        const localAlpha = alpha * falloff;

        const index = (y * width + x) * 4;

        data[index] =
          data[index] * (1 - localAlpha) + 255 * localAlpha;

        data[index + 1] =
          data[index + 1] * (1 - localAlpha) + 255 * localAlpha;

        data[index + 2] =
          data[index + 2] * (1 - localAlpha) + 235 * localAlpha;
      }
    }
  }
}

/**
 * Draws the jagged outer boundary of a fortification spectra aura.
 *
 * Generates a procedural arc composed of sharp teeth, irregular
 * radial offsets, and occasional spikes to approximate the
 * crystalline appearance commonly associated with fortification
 * spectra in migraine aura.
 *
 * Multiple color-offset passes are rendered to create a subtle
 * pink and purple chromatic separation effect.
 *
 * @param {Uint8ClampedArray} data image pixel data
 * @param {number} width image width
 * @param {number} height image height
 * @param {number} centerX arc center x coordinate
 * @param {number} centerY arc center y coordinate
 * @param {number} radius base arc radius
 * @param {number} startAngle beginning angle in radians
 * @param {number} endAngle ending angle in radians
 * @param {number} alpha overlay transparency from 0 to 1
 * @param {number} frameCount current animation frame count
 */
function drawSpikyFortificationArc(
  data,
  width,
  height,
  centerX,
  centerY,
  radius,
  startAngle,
  endAngle,
  alpha,
  frameCount
) {
  const thickness = 2;
  const angleStep = 0.035;

  for (let angle = startAngle; angle < endAngle; angle += angleStep) {
    const toothIndex = Math.floor(angle * 38);
    const teeth = toothIndex % 2 === 0 ? 16 : -12;

    const jumpIndex = Math.floor(angle * 11);
    const randomLikeJump =
      Math.sin(jumpIndex * 12.9898) > 0.35 ? 14 : -4;

    const spikeSignal =
      Math.sin(angle * 27.5 + frameCount * 0.01);

    const spike =
      spikeSignal > 0.72 ? 28 : 0;

    const currentRadius =
      radius +
      teeth +
      randomLikeJump +
      spike;

    const x = Math.floor(centerX + Math.cos(angle) * currentRadius);
    const y = Math.floor(centerY + Math.sin(angle) * currentRadius);

    drawThickPixel(data, width, height, x - 2, y, thickness, 185, 120, 255, alpha * 0.75);
    drawThickPixel(data, width, height, x + 2, y, thickness, 255, 120, 210, alpha * 0.75);
    drawThickPixel(data, width, height, x, y, thickness, 245, 210, 255, alpha * 0.55);
  }
}

/**
 * Draws a smooth oscillating arc beneath the primary fortification
 * boundary.
 *
 * Uses a sinusoidal radial displacement to create a flowing,
 * wave-like structure that overlays the jagged fortification
 * pattern. This layer helps simulate the shimmering and
 * scintillating qualities often reported during visual aura
 * experiences.
 *
 * @param {Uint8ClampedArray} data image pixel data
 * @param {number} width image width
 * @param {number} height image height
 * @param {number} centerX arc center x coordinate
 * @param {number} centerY arc center y coordinate
 * @param {number} radius base arc radius
 * @param {number} startAngle beginning angle in radians
 * @param {number} endAngle ending angle in radians
 * @param {number} alpha overlay transparency from 0 to 1
 * @param {number} frameCount current animation frame count
 */
function drawSmoothFortificationArc(
  data,
  width,
  height,
  centerX,
  centerY,
  radius,
  startAngle,
  endAngle,
  alpha,
  frameCount
) {
  const thickness = 2;
  const angleStep = 0.005;

  for (let angle = startAngle; angle < endAngle; angle += angleStep) {
    const wave =
      Math.sin(angle * 40 + frameCount * 0.02) * 10;

    const currentRadius = radius + wave;

    const x = Math.floor(centerX + Math.cos(angle) * currentRadius);
    const y = Math.floor(centerY + Math.sin(angle) * currentRadius);

    drawThickPixel(data, width, height, x, y, thickness, 255, 220, 245, alpha);
  }
}



