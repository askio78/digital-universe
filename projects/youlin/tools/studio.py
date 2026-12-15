"""Build the editable Youlin Cycles studio from the validated glTF export."""

import bpy, math, sys, random
from mathutils import Vector
from pathlib import Path

root = Path(__file__).resolve().parent.parent
args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "游鳞 · 光影棚"
bpy.ops.import_scene.gltf(
    filepath=str(root / "dist/Youlin.glb"), import_pack_images=True, merge_vertices=False
)
arm = next(o for o in scene.objects if o.type == "ARMATURE")
arm.data.display_type = "STICK"
arm.show_in_front = False
for bone in arm.pose.bones:
    bone.custom_shape = None
arm.name = "游鳞 · Koi Rig"
arm.data.name = "251 joints"
for o in scene.objects:
    if o.name == "Icosphere":
        o.hide_render = True
        o.hide_set(True)


def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def move_object(ob, c):
    for container in list(ob.users_collection):
        container.objects.unlink(ob)
    c.objects.link(ob)


objects = collection("01 · 机械锦鲤 / Koi")
housing = collection("02 · 摄影机 / Camera")
lamps = collection("03 · 柔光箱 / Lights")
env = collection("04 · 水下环境 / Water")
move_object(arm, objects)
for obj in scene.objects[:]:
    if obj.type == "MESH" and obj.name != "Icosphere":
        move_object(obj, objects)
for obj in tuple(bpy.context.selected_objects):
    obj.select_set(False)
bpy.context.view_layer.objects.active = None
# Imported variant textures, masks and lights remain editable node materials.
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    bs = m.node_tree.nodes.get("Principled BSDF")
    if not bs:
        continue
    name = m.name.split(" · ")[-1]
    if name in ["mask", "pearl", "scarlet", "ink", "glass"]:
        bs.inputs["Coat Weight"].default_value = 0.72 if name == "glass" else 0.33
        bs.inputs["Coat Roughness"].default_value = 0.126
    if name in ["gold", "bronze", "copper"]:
        bs.inputs["Roughness"].default_value *= 0.935
        # A fine, physically small variation in the polished alloy.
        nodes = m.node_tree.nodes
        links = m.node_tree.links
        tc = nodes.new("ShaderNodeTexCoord")
        tc.location = (-1210, -370)
        tint = nodes.new("ShaderNodeTexNoise")
        tint.location = (-951, -370)
        tint.inputs["Scale"].default_value = 487
        tint.inputs["Detail"].default_value = 2.4
        tint.inputs["Roughness"].default_value = 0.584
        links.new(tc.outputs["Generated"], tint.inputs["Vector"])
        val = nodes.new("ShaderNodeMath")
        val.operation = "MULTIPLY_ADD"
        val.location = (-555, -355)
        val.inputs[1].default_value = 0.175
        val.inputs[2].default_value = bs.inputs["Roughness"].default_value - 0.083
        links.new(tint.outputs["Fac"], val.inputs[0])
        links.new(val.outputs[0], bs.inputs["Roughness"])
        bump = nodes.new("ShaderNodeBump")
        bump.location = (-538, -587)
        bump.inputs["Strength"].default_value = 0.145
        bump.inputs["Distance"].default_value = 0.00134
        links.new(tint.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bs.inputs["Normal"])
    if name in ["silk", "veil"]:
        bs.inputs["Sheen Weight"].default_value = 0.204
        bs.inputs["Sheen Roughness"].default_value = 0.48
        bs.inputs["Emission Strength"].default_value = 0.61
    if name == "light":
        bs.inputs["Emission Strength"].default_value = 3.22
    if name == "gleam":
        bs.inputs["Emission Strength"].default_value = 4.0
    m.use_fake_user = True

# Animate both actions on a single non-destructive timeline.
scene.frame_start = 0
scene.frame_end = 383
scene.render.fps = 24
ad = arm.animation_data
ad.action = None
for track in list(ad.nla_tracks):
    ad.nla_tracks.remove(track)
track = ad.nla_tracks.new()
track.name = "游动  /  拆解与复原"
for start, name in [(0, "01 Swim"), (192, "02 Exploded")]:
    action = next(a for a in bpy.data.actions if a.name.startswith(name))
    action.use_fake_user = True
    strip = track.strips.new(name, start, action)
    strip.extrapolation = "NOTHING"
    strip.blend_type = "REPLACE"
for pos, caption in [
    (0, "游动 · Swim"),
    (192, "拆解 · Open"),
    (274, "全展开 · Anatomy"),
    (310, "复原 · Assemble"),
]:
    scene.timeline_markers.new(caption, frame=pos)


# The camera is editable separately from the binding and is animated to leave
# more breathing room when the individual scales and fins fan out.
def point(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


camera_data = bpy.data.cameras.new("Portrait 55mm")
camera = bpy.data.objects.new("镜头 · Portrait", camera_data)
housing.objects.link(camera)
camera_data.lens = 55
camera_data.sensor_width = 36
camera_data.clip_end = 150
scene.camera = camera
focus = bpy.data.objects.new("对焦 · Focus", None)
housing.objects.link(focus)
focus.location = (-0.85, -0.66, 0.092)
focus.empty_display_size = 0.11
camera_data.dof.use_dof = True
camera_data.dof.focus_object = focus
camera_data.dof.aperture_fstop = 1.58
camera_data.dof.aperture_blades = 8


def shot(frame, yaw, el, d, target):
    centre = Vector(target)
    camera.location = (
        centre + Vector((math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el))) * d
    )
    point(camera, target)
    camera.keyframe_insert(data_path="location", frame=frame)
    camera.keyframe_insert(data_path="rotation_euler", frame=frame)


for params in [
    (0, -0.39, 0.24, 17.86, (0.186, 0, -0.123)),
    (80, -0.133, 0.185, 17.64, (0.427, 0, -0.105)),
    (160, -0.689, 0.357, 17.83, (-0.134, 0, -0.128)),
    (199, -0.541, 0.211, 18.19, (0.15, 0, -0.126)),
    (252, -0.681, 0.323, 24.03, (0.01, 0, -0.18)),
    (295, -0.328, 0.169, 24.31, (0.413, 0, 0.01)),
    (334, 0.067, 0.156, 22.88, (0.784, 0, 0.108)),
    (384, -0.39, 0.24, 17.86, (0.186, 0, -0.123)),
]:
    shot(*params)
scene.world = bpy.data.worlds.new("深水 · Ambient")
scene.world.use_nodes = True
wn = scene.world.node_tree.nodes.get("Background")
wn.inputs["Color"].default_value = (0.158, 0.242, 0.318, 1)
wn.inputs["Strength"].default_value = 0.349


def area(name, xyz, watts, w, h, tint, target=(0, 0, 0)):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.shape = "RECTANGLE"
    lamp.size = w
    lamp.size_y = h
    lamp.energy = watts
    lamp.color = tint
    light = bpy.data.objects.new(name, lamp)
    light.location = xyz
    lamps.objects.link(light)
    point(light, target)
    return light


area("01 · 琥珀主光", (-4.74, -3.74, 6.67), 716, 5.7, 3.43, (1, 0.815, 0.602), (-1, 0, 0.26))
area("02 · 天光", (1.67, 2.1, 6.6), 1022, 6.24, 1.24, (0.538, 0.82, 1.0))
area("03 · 水色轮廓", (3.7, 3.87, 1.17), 1306, 0.89, 4.7, (0.222, 0.691, 1.0), (1.11, 0, 0))
area("04 · 银色反光板", (-5.9, -2.09, 1.95), 309, 0.64, 3.07, (1, 0.977, 0.877), (-2, 0.09, 0))
area("05 · 朱金底光", (-0.62, 0.87, -4.92), 224, 4.3, 1.11, (1, 0.514, 0.274))
area("06 · 正面柔光", (3.15, -5.3, 0.812), 216, 2.7, 4.1, (0.62, 0.834, 1))
area("07 · 金属窄高光", (0.2, -3.57, 3.26), 149, 3.63, 0.28, (1, 0.916, 0.793), (-1, 0, 0.29))


# Fully procedural backdrop. Its geometry is ignored by reflections and shadows.
def background():
    m = bpy.data.materials.new("水幕 · Ocean")
    m.use_nodes = True
    m.cycles.emission_sampling = "NONE"
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    nodes.clear()

    def node(kind, x, y):
        n = nodes.new("ShaderNode" + kind)
        n.location = (x, y)
        return n

    uv = node("TexCoord", -1000, 300)
    d = node("VectorMath", -775, 300)
    d.operation = "DISTANCE"
    plane = node("VectorMath", -835, 505)
    plane.operation = "MULTIPLY"
    plane.inputs[1].default_value = (1, 0, 1)
    links.new(uv.outputs["Generated"], plane.inputs[0])
    links.new(plane.outputs[0], d.inputs[0])
    d.inputs[1].default_value = (0.57, 0, 0.678)
    adjust = node("Math", -557, 270)
    adjust.operation = "MULTIPLY_ADD"
    adjust.inputs[1].default_value = -2.34
    adjust.inputs[2].default_value = 1
    links.new(d.outputs["Value"], adjust.inputs[0])
    fx = node("VectorRotate", -810, -115)
    fx.rotation_type = "Y_AXIS"
    links.new(uv.outputs["Generated"], fx.inputs["Vector"])
    fx.inputs["Angle"].default_value = -0.29
    squish = node("VectorMath", -576, -130)
    squish.operation = "MULTIPLY"
    links.new(fx.outputs[0], squish.inputs[0])
    squish.inputs[1].default_value = (6.13, 1, 0.42)
    noise = node("TexNoise", -350, -130)
    links.new(squish.outputs[0], noise.inputs["Vector"])
    noise.inputs["Scale"].default_value = 6.161
    noise.inputs["Detail"].default_value = 4.136
    noise.inputs["Roughness"].default_value = 0.428
    noise.inputs["Distortion"].default_value = 0.121
    gain = node("Math", -121, -61)
    gain.operation = "MULTIPLY_ADD"
    gain.inputs[1].default_value = 0.846
    gain.inputs[2].default_value = 0.58
    links.new(noise.outputs["Fac"], gain.inputs[0])
    mask = node("Math", 61, 185)
    mask.operation = "MULTIPLY"
    links.new(adjust.outputs["Value"], mask.inputs[0])
    links.new(gain.outputs[0], mask.inputs[1])
    ramp = node("ValToRGB", 260, 48)
    ramp.color_ramp.elements[0].color = (0.0012, 0.005, 0.013, 1)
    ramp.color_ramp.elements[1].color = (0.0146, 0.102, 0.139, 1)
    ramp.color_ramp.elements.new(0.51).color = (0.0033, 0.019, 0.042, 1)
    links.new(mask.outputs[0], ramp.inputs[0])
    em = node("Emission", 566, 0)
    links.new(ramp.outputs[0], em.inputs[0])
    out = node("OutputMaterial", 764, 0)
    links.new(em.outputs[0], out.inputs["Surface"])
    mesh = bpy.data.meshes.new("Water cyclorama")
    mesh.from_pydata([(-32, 12, -25), (32, 12, -25), (32, 12, 15), (-32, 12, 15)], [], [(0, 1, 2, 3)])
    mesh.materials.append(m)
    ob = bpy.data.objects.new("水幕 · Background", mesh)
    env.objects.link(ob)
    ob.visible_glossy = ob.visible_diffuse = ob.visible_shadow = ob.visible_transmission = False
    ob.hide_select = True
    ob.display_type = "WIRE"


background()


def plankton():
    r = random.Random(9922)
    verts = []
    faces = []
    mtls = []
    for j in range(936):
        x = r.uniform(-15, 21)
        y = r.uniform(0.42, 11.12)
        z = r.uniform(-12, 7.52)
        size = 0.0035 + 0.012 * r.random() ** 3
        idx = r.choice((0, 1, 1, 2, 3, 3, 4))
        if r.random() < 0.17:
            y = r.uniform(-7, -3.5)
        k = len(verts)
        verts.extend(
            [
                (x + size, y, z),
                (x, y + size, z),
                (x - size, y, z),
                (x, y - size, z),
                (x, y, z + size),
                (x, y, z - size),
            ]
        )
        for a in range(4):
            b = (a + 1) % 4
            faces.extend([(k + a, k + b, k + 4), (k + b, k + a, k + 5)])
            mtls.extend([idx, idx])
    mesh = bpy.data.meshes.new("Suspended particles")
    mesh.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new("微尘 · Plankton", mesh)
    env.objects.link(ob)
    ob.visible_glossy = ob.visible_diffuse = ob.visible_shadow = ob.visible_transmission = False
    ob.hide_select = True
    colors = [
        (0.81, 0.372, 0.071, 1),
        (0.031, 0.109, 0.213, 1),
        (0.062, 0.198, 0.29, 1),
        (0.224, 0.646, 0.815, 1),
        (0.891, 0.71, 0.328, 1),
    ]
    for i, color in enumerate(colors):
        m = bpy.data.materials.new("微光 " + str(i + 1))
        m.use_nodes = True
        m.cycles.emission_sampling = "NONE"
        mat = m.node_tree.nodes.get("Principled BSDF")
        mat.inputs["Emission Color"].default_value = color
        mat.inputs["Base Color"].default_value = (0, 0, 0, 1)
        mat.inputs["Specular IOR Level"].default_value = 0
        mat.inputs["Emission Strength"].default_value = 1.21
        mesh.materials.append(m)
    for i, face in enumerate(mesh.polygons):
        face.material_index = mtls[i]


plankton()

scene.render.engine = "CYCLES"
scene.cycles.samples = 128
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.019
scene.cycles.use_denoising = True
scene.cycles.preview_samples = 32
scene.cycles.max_bounces = 7
scene.cycles.glossy_bounces = 4
scene.cycles.diffuse_bounces = 3
scene.cycles.transparent_max_bounces = 9
scene.cycles.sample_clamp_indirect = 4.0
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.resolution_x = 2560
scene.render.resolution_y = 1440
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = -0.09
scene.render.filepath = "//frames/youlin-"
scene.frame_set(0)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            view = area.spaces.active
            view.clip_end = 210
            view.overlay.show_overlays = False
            view.region_3d.view_perspective = "CAMERA"
            view.region_3d.view_camera_zoom = 1.45
            view.region_3d.view_distance = 11
            view.shading.type = "SOLID"
            view.shading.color_type = "MATERIAL"
            view.shading.show_cavity = True
            view.shading.cavity_type = "WORLD"
            view.shading.light = "STUDIO"
            view.shading.studio_light = "paint.sl"
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    mat = m.node_tree.nodes.get("Principled BSDF")
    if not mat:
        continue
    default_color = list(mat.inputs["Base Color"].default_value)
    if " · " in m.name:
        title = m.name.split(" · ")[-1]
        colors = {
            "pearl": (0.91, 0.79, 0.593, 1),
            "mask": (0.91, 0.79, 0.593, 1),
            "ink": (0.006, 0.021, 0.059, 1),
            "ebony": (0.003, 0.009, 0.023, 1),
            "gold": (0.88, 0.541, 0.167, 1),
            "bronze": (0.497, 0.156, 0.037, 1),
            "scarlet": (0.712, 0.027, 0.012, 1),
            "silk": (0.76, 0.149, 0.062, 1),
            "ray": (0.943, 0.477, 0.194, 1),
            "glass": (0.006, 0.009, 0.016, 1),
            "copper": (0.812, 0.263, 0.036, 1),
        }
        default_color = colors.get(title, default_color)
    m.diffuse_color = default_color
    m.metallic = mat.inputs["Metallic"].default_value
    m.roughness = mat.inputs["Roughness"].default_value
info = bpy.data.texts.new("游鳞 · 使用说明")
info.write("""游鳞  /  YOU LIN

按空格播放。第 0 至 191 帧为游动，第 192 至 383 帧为拆解与复原。
在非线性动画编辑器中，可以分别调整两个动作。
鱼身按材质组织为 16 个蒙皮网格。251 个骨骼节点控制鳞甲、齿轮、鳍条与脊柱。
在三维视图右上角打开叠加层，可以查看骨骼、摄影机和灯光。
按小键盘 0 退出或进入镜头，F12 用 Cycles 渲染当前帧。
朱砂、青瓷、曜金三种材质保存在文件里。主场景默认使用朱砂。

Three.js 网页版采用实时水下着色器。这个文件使用 Blender 的材质节点与摄影棚照明。
""")
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(root / "dist/Youlin-Studio.blend"), compress=True)
if args:
    scene.frame_set(int(args[0]))
    scene.render.resolution_percentage = int(args[1])
    scene.cycles.samples = int(args[2])
    scene.cycles.use_denoising = "denoise" in args
    scene.render.filepath = str(Path(args[3]).resolve())
    bpy.ops.render.render(write_still=True)
