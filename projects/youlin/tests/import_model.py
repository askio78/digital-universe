import bpy, sys
from mathutils import Vector
from collections import Counter
from pathlib import Path

path = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(path), merge_vertices=False, import_pack_images=True)
print("objects:", Counter(o.type for o in scene.objects))
arm = next(o for o in scene.objects if o.type == "ARMATURE")
print("rig", arm.name, len(arm.data.bones))
print("actions", [(a.name, len(a.fcurves), tuple(a.frame_range)) for a in bpy.data.actions])
print("nla", [(t.name, t.mute, [s.action.name for s in t.strips]) for t in arm.animation_data.nla_tracks])
for obj in scene.objects:
    if obj.type == "MESH":
        print(
            obj.name,
            len(obj.data.vertices),
            len(obj.data.polygons),
            len(obj.vertex_groups),
            [m.name for m in obj.data.materials],
        )
print("images", [(i.name, list(i.size)) for i in bpy.data.images])
print("variants", [(v.name) for v in getattr(scene, "gltf2_KHR_materials_variants_variants", [])])
print("materials", len(bpy.data.materials))
for act in bpy.data.actions:
    arm.animation_data.action = act
    for i in [0, 48, 96, 144, 192]:
        scene.frame_set(i)
        deps = bpy.context.evaluated_depsgraph_get()
        bounds = [Vector([1e6] * 3), Vector([-1e6] * 3)]
        for o in scene.objects:
            if o.type != "MESH":
                continue
            e = o.evaluated_get(deps)
            for p in e.bound_box:
                v = e.matrix_world @ Vector(p)
                for j in range(3):
                    bounds[0][j] = min(bounds[0][j], v[j])
                    bounds[1][j] = max(bounds[1][j], v[j])
        print(act.name, i, "BOX", *(tuple(round(n, 3) for n in b) for b in bounds))
