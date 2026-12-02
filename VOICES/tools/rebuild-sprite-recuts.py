"""Export the requested sprites from the original sheets (requires Pillow)."""

import json
from collections import defaultdict
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter


ROOT = Path(__file__).resolve().parents[1]


def read_game_data(file, key):
    source = (ROOT / 'js' / file).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(source.split(f'window.V.{key}=', 1)[1].lstrip())[0]


def repair_chita():
    atlas_path = ROOT / 'assets/optimized/tilesets/voices-cultural-pack.webp'
    with Image.open(atlas_path) as source:
        atlas = source.convert('RGBA')
    updated = False
    for tile_file in sorted((ROOT / 'assets/tilesets/voices-cultural-items').glob('0[89]*chita-*.png')):
        index = int(tile_file.name[:3])
        x, y = index % 8 * 32, index // 8 * 32
        with Image.open(tile_file) as source:
            sprite = source.convert('RGBA')
        original = sprite.copy()
        for sy in range(32):
            for sx in range(32):
                if original.getpixel((sx, sy)) != (255, 255, 255, 25):
                    continue
                # The highlight overwrote its base instead of blending with it.
                # Each textile repeats the design every six pixels across the fold.
                pattern = original.getpixel((sx + 6, sy))
                if pattern[3] != 255:
                    raise ValueError(f'Incomplete pattern in {tile_file.name}')
                shaded = tuple(round((230 * value + 25 * 255) / 255) for value in pattern[:3])
                sprite.putpixel((sx, sy), (*shaded, 255))
        if sprite.tobytes() != original.tobytes():
            sprite.save(tile_file)
        if sprite.tobytes() != atlas.crop((x, y, x + 32, y + 32)).tobytes():
            atlas.paste(sprite, (x, y))
            updated = True
    if updated:
        atlas.save(atlas_path, 'WEBP', lossless=True, exact=True)


def silhouettes(image):
    width, height = image.size
    unvisited = bytearray(pixel >= 16 for pixel in image.getchannel('A').tobytes())
    for start in range(len(unvisited)):
        if not unvisited[start]:
            continue
        unvisited[start] = 0
        connected = [start]
        for pixel in connected:
            y, x = divmod(pixel, width)
            for ny in range(max(0, y - 1), min(height, y + 2)):
                for nx in range(max(0, x - 1), min(width, x + 2)):
                    neighbor = ny * width + nx
                    if unvisited[neighbor]:
                        unvisited[neighbor] = 0
                        connected.append(neighbor)
        if len(connected) > 12:
            yield [divmod(pixel, width) for pixel in connected]


def export_sprite(image, components, target, output):
    x, y, width, height = target
    def overlap(component):
        return sum(x <= px < x + width and y <= py < y + height for py, px in component)

    # The object contributes the most opaque pixels inside its authored bounds.
    # Follow its silhouette past that rectangle to recover overhanging details.
    shape = max(components, key=overlap)
    if not overlap(shape):
        raise ValueError(f'No silhouette found for {output}')
    mask = Image.new('L', image.size)
    pixels = mask.load()
    for py, px in shape:
        pixels[px, py] = 255
    alpha = ImageChops.multiply(image.getchannel('A'), mask.filter(ImageFilter.MaxFilter(3)))
    bounds = alpha.getbbox()
    sprite = image.crop(bounds)
    sprite.putalpha(alpha.crop(bounds))
    target_file = ROOT / output
    target_file.parent.mkdir(parents=True, exist_ok=True)
    sprite.save(target_file, 'WEBP', lossless=True)


def main():
    collections = read_game_data('terreiros-collection-data.js', 'TerreirosCollectionData')['groups']
    community = read_game_data('community-furniture-data.js', 'CommunityFurnitureData')
    metadata = {'props': {}, 'dishes': {}}
    by_atlas = defaultdict(list)

    for group, indices in {'umbanda': [6, 7, 13, 16], 'candomble': [17, 19, 23], 'botica': [6, 9, 11]}.items():
        atlas = collections[group]
        frames = metadata['props'][atlas['key']] = {}
        for index in indices:
            name = atlas['items'][index]['id'].removeprefix('expansion-')
            frames[index] = f'assets/community/recuts/{name}.webp'
            by_atlas[(atlas['path'], None)].append((atlas['bounds'][index], frames[index]))

    apartments = community['sheets']['apartments']
    frames = metadata['props']['community-apartments'] = {}
    for index in [2, 17, 19]:
        name = community['apartments'][index]['id']
        frames[index] = f'assets/community/recuts/{name}.webp'
        by_atlas[(apartments['path'], None)].append((apartments['bounds'][index], frames[index]))

    dishes = read_game_data('cooking-crops.js', 'CookingCrops')['dishes']
    width = dishes['width'] // dishes['cols']
    height = dishes['height'] // dishes['rows']
    # Plates in the bottom row touch. These limits follow the gap between rims
    # and keep the parts of the plates that extend outside their nominal cells.
    dish_limits = {12: (0, 411, 198, dishes['height']),
                   15: (582, 411, dishes['width'], dishes['height'])}
    for index, name in {10: 'amagwinya', 12: 'bobotie', 15: 'calulu-com-funge'}.items():
        asset = metadata['dishes'][index] = f'assets/cooking/recuts/{name}.webp'
        limit = dish_limits.get(index)
        cell = (0, 0, limit[2] - limit[0], limit[3] - limit[1]) if limit else (
            index % dishes['cols'] * width, index // dishes['cols'] * height, width, height)
        by_atlas[('assets/cooking/dishes.webp', limit)].append((cell, asset))

    for (atlas, limit), entries in by_atlas.items():
        with Image.open(ROOT / atlas) as source:
            image = (source.crop(limit) if limit else source).convert('RGBA')
        components = list(silhouettes(image))
        for target, output in entries:
            export_sprite(image, components, target, output)

    index = json.dumps(metadata, ensure_ascii=False, indent=2)
    (ROOT / 'js/asset-recuts-data.js').write_text(
        f'/* Generated by tools/rebuild-sprite-recuts.py. */\nwindow.VoicesSpriteRecuts = {index};\n',
        encoding='utf-8', newline='\n')
    repair_chita()


if __name__ == '__main__':
    main()
