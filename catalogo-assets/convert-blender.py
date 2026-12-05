"""This fixed script runs inside Blender, with Python autorun disabled."""
import bpy
from pathlib import Path
import sys

src,dst,root=map(Path,sys.argv[(sys.argv.index("--")+1):])
suffix=src.suffix.lower()
PRIVATE={"album-familia","album-world-stars","album-world-stars-android","silvinho","timbo-speaker","supabase"}
def allowed(raw,library=None):
    if not raw:return True
    p=Path(bpy.path.abspath(raw,library=library))
    if not p.is_absolute():
        p=src.parent/p
    try:
        rel=p.resolve().relative_to(root)
        return not any(x.startswith(".") or x.casefold() in PRIVATE for x in rel.parts)
    except (OSError,ValueError,RuntimeError):
        return False

textures={".png",".jpg",".jpeg",".webp",".tga",".bmp",".tif",".tiff"}
def nearest_fbx_texture(raw):
    # Vendors sometimes store the authoring PC path (and JPGs later replaced with WebPs).
    name=raw.replace(chr(92),"/").rsplit("/",1)[-1]
    stem=Path(name).stem.casefold()
    for directory in (src.parent,src.with_suffix(".fbm"),src.parent/"textures",src.parent/"Textures"):
        if not directory.is_dir() or not allowed(str(directory)): continue
        matches=sorted((x for x in directory.iterdir() if x.is_file() and x.suffix.lower() in textures and x.stem.casefold()==stem and allowed(str(x))),
                       key=lambda x:(x.name.casefold()!=name.casefold(),x.name.casefold()))
        if matches:return matches[0]
    return None

if suffix==".blend":
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
elif suffix==".fbx":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    from bpy_extras import image_utils
    original_load=image_utils.load_image
    def restricted_load(raw, *args, **kwargs):
        local=nearest_fbx_texture(raw)
        if local:
            return original_load(str(local),recursive=False,place_holder=True)
        # Give the importer an unloaded in-memory placeholder so it can pack embedded bytes.
        img=bpy.data.images.new("Prévia sem textura externa",1,1)
        img.filepath=str(src.parent/"__catalogo_missing_texture__")
        return img
    image_utils.load_image=restricted_load
    try:
        bpy.ops.import_scene.fbx(filepath=str(src),use_image_search=False)
    finally:
        image_utils.load_image=original_load
elif suffix in {".glb",".gltf"}:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(src))
else:
    raise ValueError("Formato de origem não aceito")

for lib in bpy.data.libraries:
    if not allowed(lib.filepath,lib.parent):
        raise ValueError("CATALOGO:EXTERNAL — biblioteca vinculada")
if suffix==".blend":
    for ref in bpy.utils.blend_paths(absolute=True,packed=False,local=False):
        if not allowed(ref):
            raise ValueError("CATALOGO:EXTERNAL — recurso referenciado")

for img in list(bpy.data.images):
    if img.source not in {"FILE","SEQUENCE","MOVIE","TILED"} or img.packed_file:continue
    raw=img.filepath
    if suffix==".fbx":
        local=nearest_fbx_texture(raw)
        if local:
            img.filepath=str(local);img.reload()
        elif not raw or not allowed(raw,img.library) or not Path(bpy.path.abspath(raw,library=img.library)).is_file():
            # Missing or author-machine paths cannot contribute data to the temporary preview.
            bpy.data.images.remove(img,do_unlink=True)
    elif not allowed(raw,img.library):
        raise ValueError("CATALOGO:EXTERNAL — imagem vinculada")

if not bpy.context.scene or not any(o.type in {"MESH","CURVE","SURFACE","FONT","META","CURVES"} and not o.hide_render for o in bpy.context.scene.objects):
    raise ValueError("CATALOGO:EMPTY — nenhuma geometria")
options=dict(filepath=str(dst),export_format="GLB",export_animations=True,export_cameras=False,export_lights=False,
             use_visible=True,use_active_scene=True,export_animation_mode="ACTIONS")
allowed_keys=set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
result=bpy.ops.export_scene.gltf(**{k:v for k,v in options.items() if k in allowed_keys})
if "FINISHED" not in result:
    raise RuntimeError("A exportação GLB não foi concluída")
