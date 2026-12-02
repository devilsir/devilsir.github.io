import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { ProceduralMaterials } from "../world/ProceduralMaterials.js";
import { GRAPHICS_QUALITY } from "../systems/Settings.js";
import { assets } from "./CatalogModels.js";

const normalize = value => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export class AssetCatalog {
    constructor(host, settings, safeMode, onClose) {
        Object.assign(this, { settings, safeMode, onClose });
        this.root = document.createElement("section");
        this.root.id = "asset-catalog";
        this.root.className = "screen hidden";
        this.root.setAttribute("role", "dialog");
        this.root.setAttribute("aria-modal", "true");
        this.root.setAttribute("aria-labelledby", "catalog-title");
        this.root.innerHTML = `
          <div class="catalog-panel">
            <header class="catalog-header">
              <h2 id="catalog-title">Catálogo de assets</h2>
              <button class="ui-button" data-close>Voltar ao menu</button>
            </header>
            <div class="catalog-body">
              <aside class="catalog-index" aria-label="Lista de assets">
                <label for="catalog-filter">Categoria</label>
                <select id="catalog-filter">
                  <option value="">Todas</option><option>Cenário</option><option>Jogador</option>
                  <option>Itens</option><option>Inimigos</option><option>Chefes</option>
                </select>
                <label for="catalog-search">Buscar por nome</label>
                <input type="search" id="catalog-search" autocomplete="off" placeholder="Ex. tocha">
                <div class="catalog-list"></div>
              </aside>
              <article class="catalog-record">
                <div class="catalog-frame">
                  <canvas aria-label="Prévia tridimensional do asset"></canvas>
                  <output class="catalog-status" aria-live="polite" hidden></output>
                </div>
                <div class="catalog-information">
                  <div class="catalog-copy"><h3></h3><p></p></div>
                  <div class="catalog-controls">
                    <label for="catalog-motion">Animação</label>
                    <select id="catalog-motion"></select>
                    <button class="ui-button" data-play>Pausar</button>
                    <button class="ui-button" data-restart>Reiniciar</button>
                    <button class="ui-button" data-turn>Girar</button>
                    <div class="catalog-timeline" hidden>
                      <label for="catalog-seek">Progresso da animação</label>
                      <input id="catalog-seek" type="range" min="0" max="1" step="any" value="0">
                      <output aria-hidden="true"></output>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>`;
        host.append(this.root);
        const get = selector => this.root.querySelector(selector);
        this.canvas = get("canvas");
        this.list = get(".catalog-list");
        this.status = get(".catalog-status");
        this.category = get("#catalog-filter");
        this.search = get("#catalog-search");
        this.motion = get("#catalog-motion");
        this.play = get("[data-play]");
        this.restart = get("[data-restart]");
        this.turn = get("[data-turn]");
        this.timeline = get(".catalog-timeline");
        this.seek = get("#catalog-seek");
        this.timeLabel = this.timeline.querySelector("output");
        this.closeButton = get("[data-close]");
        this.name = get("h3");
        this.description = get(".catalog-copy p");
        this.resize = new ResizeObserver(() => this.resizePreview());
        this.closeButton.onclick = () => this.close();
        this.category.onchange = this.search.oninput = () => this.filter();
        this.motion.onchange = () => this.rewind(true);
        this.restart.onclick = () => this.rewind(false);
        this.play.onclick = () => {
            if (this.ended) {
                this.rewind(false);
                this.playing = true;
            } else this.playing = !this.playing;
            this.controls();
        };
        this.seek.oninput = () => {
            const duration=this.duration();
            if (!duration) return;
            this.playing=false;
            this.elapsed=Math.max(0,Math.min(duration,this.seek.valueAsNumber || 0));
            this.ended=this.elapsed >= duration;
            this.dirty=true;
            this.controls();
        };
        this.turn.onclick = () => { if (this.camera) this.camera.alpha += Math.PI / 4; };
        this.root.addEventListener("keydown", event => {
            if (event.key !== "Tab") return;
            const controls = [...this.root.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled)")];
            const first = controls[0], last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) {
                last?.focus();
                event.preventDefault();
            } else if (!event.shiftKey && document.activeElement === last) {
                first?.focus();
                event.preventDefault();
            }
        });
    }

    open() {
        this.active = true;
        this.reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        this.playing=!this.reduceMotion;
        this.ended=false;
        this.root.classList.remove("hidden");
        this.quality = GRAPHICS_QUALITY[this.safeMode ? "lite" : this.settings.value.performancePreset];
        try {
            this.engine = new Engine(this.canvas, false, { disableWebGL2Support: this.safeMode,
                antialias: false, powerPreference: this.quality.effects < 2 ? "low-power" : "default" });
            this.resize.observe(this.canvas);
            this.resizePreview();
        } catch (error) {
            this.engine?.dispose();
            this.engine = null;
            console.warn("Prévia 3D indisponível.", error);
        }
        this.selected = null;
        this.filter();
        this.closeButton.focus();
    }

    close() {
        if (!this.active) return false;
        this.active = false;
        this.resize.disconnect();
        this.scene?.dispose();
        this.engine?.dispose();
        this.scene = this.engine = this.camera = this.rig = null;
        this.root.classList.add("hidden");
        this.onClose();
        return true;
    }

    resizePreview() {
        const pixels = this.canvas.clientWidth * this.canvas.clientHeight;
        if (!this.engine || !pixels) return;
        this.engine.setHardwareScalingLevel(Math.max(this.quality.minScale, Math.sqrt(pixels / this.quality.maxPixels)));
        this.engine.resize();
    }

    filter() {
        const query = normalize(this.search.value.trim());
        const match = assets.filter(asset => (!this.category.value || asset.category === this.category.value)
            && (!query || normalize(asset.name + " " + asset.description).includes(query)));
        this.list.replaceChildren(...match.map(asset => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "catalog-entry";
            button.dataset.asset = asset.id;
            button.textContent = asset.name;
            button.onclick = () => this.select(asset);
            return button;
        }));
        if (!match.includes(this.selected)) this.select(match[0]);
        else this.markSelected();
        if (!match.length) this.list.textContent = "Nenhum asset encontrado.";
    }

    markSelected() {
        for (const button of this.list.querySelectorAll("button"))
            button.setAttribute("aria-pressed", String(button.dataset.asset === this.selected?.id));
    }

    select(asset) {
        this.selected=asset;
        this.markSelected();
        if (this.ended && !this.reduceMotion) this.playing=true;
        this.ended=false;
        this.elapsed=0;
        this.dirty=true;
        this.name.textContent = asset?.name ?? "";
        this.description.textContent = asset?.description ?? "";
        this.motion.replaceChildren(...(asset?.clips ?? []).map(name => new Option(name)));
        this.scene?.dispose();
        this.scene = this.camera = this.rig = null;
        let issue = "";
        if (!asset) issue = "Ajuste a busca para selecionar um asset.";
        else if (!this.engine) issue = "Prévia 3D indisponível neste navegador.";
        else {
            try {
                this.mount(asset);
            } catch (error) {
                this.scene?.dispose();
                this.scene = this.camera = this.rig = null;
                console.warn("Prévia indisponível", asset.id, error);
                issue = "Não foi possível montar este modelo.";
            }
        }
        this.status.hidden = !issue;
        this.status.textContent = issue;
        this.controls();
    }

    mount(asset) {
        const scene = this.scene = new Scene(this.engine);
        scene.clearColor = new Color4(0.032, 0.027, 0.034, 1);
        const materials = new ProceduralMaterials(scene, this.quality.textureSize);
        const { height, front } = asset;
        const camera = this.camera = new ArcRotateCamera("catalog-camera", front * 1.30, 1.35,
            height * (this.canvas.clientWidth < 480 ? 2.32 : 2.05), new Vector3(0, height * 0.49, 0), scene);
        camera.minZ = 0.042;
        camera.lowerRadiusLimit = height * 1.22;
        camera.upperRadiusLimit = height * 3.6;
        camera.upperBetaLimit = 1.57;
        camera.wheelPrecision = 125 / height;
        camera.attachControl(this.canvas, true);
        const fill = new HemisphericLight("catalog-fill", new Vector3(0, 1, 0), scene);
        fill.intensity = 0.47;
        fill.groundColor = new Color3(0.25, 0.28, 0.33);
        const key = new DirectionalLight("catalog-key", new Vector3(0.35, -0.8, -front * 0.7), scene);
        key.diffuse = new Color3(0.98, 0.87, 0.76);
        key.intensity = 1.36;
        const rim = new DirectionalLight("catalog-rim", new Vector3(-0.8, -0.17, front * 0.45), scene);
        rim.diffuse = new Color3(0.59, 0.68, 0.83);
        rim.intensity = 0.63;
        const pedestal = MeshBuilder.CreateCylinder("catalog-base",
            { height: height * 0.055, diameter: height * 1.06, tessellation: 24 }, scene);
        pedestal.position.y = -height * 0.029;
        pedestal.material = materials.solid("catalog-plinth", new Color3(0.125, 0.121, 0.13), 0.82);
        this.rig = asset.build(scene,materials,{reduceMotion:this.reduceMotion});
        // Apply frame zero even when reduced motion starts the preview paused.
        this.rig.pose?.(0, this.motion.value);
        // Inventory maquettes and wall fixtures are built on different design
        // baselines. Fit their display to the actual bounds, not an arbitrary
        // floor at y=0; the Coletar clip can still lift off its base.
        if (asset.id !== "torch-model" && (asset.category === "Itens" || !asset.clips.length || this.rig.fitOnBase)) {
            const meshes = scene.meshes.filter(mesh => mesh !== pedestal && mesh.isEnabled()
                && mesh.isVisible && mesh.visibility > 0 && mesh.getTotalVertices() > 0
                && !mesh.name.includes("contact-shadow"));
            if (meshes.length) {
                const min = new Vector3(Infinity, Infinity, Infinity);
                const max = new Vector3(-Infinity, -Infinity, -Infinity);
                for (const mesh of meshes) {
                    mesh.computeWorldMatrix(true);
                    const box = mesh.getBoundingInfo().boundingBox;
                    min.minimizeInPlace(box.minimumWorld);
                    max.maximizeInPlace(box.maximumWorld);
                }
                const center = min.add(max).scale(.5);
                const size = max.subtract(min);
                if (Number.isFinite(size.length())) {
                    const stage = Math.max(size.y, size.x * .72, size.z * .72, .2);
                    // Move the subject and its plinth together; wide shelf
                    // pieces still fit with some breathing room on small screens.
                    camera.setTarget(center);
                    camera.radius = stage * (this.canvas.clientWidth < 480 ? 2.35 : 2.05);
                    camera.lowerRadiusLimit = stage * .86;
                    camera.upperRadiusLimit = stage * 4.2;
                    camera.wheelPrecision = 105 / stage;
                    pedestal.position.set(center.x, min.y - height * .028 - .003, center.z);
                }
            }
        }
        const {cameraTargetX,cameraTargetZ}=this.rig;
        if(Number.isFinite(cameraTargetX)||Number.isFinite(cameraTargetZ)){
            const target=camera.target.clone();
            if(Number.isFinite(cameraTargetX))target.x+=cameraTargetX;
            if(Number.isFinite(cameraTargetZ))target.z+=cameraTargetZ;
            camera.setTarget(target);
        }
        if (Number.isFinite(this.rig.cameraRadiusScale)) camera.radius*=this.rig.cameraRadiusScale;
        if (Number.isFinite(this.rig.cameraAlpha)) camera.alpha=this.rig.cameraAlpha;
        if (Number.isFinite(this.rig.cameraBeta)) {
            camera.upperBetaLimit=Math.max(camera.upperBetaLimit,2.4);
            camera.beta=this.rig.cameraBeta;
        }
        if (this.rig.hideBase) pedestal.setEnabled(false);
        if (this.rig.lightUnderside) {
            const bounce=new DirectionalLight("catalog-underside",new Vector3(.18,1,.25),scene);
            bounce.intensity=.82;
            bounce.diffuse=new Color3(.87,.87,.92);
        }
    }

    duration() {
        const t=this.rig?.duration?.(this.motion.value) ?? 0;
        return Number.isFinite(t) && t>0 ? t : 0;
    }

    rewind(resumeIfEnded) {
        if (resumeIfEnded && this.ended && !this.reduceMotion) this.playing=true;
        this.ended=false;
        this.elapsed=0;
        this.rig?.reset?.();
        this.dirty=true;
        this.controls();
    }

    syncTimeline(duration) {
        if (!duration) return;
        this.seek.value=String(this.elapsed);
        const format=(s)=>s.toFixed(1).replace(".",",");
        const current=format(this.elapsed)+" s";
        const total=format(duration)+" s";
        const value=current+" / "+total;
        if (this.timeLabel.value!==value) {
            this.timeLabel.value=value;
            this.seek.setAttribute("aria-valuetext",current+" de "+total);
        }
    }

    controls() {
        const animated=Boolean(this.rig?.pose && this.selected?.clips.length);
        this.motion.disabled=this.play.disabled=this.restart.disabled=!animated;
        this.turn.disabled=!this.camera;
        this.play.textContent=this.playing?"Pausar":"Reproduzir";
        const duration=this.duration();
        this.timeline.hidden=!duration;
        this.seek.disabled=!duration;
        if(duration) {
            this.seek.max=String(duration);
            this.syncTimeline(duration);
        }
    }

    render(dt) {
        if (!this.scene || !this.rig) return;
        const clip=this.motion.value;
        const duration=this.duration();
        if (this.playing && clip) this.elapsed+=dt;
        const reachedEnd=Boolean(this.playing && duration && this.elapsed>=duration);
        if (reachedEnd) this.elapsed=duration;
        if (clip && (this.playing || this.dirty)) this.rig.pose?.(this.elapsed,clip);
        if (reachedEnd) {
            this.ended=true;
            this.playing=false;
            this.controls();
        } else if(this.playing || this.dirty) this.syncTimeline(duration);
        this.dirty=false;
        this.scene.render();
    }
}
