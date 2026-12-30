/* Hotel Alchy — plantas dos quatro lugares.
   Giro 0 olha para +z (baixo da tela), 1 para +x, 2 para -z, 3 para -x. */
(function () {
  'use strict';
  const HA = window.HA, PI = Math.PI;
  const planta = (mapa, pre, fn) => {
    const L = []; let n = 0; const poe = (id, x, z, g, op) => { L.push(Object.assign({ id: pre + n++, blueprintId: id, x, z, rotation: (g || 0) * PI / 2, mapId: mapa }, op)); };
    const area = (id, x0, z0, x1, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = L.findIndex(p => p._p && p.x === x && p.z === z); if (i >= 0) L[i].blueprintId = id; else { poe(id, x, z); L[L.length - 1]._p = 1; } } };
    const muro = (x0, z0, x1, z1, g, troca) => { const dx = Math.sign(x1 - x0), dz = Math.sign(z1 - z0); let x = x0, z = z0; for (; ;) { if (!L.some(p => p._m && p.x === x && p.z === z)) { poe((troca && troca[(dx ? x : z)]) || 'wall', x, z, g); L[L.length - 1]._m = 1; } if (x === x1 && z === z1) break; x += dx; z += dz; } };
    fn(poe, area, muro); for (const p of L) { delete p._p; delete p._m; } return L;
  };
  const V = 'wall_window', D = 'wall_door';

  HA.PLANTAS = {
    house: () => planta('house', 'n_', (p, area, muro) => {
      area('floor_wood', -10, -10, 7, 9); area('floor_tile', -10, -10, -6, -6); area('floor_tile', -2, -10, 7, -2); area('grass_floor', 8, -10, 17, 9); area('grass_floor', -10, 10, 17, 12); area('stone_path', -1, 10, 1, 12); area('stone_path', 2, 11, 12, 11); area('stone_path', 12, -4, 12, 10); area('dirt_floor', 14, 1, 16, 4);
      muro(-10, -10, 7, -10, 0, { '-8': V, '-4': V, 5: V }); muro(-10, 9, 7, 9, 2, { 0: D, '-7': V, 4: V, '-3': V }); muro(-10, -9, -10, 8, 1, { '-7': V, 1: V, 4: V, '-1': V }); muro(7, -9, 7, 8, 3, { '-6': V, 2: V, 6: V, 0: D });
      muro(-6, -9, -6, -6, 3); muro(-9, -6, -7, -6, 2, { '-7': D }); muro(-4, 2, -4, 8, 3); muro(-9, 2, -5, 2, 0, { '-5': D }); muro(-2, -9, -2, -2, 1); muro(-1, -2, 6, -2, 2, { 0: D });
      /* banheiro */ p('shower_cabin', -9, -9, 0); p('toilet', -7, -9, 0); p('sink', -9, -7, 1);
      /* cozinha */ p('refrigerator', -9, -5, 1); p('kitchen_counter', -9, -4, 1); p('stove', -9, -3, 1); p('kitchen_counter', -9, -2, 1); p('kitchen_counter', -9, -1, 1); p('wall_cabinet', -10, -4, 1); p('wall_cabinet', -10, -2, 1); p('table', -6, -3, 0); p('stool', -6, -4, 0); p('stool', -6, -2, 2); p('stool', -5, -3, 3); p('potted_fern', -9, 1, 1);
      /* corredor */ p('water_cooler', -5, -9, 0); p('painting', -5, -10, 0, { variante: 3 }); p('luminaria_pe', -3, -9, 0);
      /* quarto */ p('bed', -8.5, 5.5, 1); p('nightstand', -9, 4, 1); p('nightstand', -9, 7, 1); p('desk_lamp', -9, 4, 1); p('painting', -10, 6, 1, { variante: 0 }); p('wardrobe', -7, 3, 0); p('desk_office', -6, 8, 2); p('laptop', -6.2, 8, 2); p('office_chair', -6, 7, 0); p('rug', -6.6, 5.4, 1);
      /* laboratório */ p('fume_hood', -1, -9, 0); p('lab_bench', 1, -9, 0); p('lab_bench', 3, -9, 0); p('cabinet', 5, -9, 0); p('burner', .4, -9, 0); p('beaker', 1, -9, 0); p('flask', 1.6, -9, 0); p('centrifuge', 2.6, -9, 0); p('oscilloscope', 3.4, -9, 0); p('poster_periodic', 1, -10, 0); p('whiteboard', 3, -10, 0);
      p('lab_bench', 2, -5.5, 0); p('beaker', 1.4, -5.5, 0); p('scale', 2, -5.5, 0); p('microscope_advanced', 2.6, -5.5, 0); p('lab_stool', 1.4, -4.5, 2); p('lab_stool', 2.6, -4.5, 2); p('alambique', 6, -8, 3); p('safety_shower', 6, -4, 3);
      /* saguão */ p('lareira', 3, -1, 0); p('rug', 3, 1.5, 0); p('sofa', 3, 3, 2); p('coffee_table', 3, 1.4, 0); p('poltrona', 1, 1.2, 1); p('poltrona', 5, 1.2, 3); p('bookshelf', 6, -1, 0); p('gramofone', 1, -1, 0); p('piano', -3, 4, 1); p('stool', -2.5, 4, 3); p('recepcao', 4, 6, 0); p('office_plant', 6, 8, 0); p('coat_rack', -3, 8, 0); p('potted_fern', 2, 8, 0); p('luminaria_pe', -3, 6.5, 0); p('globo', -3, 1, 0);
      p('letreiro', 0, 9, 0);
      /* jardim */ p('street_lamp', -2.5, 11, 0); p('street_lamp', 3, 12, 0); p('bush', -4, 12, 0); p('bush', -6, 12, 0); p('tree_large', -9, 12, 0); p('tree_pine', 16, 11, 0); p('tree_large', 16, -8, 0); p('tree_pine', 10, -9, 0); p('tree_large', 9, 7, 0); p('bush', 9, -4, 0); p('bush', 9, -6, 0); p('swing_set', 15, -4, 3); p('park_bench', 10, 3, 1); p('street_lamp', 11, 6, 0); p('street_lamp', 11, -2, 0); for (let i = 0; i < 6; i++) p(i % 2 ? 'flower_yellow' : 'flower_red', 14 + i % 3, 1 + (i >> 1), 0); p('fountain', 15, 8, 0);
    }),
    park: () => planta('park', 'p2_', (p, area) => {
      area('grass_floor', -9, -9, 9, 9); area('stone_path', -9, 0, 9, 0); area('stone_path', 0, -9, 0, 9); area('stone_path', -2, -2, 2, 2); area('sand_floor', 4, -7, 7, -4); area('dirt_floor', -7, 5, -5, 7);
      p('fountain', 0, 0, 0); for (const [x, z, g] of [[-2.6, -1.6, 1], [2.6, 1.6, 3], [-2.6, 1.6, 1], [2.6, -1.6, 3]]) p('park_bench', x, z, g); for (const [x, z] of [[-1.2, -4], [1.2, 4], [-5, 1], [5, -1], [-1.2, 7], [1.2, -7]]) p('street_lamp', x, z, 0);
      for (const [x, z] of [[-7, -7], [-4, -8], [7, 6], [8, 3], [-8, 3], [3, 8]]) p('tree_large', x, z, 0); for (const [x, z] of [[-8, -4], [-5, -5], [8, 8], [5, 8], [-8, 8], [8, -8]]) p('tree_pine', x, z, 0); for (const [x, z] of [[-3, -5], [-3, 5], [6, 2], [-6, -2]]) p('bush', x, z, 0);
      p('swing_set', 5.5, -5, 0); p('sandbox', 5, -7.6, 0); p('picnic_table', -5.5, 3.2, 0); p('hotdog_cart', 3.6, 4.4, 2); p('park_bin', -3, 3, 0); p('park_bin', 3, -3, 0); let i = 0; for (let z = 5; z <= 7; z++) for (let x = -7; x <= -5; x++) p(i++ % 2 ? 'flower_yellow' : 'flower_red', x, z, 0); p('flower_red', -2, -3, 0); p('flower_yellow', 2, 3, 0);
    }),
    central_lab: () => planta('central_lab', 'cl2_', (p, area, muro) => {
      area('floor_tile', -10, -9, 10, 8); area('floor_concrete', -3, -6, 3, -1); area('floor_hazard', -2, -7, 2, -7); muro(-10, -9, 10, -9, 0, { '-7': V, '-4': V, 4: V }); muro(-10, -8, -10, 8, 1, { '-3': V, 3: V }); muro(10, -8, 10, 8, 3, { '-3': V, 3: V }); muro(-9, 8, 9, 8, 2, { 0: D, '-5': V, 5: V });
      p('nuclear_reactor', 0, -4, 0); p('robotic_arm', -3, -7, 0); p('laser_system', 3.4, -7.4, 0); p('supercomputer', 0, -8, 0); p('containment_chamber', -5, -8, 0); p('bio_capsule', 5.4, -8, 0); p('server_rack_large', -9, -6, 1); p('server_rack_large', -9, -5, 1); p('server_rack', -9, -4, 1); p('autoclave', 9, -7, 3); p('incubator', 9, -5.5, 3); p('fume_hood', 9, -4, 3); p('fume_hood', 9, -3, 3); p('cabinet', 9, -1.5, 3); p('chemical_barrel', -9, -8, 0); p('chemical_barrel', -8.2, -8, 0); p('gas_cylinder', 8.8, -8.3, 0);
      const b = (x, z, itens) => { p('lab_bench', x, z, 0); itens.forEach((id, i) => p(id, x + (itens.length === 1 ? 0 : -.6 + i * 1.2 / (itens.length - 1)), z, 0)); p('lab_stool', x, z + 1, 2); };
      b(-6, 0, ['beaker', 'burner', 'flask']); b(-3.5, 0, ['ph_meter', 'scale']); b(3.5, 0, ['centrifuge', 'pcr_machine']); b(6, 0, ['magnetic_stirrer', 'hot_plate']); b(-6, 3.4, ['burette', 'volumetric_flask', 'condenser']); b(-3.5, 3.4, ['microscope_advanced', 'test_tube_rack']); b(3.5, 3.4, ['spectrophotometer', 'pipette']); b(6, 3.4, ['separatory_funnel', 'mortar_pestle', 'beaker']);
      p('whiteboard_large', 7, -9, 0); p('poster_periodic', -2, -9, 0); p('poster_safety', 2, -9, 0); p('first_aid', -10, 0, 1); p('extinguisher', -10, 1, 1); p('safety_shower', -9, 2, 1); p('clock', -10, -1, 1); p('office_plant', -9, 7, 0); p('office_plant', 9, 7, 0); p('sofa', -9, 5, 1); p('vending_drinks', 9, 4, 3); p('vending_snacks', 9, 5, 3); p('water_cooler', 9, 2.5, 3); p('npc_scientist', 0, 1.6, 0);
    }),
    petshop: () => planta('petshop', 'ps2_', (p, area, muro) => {
      area('floor_wood', -6, -5, 5, 5); area('grass_floor', -6, 6, 5, 7); area('stone_path', -1, 6, 1, 7); muro(-6, -5, 5, -5, 0, { '-3': V, 2: V }); muro(-6, -4, -6, 5, 1, { 0: V }); muro(5, -4, 5, 5, 3, { '-1': V, 3: V }); muro(-5, 5, 4, 5, 2, { 0: D, '-3': V, 3: V });
      p('recepcao', -3.4, -2.6, 0); p('npc_petshop', -3.4, -3.6, 0); p('bookshelf', -5, -4, 0); p('pet_tree', 3.6, -3.4, 0); p('pet_tree', -5, 3.4, 0); p('pet_bed', 3.6, 0, 0); p('pet_bed', 1.8, -3.6, 0); p('pet_bowl', 2.6, .4, 0); p('pet_bowl', .6, -3.6, 0); p('rug', 1, .8, 0); p('poltrona', -5, 1, 1); p('potted_fern', 4, 4, 0); p('painting', -5, -5, 0, { variante: 2 }); p('luminaria_pe', 4.1, -4, 0);
      p('pet_cat_orange', 1.4, -1.6, 0); p('pet_cat_black', 2.6, 2.4, 3); p('pet_dog_gold', -1.4, 1.2, 1); p('pet_owl_brown', -.6, -3.2, 0); p('pet_mouse_white', 2.8, -1.2, 0); p('pet_sloth_standard', -2.4, 3, 0);
    })
  };
  HA.ENTRADA = { house: [0, 6.6], park: [0, 4], central_lab: [0, 6], petshop: [0, 3.4] };
})();
