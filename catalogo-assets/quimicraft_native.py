"""Read-only bridge from the original QuimiCraft catalogue to the asset browser."""
import re

PREFIX='/catalogo-assets/quimicraft-native/'
SOURCES={'index.html':'index.html','game.js':'js/game.js','catalog.js':'js/catalog.js'}

def once(source,anchor,replacement):
    if source.count(anchor)!=1:
        raise ValueError('QuimiCraft changed: '+anchor[:100])
    return source.replace(anchor,replacement,1)

def script_route(html,name):
    pattern=r'<script src="js/'+name+r'\.js(?:\?[^"]*)?"></script>'
    updated,count=re.subn(pattern,'<script src="'+PREFIX+name+'.js"></script>',html)
    if count!=1:
        raise ValueError(name)
    return updated

def content(root, app, key):
    src=(root/'QuimiCraft'/SOURCES[key]).read_text(encoding='utf-8-sig')
    if key=='index.html':
        src=once(src,'<head>','<head><base href="/QuimiCraft/"><script src="/catalogo-assets/proc-quimicraft-bootstrap.js"></script>')
        src=script_route(script_route(src,'catalog'),'game')
        # No hidden game fields are available to the user or autofill on this page.
        src=once(src,'<body>','<body class="qc-asset-preview">')
        src=once(src,'</head>','<style>body.qc-asset-preview> :not(#catalog):not(script){display:none!important}body.qc-asset-preview #catalog:not(.open){display:none}body.qc-asset-preview .catalog-inspector{margin:auto}body.qc-asset-preview .catalog-inspector-head .close{display:none}</style></head>')
        src=once(src,'</body>','<script src="/catalogo-assets/proc-quimicraft-bridge.js"></script></body>')
    elif key=='catalog.js':
        src=once(src,'function open(button){','function open(button,entry){')
        src=once(src,'render();search.focus();','if(entry)openDetail(entry,button);else {render();search.focus();}')
        src=once(src,'return {open,close};','return {open,close,thumbnail:entry=>thumbnail(entry)||entry.fallback?.()};')
    else:
        src=once(src,'idb:globalThis.indexedDB','idb:undefined')
        start='conclave.wire();transformations.wire();'
        # Keep native catalogue factories and bindings, but never start the game loop or write saves.
        if src.count(start)!=1 or not src.rstrip().endswith('});requestAnimationFrame(animate);'):
            raise ValueError('QuimiCraft game initialization changed')
        src=src[:src.index(start)]+'''
globalThis.qcAssetSource={entries:catalogEntries,catalog};
'''
    return src.encode('utf-8')
