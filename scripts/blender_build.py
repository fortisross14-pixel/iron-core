"""
Builds every model script art/blender/<folder>/<id>.py into a .glb, headless:

  blender -b --factory-startup -P scripts/blender_build.py -- <art/blender> <out dir> <previews dir> [only keys...]

Writes <out>/<folder>/<id>.glb, a preview picture <previews>/<folder>/<id>.png,
and <out>/report.json ({key: {ok, error?, tris}}).
Run by scripts/art.ts; you don't need to call it yourself.
"""
import bpy, sys, os, json, importlib, traceback

argv = sys.argv[sys.argv.index('--') + 1:]
src, out, prev = argv[0], argv[1], argv[2]
only = set(argv[3:])
sys.path.insert(0, src)
report = {}


def preview(path):
    """Renders a 512 px picture of the model from the game's camera angle (front, from above)."""
    from mathutils import Vector
    pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == 'MESH' for c in o.bound_box]
    if not pts:
        return
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c, size = (lo + hi) / 2, max((hi - lo).length, 0.01)
    cam = bpy.data.objects.new('pcam', bpy.data.cameras.new('pcam'))
    bpy.context.collection.objects.link(cam)
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = size * 1.15
    d = Vector((0.35, -1.0, 0.8)).normalized()
    cam.location = c + d * size * 3
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.engine = 'CYCLES'                       # CPU only: works on servers with no graphics
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 24
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 3
    sc.render.resolution_x = sc.render.resolution_y = 512
    w = sc.world or bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.05, 0.05, 0.06, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.5
    sun = bpy.data.objects.new('psun', bpy.data.lights.new('psun', 'SUN'))
    sun.data.energy = 3.5
    sun.rotation_euler = (0.7, 0.2, -0.6)
    bpy.context.collection.objects.link(sun)
    rim = bpy.data.objects.new('prim', bpy.data.lights.new('prim', 'SUN'))
    rim.data.energy = 1.5
    rim.data.color = (0.6, 0.75, 1.0)
    rim.rotation_euler = (-0.9, 0, 2.6)
    bpy.context.collection.objects.link(rim)
    sc.render.image_settings.file_format = 'PNG'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    for o in (cam, sun, rim):
        bpy.data.objects.remove(o)

for folder in ('mechas', 'characters', 'props', 'buildings'):
    d = os.path.join(src, folder)
    if not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if not f.endswith('.py'):
            continue
        name = f[:-3].lower()
        key = f'models/{folder}/{name}'
        if only and key not in only:
            continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        try:
            import ironkit
            importlib.reload(ironkit)
            code = open(os.path.join(d, f), encoding='utf-8').read()
            exec(compile(code, f, 'exec'), {'__name__': '__main__'})
            for o in list(bpy.data.objects):          # no lights/cameras in the game file
                if o.type in ('LIGHT', 'CAMERA'):
                    bpy.data.objects.remove(o)
            dg = bpy.context.evaluated_depsgraph_get()
            tris = 0
            for o in bpy.data.objects:
                if o.type == 'MESH':
                    me = o.evaluated_get(dg).to_mesh()
                    me.calc_loop_triangles()
                    tris += len(me.loop_triangles)
            os.makedirs(os.path.join(out, folder), exist_ok=True)
            bpy.ops.export_scene.gltf(filepath=os.path.join(out, folder, name + '.glb'), export_format='GLB',
                                      export_apply=True, export_yup=True, export_lights=False, export_cameras=False)
            report[key] = {'ok': True, 'tris': tris}
            try:
                preview(os.path.join(prev, folder, name + '.png'))
            except Exception as e:
                print('blender: preview failed', key, e)
            print(f'blender: built {key} ({tris} triangles)')
        except Exception as e:
            lines = [l.strip() for l in traceback.format_exc().splitlines() if l.strip()]
            where = next((l for l in reversed(lines) if l.startswith('File "' + f + '"')), '')
            report[key] = {'ok': False, 'error': (lines[-1] + (' — ' + where.split(',')[1].strip() if where else ''))[:200]}
            print(f'blender: FAILED {key}')
            traceback.print_exc()

os.makedirs(out, exist_ok=True)
json.dump(report, open(os.path.join(out, 'report.json'), 'w'))
