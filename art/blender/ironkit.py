"""
ironkit — tiny helpers for building Iron Core low-poly models in Blender.

A model script (art/blender/<folder>/<id>.py) starts with `from ironkit import *`
and calls the helpers below. The build runs it in Blender and exports the .glb.
You don't export, save or clear the scene yourself.

Coordinates are Blender's, in metres: Z is UP, feet/base at Z=0, the model's
FRONT faces -Y (what Blender's Front view shows). All positions are absolute
(world) even when a part is attached to a joint.

Animation without rigging: parts attached to a joint() named leg*/arm*/head*/body*
are moved by the game (legs/arms swing from the joint, head turns, body bobs).
"""
import bpy, math

__all__ = ['metal', 'matte', 'glow', 'joint', 'box', 'cyl', 'cone', 'ball', 'torus', 'wedge', 'gem', 'SIDES']

SIDES = 8          # default segments for round shapes (low-poly look)
_mats = {}


def _hex(c):
    c = c.lstrip('#')
    srgb = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in srgb]
    return (*lin, 1.0)


def _mat(key, color, metallic, rough, emit=0.0):
    k = (key, color, metallic, rough, emit)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new(f'{key}_{color.lstrip("#")}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = _hex(color) if not emit else (0, 0, 0, 1)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = _hex(color)
        b.inputs['Emission Strength'].default_value = emit
    m.diffuse_color = _hex(color)        # colour shown in the preview picture
    m.metallic = metallic
    m.roughness = rough
    _mats[k] = m
    return m


def metal(color, rough=0.55):
    """Worn metal: plates, armor, pipes."""
    return _mat('metal', color, 0.7, rough)


def matte(color, rough=0.9):
    """Cloth, leather, rubber, stone, wood, skin."""
    return _mat('matte', color, 0.0, rough)


def glow(color, strength=4.0):
    """Glowing eyes, cores, lanterns, windows (the game makes these bloom)."""
    return _mat('glow', color, 0.0, 0.4, strength)


def joint(name, at, parent=None):
    """An animation joint (an Empty) at `at`. name: leg*/arm*/head*/body* (e.g. 'legL', 'armR', 'head', 'body')."""
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.1
    e.location = at
    bpy.context.collection.objects.link(e)
    if parent:
        _parent(e, parent)
    return e


def _parent(o, p):
    bpy.context.view_layer.update()
    o.parent = p
    o.matrix_parent_inverse = p.matrix_world.inverted()


def _finish(o, at, rot, mat, parent, bevel, mirror):
    o.location = at
    o.rotation_euler = tuple(math.radians(a) for a in rot)
    if mat:
        o.data.materials.append(mat)
    if bevel:
        mod = o.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 1
        mod.limit_method = 'ANGLE'
    if parent:
        _parent(o, parent)
    if mirror:
        c = o.copy()
        c.data = o.data
        bpy.context.collection.objects.link(c)
        c.parent = None
        c.location = (-at[0], at[1], at[2])
        c.rotation_euler = (math.radians(rot[0]), -math.radians(rot[1]), -math.radians(rot[2]))
        if parent:
            _parent(c, parent)
    return o


def box(size, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.0, mirror=False):
    """Box of size (x, y, z) centred at `at`."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, at, rot, mat, parent, bevel, mirror)


def cyl(r, h, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, r2=None, sides=None, bevel=0.0, mirror=False):
    """Vertical cylinder (radius r, height h) centred at `at`. r2 = top radius for a tapered one."""
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=sides or SIDES, radius=r, depth=h)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=sides or SIDES, radius1=r, radius2=r2, depth=h)
    return _finish(bpy.context.active_object, at, rot, mat, parent, bevel, mirror)


def cone(r, h, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, sides=None, mirror=False):
    """Cone pointing up (+Z), centred at `at`."""
    bpy.ops.mesh.primitive_cone_add(vertices=sides or SIDES, radius1=r, radius2=0, depth=h)
    return _finish(bpy.context.active_object, at, rot, mat, parent, 0, mirror)


def ball(r, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, scale=(1, 1, 1), detail=1, mirror=False):
    """Faceted sphere. scale=(x, y, z) squashes it into an egg/dome."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=r)
    o = bpy.context.active_object
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, at, rot, mat, parent, 0, mirror)


def torus(r, tube, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, mirror=False):
    """Ring lying flat (hole along Z). rot=(90, 0, 0) stands it up facing the front."""
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=tube, major_segments=(SIDES * 2), minor_segments=6)
    return _finish(bpy.context.active_object, at, rot, mat, parent, 0, mirror)


def gem(r, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, scale=(1, 1, 1), mirror=False):
    """Crystal / diamond shape (octahedron)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r)
    o = bpy.context.active_object
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data
    me.clear_geometry()
    vs = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]
    fs = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
    me.from_pydata(vs, [], fs)
    me.update()
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, at, rot, mat, parent, 0, mirror)


def wedge(size, at=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, mirror=False):
    """Ramp/roof prism of size (x, y, z): tall at the back (+Y), sloping down to the front (-Y)."""
    x, y, z = size[0] / 2, size[1] / 2, size[2] / 2
    vs = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, y, z), (x, y, z)]
    fs = [(0, 3, 2, 1), (0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)]
    me = bpy.data.meshes.new('wedge')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('wedge', me)
    bpy.context.collection.objects.link(o)
    return _finish(o, at, rot, mat, parent, 0, mirror)
