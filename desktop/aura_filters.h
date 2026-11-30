/**
 * @file aura_filters.h
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Declares migraine-aura-inspired visual effect filters used
 * by the AuraFx companion executable.
 */

#pragma once

#include <opencv2/opencv.hpp>

/**
 * Applies a visual snow effect to a frame.
 *
 * Randomly replaces selected pixels with white pixels
 * to simulate flickering static-like visual noise.
 *
 * @param frame input/output image frame
 * @param intensity approximate density of visual snow
 */
void applyVisualSnow(cv::Mat& frame, int intensity);

/**
 * Applies a soft circular scotoma effect to a frame.
 *
 * Creates a blurred/greyed blind-spot region with feathered edges.
 *
 * @param frame input/output image frame
 * @param center center point of the scotoma
 * @param radius radius of the strongest effect region
 * @param softness width of the feathered transition edge
 */
void applyScotoma(cv::Mat& frame, cv::Point center, int radius, int softness);

/**
 * Applies a photophobia-inspired glare effect to a frame.
 *
 * Brightens and washes out the image by blending it with a softened
 * bright layer.
 *
 * @param frame input/output image frame
 * @param strength glare strength from 0 to 100
 */
void applyPhotophobia(cv::Mat& frame, int strength);

/**
 * Applies color desaturation to a frame.
 *
 * Blends each pixel toward grayscale to simulate reduced or altered
 * color perception.
 *
 * @param frame input/output image frame
 * @param amount desaturation amount from 0 to 100
 */
void applyDesaturation(cv::Mat& frame, int amount);

/**
 * Applies animated shimmer distortion to a frame.
 *
 * Displaces pixels using sine and cosine waves to create a rippling
 * aura-like distortion.
 *
 * @param frame input/output image frame
 * @param amplitude maximum pixel displacement
 * @param frequency wave frequency
 * @param time animation time value
 */
void applyShimmer(cv::Mat& frame, int amplitude, double frequency, double time);