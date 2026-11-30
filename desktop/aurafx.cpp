/**
 * @file aurafx.cpp
 * @author Jo Cichon
 *
 * Project: AuraFx (migraine aura visualization)
 *
 * Companion executable for migraine-aura visualization experiments.
 *
 * Captures live webcam input, applies AuraFx visual filters,
 * and displays the processed frames in real time with a simple
 * OpenCV-based frontend.
 */

#include <opencv2/opencv.hpp>
#include <iostream>
#include <algorithm>

#include "aura_filters.h"

int main() {
    cv::VideoCapture cap(0);

    if (!cap.isOpened()) {
        std::cerr << "Could not open webcam.\n";
        return -1;
    }

    const std::string windowName = "AuraFx - OpenCV Frontend";

    int visualSnow = 5;
    int scotomaRadius = 0;
    int photophobia = 0;
    int desaturation = 0;
    int shimmer = 0;

    cv::namedWindow(windowName, cv::WINDOW_AUTOSIZE);

    cv::createTrackbar("Snow", windowName, &visualSnow, 50);
    cv::createTrackbar("Scotoma", windowName, &scotomaRadius, 200);
    cv::createTrackbar("Light", windowName, &photophobia, 100);
    cv::createTrackbar("Desaturate", windowName, &desaturation, 100);
    cv::createTrackbar("Shimmer", windowName, &shimmer, 30);

    cv::Mat frame;
    int frameCount = 0;

    while (true) {
        cap >> frame;

        if (frame.empty()) {
            std::cerr << "Empty frame.\n";
            break;
        }

        cv::Mat output = frame.clone();

        double time = frameCount * 0.08;

        if (shimmer > 0) {
            applyShimmer(output, shimmer, 0.04, time);
        }

        if (desaturation > 0) {
            applyDesaturation(output, desaturation);
        }

        if (photophobia > 0) {
            applyPhotophobia(output, photophobia);
        }

        if (scotomaRadius > 0) {
            cv::Point center(output.cols / 2, output.rows / 2);
            applyScotoma(output, center, scotomaRadius, 60);
        }

        if (visualSnow > 0) {
            applyVisualSnow(output, visualSnow);
        }

        cv::putText(
            output,
            "AuraFx | q or Esc to quit",
            cv::Point(20, 35),
            cv::FONT_HERSHEY_SIMPLEX,
            0.8,
            cv::Scalar(220, 240, 230),
            2
        );

        cv::imshow(windowName, output);

        int key = cv::waitKey(1);

        if (key == 'q' || key == 27) {
            break;
        }

        frameCount++;
    }

    cap.release();
    cv::destroyAllWindows();

    return 0;
}