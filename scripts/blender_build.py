"""
Builds every model script art/blender/<folder>/<id>.py into a .glb, headless:

  blender -b --factory-startup -P scripts/blender_build.py -- <art/blender> <out dir> [only ids...]

Writes <out>/<folder>/<id>.glb and <out>/report.json ({key: {ok, error?, tris}}).
Run by scripts/art.ts; you don't need to call it yourself.
"""
import bpy, sys, os, json, importlib, traceback

argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]
only = set(argv[2:])
sys.path.insert(0, src)
report = {}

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
            print(f'blender: built {key} ({tris} triangles)')
        except Exception as e:
            report[key] = {'ok': False, 'error': f'{type(e).__name__}: {e}'.splitlines()[0][:160]}
            print(f'blender: FAILED {key}')
            traceback.print_exc()

os.makedirs(out, exist_ok=True)
json.dump(report, open(os.path.join(out, 'report.json'), 'w'))
