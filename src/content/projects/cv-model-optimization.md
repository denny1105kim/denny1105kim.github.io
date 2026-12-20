---
title: 'Face & Hand Perception on Jetson'
subtitle: 'Real-time Edge Vision · TensorRT · Vulkan'
description: 'Face recognition, hand pose and gesture control running in real time on a Jetson Orin Nano: models trained, pruned and deployed end to end.'
period: 'Feb 2026 — Present'
kind: 'Company · Team of 8'
featured: true
order: 1
cover: '/projects/cv-model-optimization/cover.jpg'
coverAlt: 'Face recognition running on a Jetson board, with a labelled box around the face'
tags: ['Jetson Orin', 'TensorRT', 'C++', 'Vulkan', 'PyTorch', 'ONNX', 'Pruning', 'FP16 / INT8', 'NPU']
metrics:
  - { value: '5 models', label: 'One real-time C++ pipeline' }
  - { value: '30 fps', label: 'Face detection & recognition' }
  - { value: '−27.5%', label: 'Detector parameters, same accuracy' }
  - { value: '~3× faster', label: 'Frame conversion with Vulkan' }
---

## Overview

A door camera that recognises who is standing in front of it, and a robot camera that takes commands from hand gestures. Both run on a Jetson Orin Nano Super, so every model had to be small, fast, and still accurate after conversion.

I trained and compressed the models, converted them to TensorRT, and built the C++ applications that run them.

```
Camera → Face detection → Face recognition
       → Hand detection → Hand pose (21 joints) → Gesture
```

<div class="shots">
  <img src="/projects/cv-model-optimization/face-detection.jpg" alt="Face detection with five landmarks on a live camera frame" />
  <img src="/projects/cv-model-optimization/face-recognition.jpg" alt="Face recognition labelling an enrolled person with similarity 0.93" />
</div>
<p class="cap">Face detection with 5 landmarks (left) and recognition of an enrolled person at 0.93 similarity (right). Both at 30 fps.</p>

## Models

| Task | Model | Input | What I did |
|---|---|---|---|
| Face detection | SCRFD-500M | 640×640 | Depth pruning + retraining |
| Face recognition | MobileFaceNet | 112×112 | Training, gallery matching |
| Hand detection | YOLO11n | 640×640 | Dataset mix, 5 training versions |
| Hand pose | RTMPose-m | 256×256 | Fine-tuning on 4 datasets |
| Gesture | MLP on 21 joints | — | 34 classes |

## Results

### Face detector: smaller, same accuracy

Removed two of six blocks in the last backbone stage, chosen by BatchNorm scale, then retrained. Measured on WIDER FACE with TensorRT FP16.

| | Params | Easy | Medium | Hard | Inference |
|---|---|---|---|---|---|
| Base | 631 K | 91.08 | 88.66 | 69.85 | 1.353 ms |
| **Pruned** | **458 K** | **91.11** | **88.69** | **69.63** | **1.312 ms** |

Parameters dropped 27.5% for a cost of about 0.2 on small faces. Large, clear faces, which is what a door camera sees, were unaffected. I also confirmed the graph has no operators that would be a problem for an NPU compiler once the input shape is fixed.

### Hand detector: fixing two-hand gestures

The base model missed hands in two-hand gestures. Mixing close-up gesture data into general scenes at 1:8 fixed that without hurting small hands; a larger share of gesture data did hurt them.

| Found hands | Base | Retrained |
|---|---|---|
| General scenes (COCO-WholeBody) | 67.9% | **70.2%** |
| Small hands | 53.2% | **56.3%** |
| First-person scenes (HInt) | 76.1% | **78.6%** |
| Two-hand gestures, all hands found | 73.9% | **99.6%** |

The gesture set is from the same domain as the added training data, so that last row is not a like-for-like comparison.

### Hand pose: better on occluded joints

| PCK@0.1 | Base | Fine-tuned |
|---|---|---|
| HInt | 0.850 | **0.873** |
| HInt, occluded joints | 0.766 | **0.788** |
| FreiHAND | 0.718 | **0.803** |
| COCO-WholeBody | 0.631 | 0.630 |

### Choosing the precision

FP16 is what ships. INT8 was faster but not usable for these two models.

| Inference time | FP32 | FP16 | INT8 |
|---|---|---|---|
| Hand detector | 7.24 ms | **4.16 ms** | 3.63 ms |
| Hand pose | 4.64 ms | **2.81 ms** | 2.17 ms |

- Detector at INT8: hands found fell from 70.2% to 61.2%
- Pose at FP16: joints moved 0.36 px on average. At INT8: 12.6 px

## Applications

<div class="shots">
  <img src="/projects/cv-model-optimization/hand-detection.jpg" alt="Two hands detected on a live camera frame" />
  <img src="/projects/cv-model-optimization/hand-pose.jpg" alt="Hand pose with 21 joints and recognised gestures" />
</div>
<p class="cap">Hand detection (left) and 21-joint pose with gesture labels (right).</p>

**Face recognition.** Faces are aligned on 5 landmarks and matched to a gallery by cosine similarity. A person can be enrolled from photos, or by double-clicking their face on the live view.

**AI avatar.** Five models in one app. Whoever shows OK becomes the owner; the avatar then follows only that person's gestures. All 10 gesture commands worked when tested.

<div class="shots three">
  <img src="/projects/cv-model-optimization/avatar-1.jpg" alt="Avatar app waiting for an OK gesture" />
  <img src="/projects/cv-model-optimization/avatar-2.jpg" alt="Open palm makes the avatar wave" />
  <img src="/projects/cv-model-optimization/avatar-3.jpg" alt="Pointing sends the avatar running to that spot" />
</div>
<p class="cap">Waiting for an owner, palm to wave, point to run.</p>

## Deep dive: Vulkan frame conversion

Raising the display to 1440×1080 dropped the apps from 30 to 15–18 fps. Profiling showed the bottleneck was not inference but **CPU frame conversion**.

```
Camera 640×480 YUYV → Vulkan compute shader → 1440×1080 display → 30 fps
```

- Moved display-buffer conversion to the GPU with a Vulkan compute shader
- Plugged it into the existing conversion class (+123 lines) with automatic CPU fallback
- Fixed DMA-BUF memory sync (screen tearing) and Vulkan teardown order (segfault on exit)
- Kept small crops on the CPU, where the GPU measured slower

| App | CPU conversion | GPU conversion |
|---|---|---|
| face_detection | 17.6 fps | **30.0 fps** |
| face_recognition | 15.0 fps | **20.0 fps** |
| handpose | 16.2 fps | **30.0 fps** |

One frame conversion went from 23–31 ms to 8–10 ms.

## Also in this project

- Stereo depth estimation with a bird's-eye view, and object detection
- TensorRT engines built per board, since engines do not load across TensorRT versions
