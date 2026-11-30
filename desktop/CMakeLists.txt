# CMakeLists.txt — AuraFx desktop prototype
# Builds the OpenCV-based AuraFx executable: live webcam input with
# trackbar-controlled migraine-aura effects (see aura_filters.h).

cmake_minimum_required(VERSION 3.16)
project(AuraFx LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(OpenCV REQUIRED)

add_executable(AuraFx
    aurafx.cpp
    aura_filters.cpp
)

target_include_directories(AuraFx PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})
target_link_libraries(AuraFx PRIVATE ${OpenCV_LIBS})
