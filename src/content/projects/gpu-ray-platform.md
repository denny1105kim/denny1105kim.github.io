---
title: 'Heterogeneous GPU Platform'
subtitle: 'Kubernetes · KubeRay Platform'
description: 'One Kubernetes + KubeRay cluster across 3 DGX and 4 Jetson nodes, and the measurements that made distributed training on it worth running.'
period: 'Aug 2025 — Present'
kind: 'Company · Solo'
featured: true
order: 2
cover: '/projects/gpu-ray-platform/architecture.svg'
coverAlt: 'DGX and Jetson nodes connected with Kubernetes and KubeRay'
tags: ['Kubernetes', 'k3s', 'KubeRay', 'Ray Train', 'PyTorch DDP', 'MLflow', 'Prometheus', 'Grafana', 'LoRA']
metrics:
  - { value: '7 nodes → 1', label: '3 DGX Spark + 4 Jetson in one cluster' }
  - { value: '2.59×', label: 'Training throughput on 3 DGX (86.5% efficiency)' }
  - { value: '66% → 29%', label: 'Share of step time spent on communication' }
  - { value: '3 files', label: 'Training code, settings, shared module' }
---

## Overview

![Platform architecture](/projects/gpu-ray-platform/architecture.svg)

The company's GPUs sat on separate machines, each used in its own way. I connected the x86 master, three DGX Spark (GB10) and four Jetson boards into one cluster, so anyone can submit and track training jobs the same way. I built it alone and still maintain it.

## Getting Jetson into the cluster

- Standard Kubernetes with Calico did not work: the Jetson (Tegra) kernel lacks routing features Calico needs. I moved to **k3s**.
- Containers could not see the Jetson GPU, because the integrated GPU has no NVML. I generated a **CDI spec** at boot and pointed the container runtime at it.
- NCCL is not supported on the Tegra driver stack, so distributed training on Jetson uses the **Gloo** backend.

## Is distributed training worth it here?

Adding nodes only helps if the time saved on compute is not lost to exchanging gradients. I measured both.

### Jetson: communication dominates

| ImageNet-1k · ResNet18 | Images/s | vs. 1 node |
|---|---|---|
| 1 node | 235.0 | 1.00× |
| 2 nodes | 68.3 | 0.29× |
| 3 nodes | 67.5 | 0.29× |

Two nodes were slower than one. Accumulating gradients over 8 batches before syncing doubled the 2-node figure, but it stayed below a single node. Conclusion: Jetson is not suited to distributed training.

### DGX: 2.59× on three nodes

The DGX nodes are linked by 1 GbE only, so I cut how often and how much they talk: gradient accumulation with `no_sync`, bf16 autocast, and a bf16 gradient compression hook.

| ViT-B/16 · same total images | Images/s | Speedup | Efficiency |
|---|---|---|---|
| 1 node | 87.1 | 1.00× | 100% |
| 2 nodes | 159.1 | 1.83× | 91.3% |
| 3 nodes | **226.0** | **2.59×** | **86.5%** |

### Where the step time goes

| Faster R-CNN · per step | Step | Compute | Communication |
|---|---|---|---|
| Single node | 0.618 s | 0.618 s | 0% |
| 2 nodes, no optimization | 1.805 s | 0.618 s | 66% |
| 2 nodes, compression + accumulation | **0.870 s** | 0.618 s | **29%** |

Accumulation changes the number of parameter updates per epoch, so I tracked accuracy alongside speed: after 8 epochs the 2-node run reached 55.2 mAP50 against 56.4 on a single node.

## Making it usable by others

Most people on the team write PyTorch and do not want to learn Ray. So I split every job into three files: the training code, a settings file, and a shared module that hides Ray.

```python
from settings import raylaunch

cfg = raylaunch.init()                 # reads settings/config.json
device = cfg.device()
model = cfg.prepare_model(model)

for epoch in range(epochs):
    ...                                # plain PyTorch
    cfg.report(metrics={"epoch": epoch + 1, "loss": loss},
               checkpoint_state={"model_state_dict": model.state_dict()})

torch.save(model.state_dict(), cfg.output("final_model.pt"))

if __name__ == "__main__":
    raylaunch.launch(train_func, cfg)
```

- **One way to submit.** Upload the folder and the job joins a queue. If the GPUs are busy it waits, then runs in order.
- **One place for results.** Checkpoints and final models are stored per user, project and run, on storage shared by every node.
- **A guide and a converter.** I wrote the user guide the team works from, and a prompt that turns an existing PyTorch script into this format without touching the model, loss or quantization settings.
- **Visibility.** Prometheus and Grafana for resource use, MLflow for experiment history.

### The queue in use

Each job takes one GPU. When all three are busy, the next job waits and starts as soon as one frees up. I added a panel to the Ray dashboard that shows who is running what, the position of each waiting job, and a button to cancel it.

![Running jobs and the waiting queue](/projects/gpu-ray-platform/queue.png)
*Five jobs submitted at once: three run, one per DGX node, and two wait in order.*

![Job list with the reason each job is waiting](/projects/gpu-ray-platform/queue-jobs.png)
*The job list says why a job has not started yet, here because no GPU is free.*

![GPU utilization and power per node](/projects/gpu-ray-platform/gpu-util.png)
*Grafana at the same moment. GPU utilization goes from idle to about 96% as the jobs start.*

## Larger models

I also tested splitting an LLM too large for one node's 128 GB across the three DGX nodes, and LoRA fine-tuning on in-house data.
