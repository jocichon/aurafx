/**
 * @file presets.js
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Defines named AuraFx presets and helper functions for applying
 * preset values to the browser prototype's UI controls.
 */

const AURA_PRESETS = {
  reset: {
    fortification: 0,
    flash: 0,
    scotoma: 0,
    vertical: 0,
    photophobia: 0,
    desaturation: 0,
    shimmer: 0,
    snow: 0
  },

  classic: {
    fortification: 75,
    flash: 20,
    scotoma: 50,
    vertical: 0,
    photophobia: 15,
    desaturation: 0,
    shimmer: 3,
    snow: 0
  },

  distorted: {
    fortification: 0,
    flash: 1,
    scotoma: 10,
    vertical: 45,
    photophobia: 25,
    desaturation: 0,
    shimmer: 1,
    snow: 0
  }
};

/**
 * Applies a named AuraFx preset by updating slider values.
 *
 * Looks up the selected preset, assigns its values to the
 * corresponding UI sliders, and refreshes the displayed slider labels.
 *
 * @param {string} presetName name of the preset to apply
 */
function applyPreset(presetName) {
  const preset = AURA_PRESETS[presetName];

  if (!preset) {
    return;
  }

  snowSlider.value = preset.snow;
  scotomaSlider.value = preset.scotoma;
  photophobiaSlider.value = preset.photophobia;
  desaturationSlider.value = preset.desaturation;
  shimmerSlider.value = preset.shimmer;
  verticalSlider.value = preset.vertical;
  fortificationSlider.value = preset.fortification;

  updateSliderLabels();
}
