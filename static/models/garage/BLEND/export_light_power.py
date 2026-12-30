import bpy
import json
import os


def fcurves(id_block):
    anim = id_block.animation_data
    if anim is None or anim.action is None:
        return []

    slot = getattr(anim, "action_slot", None)
    layers = getattr(anim.action, "layers", None)
    if layers and slot is not None:
        curves = []
        for layer in layers:
            for strip in layer.strips:
                if not hasattr(strip, "channelbag"):
                    continue
                bag = strip.channelbag(slot)
                if bag is not None:
                    curves.extend(bag.fcurves)
        return curves

    return list(anim.action.fcurves)


def keys(id_block, data_path):
    for curve in fcurves(id_block):
        if curve.data_path == data_path and curve.array_index == 0:
            return [[kp.co[0], kp.co[1]] for kp in curve.keyframe_points]
    return []


def ceiling_name(obj):
    current = obj.parent
    while current is not None:
        if current.name.startswith("Ceilinglight_"):
            return current.name
        current = current.parent
    return None


lights = []
for obj in bpy.data.objects:
    if obj.type != "LIGHT" or obj.data.type != "AREA":
        continue
    power = keys(obj.data, "energy") or keys(obj, "data.energy") or keys(obj, "energy")
    lights.append({
        "name": obj.name,
        "parent": ceiling_name(obj),
        "fps": bpy.context.scene.render.fps,
        "power": obj.data.energy,
        "keys": power,
    })

out = os.path.normpath(os.path.join(os.path.dirname(bpy.data.filepath), "..", "gltf_action", "lights.json"))
with open(out, "w", encoding="utf-8") as file:
    json.dump(lights, file, indent=2)
print(len(lights), "lights ->", out)
