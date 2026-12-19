"""Picture -> 3D shape with Hunyuan3D-2 on CPU (GitHub runner).

usage: python tools/shape.py <image.png> <out_dir> <seed> [steps] [octree]
Writes <out_dir>/shape-<seed>.glb (untextured; colour comes from the picture later)
and <out_dir>/cut.png (the picture with the background removed).
"""
import os
import sys
import time

import torch
from PIL import Image

sys.path.insert(0, os.environ.get('HY3D_SRC', 'hy3d'))
from hy3dgen.rembg import BackgroundRemover  # noqa: E402
from hy3dgen.shapegen import (  # noqa: E402
    DegenerateFaceRemover, FaceReducer, FloaterRemover,
    Hunyuan3DDiTFlowMatchingPipeline)

src, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
steps = int(sys.argv[4]) if len(sys.argv) > 4 else 30
octree = int(sys.argv[5]) if len(sys.argv) > 5 else 320
os.makedirs(out, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()

img = Image.open(src)
if img.mode != 'RGBA' or img.getextrema()[3][0] == 255:
    img = BackgroundRemover()(img.convert('RGB'))
img.save(os.path.join(out, 'cut.png'))
print('background removed', round(time.time() - t0), 's', flush=True)

pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
    'tencent/Hunyuan3D-2', subfolder='hunyuan3d-dit-v2-0',
    device='cpu', dtype=torch.float32)
print('model loaded', round(time.time() - t0), 's', flush=True)

with torch.inference_mode():
    mesh = pipe(image=img, num_inference_steps=steps, octree_resolution=octree,
                num_chunks=20000, generator=torch.manual_seed(seed),
                output_type='trimesh')[0]
print('shape made', round(time.time() - t0), 's', flush=True)

mesh = FloaterRemover()(mesh)
mesh = DegenerateFaceRemover()(mesh)
mesh = FaceReducer()(mesh, max_facenum=80000)
dst = os.path.join(out, f'shape-{seed}.glb')
mesh.export(dst)
print('saved', dst, len(mesh.faces), 'faces', round(time.time() - t0), 's', flush=True)
