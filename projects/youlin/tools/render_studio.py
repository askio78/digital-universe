"""Render a camera-ready still with the native Cycles renderer."""

import bpy, sys
from pathlib import Path

dir = Path(__file__).resolve().parent.parent
args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
bpy.ops.wm.open_mainfile(filepath=str(dir / "dist/Youlin-Studio.blend"))
s = bpy.context.scene
s.render.threads_mode = "FIXED"
s.render.threads = int(args[4]) if len(args) > 4 else 1
s.render.filepath = str(Path(args[0]).resolve())
s.frame_set(int(args[1]))
s.render.resolution_percentage = int(args[2])
s.cycles.samples = int(args[3])
s.cycles.use_denoising = True
s.cycles.denoiser = "OPENIMAGEDENOISE"
print("Cycles", bpy.app.version_string, "Camera", s.camera.location[:])
print(
    "tracks",
    [
        (a.name, len(a.strips))
        for a in next(o for o in s.objects if o.type == "ARMATURE").animation_data.nla_tracks
    ],
)
bpy.ops.render.render(write_still=True)
