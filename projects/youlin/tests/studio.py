"""Open the delivered .blend independently and sample its camera and rig."""

import bpy
from math import isfinite

scene = bpy.context.scene
assert scene.render.fps == 24
assert (scene.frame_start, scene.frame_end) == (0, 383)
assert scene.camera
arm = next(o for o in scene.objects if o.type == "ARMATURE")
assert len(arm.data.bones) == 251
rigged = [
    o
    for o in scene.objects
    if o.type == "MESH" and any(m.type == "ARMATURE" and m.object == arm for m in o.modifiers)
]
assert len(rigged) == 16
triangles = sum(len(mesh.data.polygons) for mesh in rigged)
assert triangles == 286682, triangles
images = [i for i in bpy.data.images if i.source == "FILE"]
print("Packed images", [(i.name, bool(i.packed_file)) for i in images])
assert len(images) >= 9 and all(i.packed_file for i in images)
assert not bpy.data.libraries
animations = [
    (s.action.name, int(s.frame_start), int(s.frame_end))
    for t in arm.animation_data.nla_tracks
    if not t.mute
    for s in t.strips
]
print("Animation strips", animations)
assert [s[1:] for s in animations] == [(0, 192), (192, 384)]
eyes = next(b for b in arm.pose.bones if b.name.startswith("Iris"))
poses = []
camera = []
for n in (0, 48, 192, 287, 383):
    scene.frame_set(n)
    camera.append(scene.camera.matrix_world.translation.copy())
    deps = bpy.context.evaluated_depsgraph_get()
    poses.append(eyes.matrix.translation.copy())
    for mesh in rigged:
        bounds = mesh.evaluated_get(deps).bound_box
        assert all(isfinite(x) and abs(x) < 12 for p in bounds for x in p)
    print(
        "frame",
        n,
        "camera",
        tuple(round(x, 2) for x in camera[-1]),
        "eye",
        tuple(round(x, 2) for x in poses[-1]),
    )
assert (poses[0] - poses[3]).length > 1
assert (camera[0] - camera[3]).length > 1
print("Camera, animation, textures and rigged geometry verified.")
