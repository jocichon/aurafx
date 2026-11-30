/**
 * @file aura_filters.cpp
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Implements migraine-aura-inspired visual effect filters
 * for real-time webcam and video processing.
 */

#include "aura_filters.h"

#include <cmath>
#include <cstdlib>
#include <algorithm>

void applyVisualSnow(cv::Mat& frame, int intensity) {
    for (int y = 0; y < frame.rows; y++) {
        for (int x = 0; x < frame.cols; x++) {
            int randomValue = rand() % 100;

            if (randomValue < intensity) {
                frame.at<cv::Vec3b>(y, x)[0] = 255;
                frame.at<cv::Vec3b>(y, x)[1] = 255;
                frame.at<cv::Vec3b>(y, x)[2] = 255;
            }
        }
    }
}

void applyScotoma(cv::Mat& frame, cv::Point center, int radius, int softness) {
    cv::Mat blurred;
    cv::GaussianBlur(frame, blurred, cv::Size(41, 41), 0);

    for (int y = 0; y < frame.rows; y++) {
        for (int x = 0; x < frame.cols; x++) {
            double dx = x - center.x;
            double dy = y - center.y;
            double distance = std::sqrt(dx * dx + dy * dy);

            if (distance < radius + softness) {
                double alpha;

                if (distance < radius) {
                    alpha = 1.0;
                } else {
                    alpha = 1.0 - ((distance - radius) / softness);
                }

                cv::Vec3b originalPixel = frame.at<cv::Vec3b>(y, x);
                cv::Vec3b blurredPixel = blurred.at<cv::Vec3b>(y, x);

                uchar greyValue = static_cast<uchar>(
                    0.114 * blurredPixel[0] +
                    0.587 * blurredPixel[1] +
                    0.299 * blurredPixel[2]
                );

                cv::Vec3b scotomaPixel(greyValue, greyValue, greyValue);

                for (int c = 0; c < 3; c++) {
                    frame.at<cv::Vec3b>(y, x)[c] = static_cast<uchar>(
                        originalPixel[c] * (1.0 - alpha) + scotomaPixel[c] * alpha
                    );
                }
            }
        }
    }
}

void applyPhotophobia(cv::Mat& frame, int strength) {
    double alpha = strength / 100.0;

    cv::Mat brightLayer = frame.clone();
    brightLayer.convertTo(brightLayer, -1, 1.15, 35);

    cv::GaussianBlur(brightLayer, brightLayer, cv::Size(31, 31), 0);

    cv::addWeighted(frame, 1.0 - alpha, brightLayer, alpha, 0, frame);

    cv::Mat whiteWash(frame.size(), frame.type(), cv::Scalar(255, 255, 255));
    cv::addWeighted(frame, 1.0 - alpha * 0.25, whiteWash, alpha * 0.25, 0, frame);
}

void applyDesaturation(cv::Mat& frame, int amount) {
    double alpha = amount / 100.0;

    for (int y = 0; y < frame.rows; y++) {
        for (int x = 0; x < frame.cols; x++) {
            cv::Vec3b pixel = frame.at<cv::Vec3b>(y, x);

            uchar greyValue = static_cast<uchar>(
                0.114 * pixel[0] +
                0.587 * pixel[1] +
                0.299 * pixel[2]
            );

            for (int c = 0; c < 3; c++) {
                frame.at<cv::Vec3b>(y, x)[c] = static_cast<uchar>(
                    pixel[c] * (1.0 - alpha) + greyValue * alpha
                );
            }
        }
    }
}

void applyShimmer(cv::Mat& frame, int amplitude, double frequency, double time) {
    if (amplitude <= 0) {
        return;
    }

    cv::Mat source = frame.clone();

    for (int y = 0; y < frame.rows; y++) {
        for (int x = 0; x < frame.cols; x++) {
            int offsetX = static_cast<int>(
                std::sin(y * frequency + time) * amplitude
            );

            int offsetY = static_cast<int>(
                std::cos(x * frequency + time) * amplitude
            );

            int sourceX = std::clamp(x + offsetX, 0, frame.cols - 1);
            int sourceY = std::clamp(y + offsetY, 0, frame.rows - 1);

            frame.at<cv::Vec3b>(y, x) = source.at<cv::Vec3b>(sourceY, sourceX);
        }
    }
}