// Desenha as superfícies fora da linha principal, enquanto o menu está aberto.
import { TextureForge } from "./TextureForge.js";

let forge = null;
self.onmessage = ({ data }) => {
    const { key, kind, variant, checker, relief, size } = data;
    if (forge?.size !== size) forge = new TextureForge(size);
    const surface = forge.make(kind, variant, { checker, relief });
    const buffers = [surface.color, surface.normal, surface.finish].filter(Boolean).map((view) => view.buffer);
    self.postMessage({ key, surface }, buffers);
};
