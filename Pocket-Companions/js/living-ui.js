import {
  CONDITIONS, INGREDIENTS, RECIPES, GROOMING, SKILL_PATHS, WALK_LOCATIONS, SECRETS, EVENTS, DREAMS, SHAMPOOS
} from './living-systems.js';
import { PETS, ROOMS } from './config.js';
import { getLanguage, translate } from './i18n.js';
import { todayKey } from './utils.js';
import { speciesForPet } from './simulation/species-behaviors.js';
import { eventLabel, responseLabel } from './simulation/events.js';
import { icon } from './ui/icons.js';
import { esc, make, tr } from './ui/pages.js';

const L = (en, pt) => tr(pt, en);
const loc = (value) => typeof value === 'string' ? value : (getLanguage() === 'en' ? value?.en : value?.pt) || value?.en || '';
const meter = (value) => `<i class="meter"><b style="width:${Math.max(0, Math.min(100, value))}%"></b></i>`;

// Conteúdo das páginas de vida do pet. Quem decide em qual painel cada uma mora é o app.js.
export class LivingUI {
  constructor({ systems, store, scene, toast, showDialogue, playSound, refreshMain, openGame, navigate, openTool, leaveSheet, transition }) {
    Object.assign(this, { systems, store, scene, toast, showDialogue, playSound, refreshMain, openGame, navigate, openTool, leaveSheet, transition });
    this.tab = 'overview';
    this.container = null;
    this.dreamScore = 0;
    this.memoryLimit = 12;
    this.activityBusy = false;
    this.diagnosing = false;
  }

  render(container, tab) {
    this.container = container;
    this.tab = tab;
    this.systems.ensure();
    container.innerHTML = '';
    container.dataset.lifeFeature = tab;
    this[`render_${tab}`](container);
  }

  isShowing(tab = this.tab) {
    return Boolean(this.container?.isConnected && !this.container.closest('[hidden]') && this.container.dataset.lifeFeature === tab);
  }

  open(tab) {
    if (tab === this.tab) this.refresh();
    else this.navigate(tab);
  }

  refresh(message = null) {
    if (message) this.toast(message);
    this.store.persist();
    this.refreshMain?.();
    if (!this.isShowing()) return;
    const top = this.container.scrollTop;
    this.render(this.container, this.tab);
    this.container.scrollTop = top;
  }

  // ---------- peças ----------
  title(root, text) { root.append(make('h3', 'section-title', esc(text))); }
  note(root, text) { root.append(make('p', 'note', esc(text))); }

  button(label, onClick, { primary = false, disabled = false } = {}) {
    const item = make('button', `button button-small ${primary ? 'button-primary' : ''}`, esc(label));
    item.disabled = disabled;
    item.addEventListener('click', onClick);
    return item;
  }

  line(root, { title, note = '', value = null, symbol = '', action = null, extra = null, done = false }) {
    const row = make('div', `line ${done ? 'is-done' : ''}`, `${symbol ? icon(symbol) : ''}<span class="line-text"><strong>${esc(title)}</strong>${note ? `<small>${esc(note)}</small>` : ''}${value === null ? '' : meter(value)}</span>`);
    if (extra) row.append(extra);
    if (action) row.append(action);
    root.append(row);
    return row;
  }

  list(root) { const list = make('div', 'line-list'); root.append(list); return list; }

  select(name, options, value, onChange, label) {
    const field = make('label', 'field', `<span>${esc(label)}</span>`);
    const select = document.createElement('select');
    select.name = name;
    options.forEach(([id, text]) => select.append(new Option(text, id)));
    select.value = value;
    select.addEventListener('change', () => onChange(select.value));
    field.append(select);
    return field;
  }

  details(root, label, fill) {
    const block = make('details', 'fine-tune', `<summary>${esc(label)}</summary>`);
    fill(block);
    root.append(block);
  }

  updateLiveData() {
    if (!this.isShowing()) return;
    const { state } = this.systems;
    const values = { emotion: this.systems.emotionLabel(), hydration: `${Math.round(state.hydration)}%`, skillPoints: String(state.skills.points) };
    this.container.querySelectorAll('[data-live]').forEach((element) => {
      const value = values[element.dataset.live];
      if (value !== undefined && element.textContent !== value) element.textContent = value;
    });
  }

  // ---------- vida ----------
  render_overview(root) {
    const slot = this.store.active;
    const { state } = this.systems;
    const summary = this.systems.profileSummary();
    const pet = PETS[slot.companionId];
    root.append(make('p', 'quote', esc(translate(pet.personality))));
    const facts = make('div', 'fact-row');
    [[tr('Fase', 'Stage'), summary.stage], [tr('Humor', 'Mood'), `<span data-live="emotion">${esc(summary.emotion)}</span>`], [tr('Vínculo', 'Bond'), `${Math.round(slot.stats.bond)}%`]]
      .forEach(([label, value]) => facts.append(make('div', 'fact', `<small>${label}</small><strong>${value}</strong>`)));
    root.append(facts);

    this.title(root, tr('Jeito de ser', 'Personality'));
    const traits = Object.entries(state.personality).sort((a, b) => b[1] - a[1]);
    const top = this.list(root);
    traits.slice(0, 3).forEach(([trait, value]) => this.line(top, { title: this.traitName(trait), note: this.traitEffect(trait), value }));

    const known = Object.entries(state.preferences).filter(([, preference]) => preference.status !== 'unknown');
    this.title(root, tr('Do que gosta', 'Likes and dislikes'));
    if (known.length) {
      const likes = this.list(root);
      known.forEach(([key, preference]) => this.line(likes, { title: `${this.preferenceName(key)}: ${this.preferenceValue(preference.value)}`, note: preference.status === 'confirmed' ? '' : tr('Ainda é um palpite', 'Still a guess') }));
    } else this.note(root, tr('Vocês ainda estão se conhecendo. Comidas, brinquedos e lugares revelam o gosto aos poucos.', 'You are still getting to know each other. Food, toys and places reveal it bit by bit.'));

    this.details(root, tr('Todos os traços', 'All traits'), (block) => {
      const all = this.list(block);
      traits.slice(3).forEach(([trait, value]) => this.line(all, { title: this.traitName(trait), value }));
    });
    this.details(root, tr('O que já aprendeu', 'What they have learned'), (block) => this.fillPatterns(block));
  }

  fillPatterns(root) {
    const patterns = this.systems.learnedPatterns();
    const list = this.list(root);
    patterns.habits.forEach((habit) => this.line(list, { title: this.actionName(habit.behavior), note: tr(`Repetiu ${habit.repetitions} vezes`, `Repeated ${habit.repetitions} times`), value: habit.strength }));
    patterns.routines.forEach((routine) => this.line(list, { title: `${this.actionName(routine.type)} · ${String(Math.floor(routine.minute / 60)).padStart(2, '0')}:${String(routine.minute % 60).padStart(2, '0')}`, note: tr(`Espera por isso há ${routine.distinctDays} dias`, `Expected for ${routine.distinctDays} days`), value: routine.confidence }));
    patterns.fears.forEach((fear) => this.line(list, { title: tr(`Medo: ${this.actionName(fear.id)}`, `Fear: ${this.actionName(fear.id)}`), note: tr('Diminui com acolhimento', 'Fades with comfort'), value: fear.intensity }));
    if (!list.children.length) {
      list.remove();
      this.note(root, tr('Nada fixo ainda. Hábitos nascem de repetir a mesma coisa; horários levam uns três dias.', 'Nothing settled yet. Habits come from repetition; schedules take about three days.'));
    }
  }

  render_training(root) {
    const { state } = this.systems;
    const commands = this.systems.availableCommands();
    if (!commands.length) { this.note(root, tr('Aqui não dá para treinar. Tente em outro cômodo.', 'No training here. Try another room.')); return; }
    const list = this.list(root);
    commands.forEach(([id, command]) => {
      const progress = state.commands[id] || { mastery: 0 };
      const level = this.systems.commandLevel(progress.mastery);
      const row = make('div', 'button-row');
      row.append(
        this.button(tr('Treinar', 'Practice'), async () => {
          this.leaveSheet();
          const result = await this.systems.train(id);
          this.refresh(!result.ok
            ? (result.reason === 'energy' ? tr('Falta energia para treinar.', 'Not enough energy to train.') : tr('Aqui não dá para treinar isso.', 'This can’t be practiced here.'))
            : result.success ? tr('Acertou!', 'Got it!') : tr('Quase. Tente de novo com calma.', 'Almost. Try again calmly.'));
        }, { primary: true }),
        this.button(tr('Pedir', 'Ask'), () => { this.leaveSheet(); if (!this.systems.useCommand(id)) this.toast(tr('Ainda não aprendeu.', 'Not learned yet.')); }, { disabled: progress.mastery < 28 })
      );
      this.line(list, { title: loc(command.name), note: L(level, this.commandLevelPt(level)), value: progress.mastery, action: row });
    });
  }

  render_skills(root) {
    const { state } = this.systems;
    root.append(make('p', 'lead', `<span data-live="skillPoints">${state.skills.points}</span> <small>${state.skills.points === 1 ? tr('ponto para usar', 'point to spend') : tr('pontos para usar', 'points to spend')}</small>`));
    Object.entries(SKILL_PATHS).forEach(([path, skills]) => {
      this.title(root, this.skillPathName(path));
      const row = make('div', 'skill-path');
      skills.forEach((skill, index) => {
        const unlocked = state.skills.unlocked.includes(skill.id);
        const ready = index === 0 || state.skills.unlocked.includes(skills[index - 1].id);
        const node = make('button', `skill-node ${unlocked ? 'is-unlocked' : ''}`, `${icon(unlocked ? 'star' : ready ? 'paw' : 'lock')}<span>${esc(loc(skill.name))}</span>`);
        node.disabled = unlocked || !ready || state.skills.points <= 0;
        node.addEventListener('click', () => { if (this.systems.unlockSkill(skill.id)) { this.playSound('positive'); this.refresh(tr('Talento novo!', 'New skill!')); } });
        row.append(node);
      });
      root.append(row);
    });
    this.note(root, tr('Os pontos vêm quando seu pet muda de fase e quando uma história termina.', 'Points come when your pet reaches a new stage and when a story ends.'));
    if (state.skills.unlocked.length) root.append(this.button(state.skills.freeResets ? tr('Redistribuir pontos (grátis)', 'Reset points (free)') : tr('Redistribuir pontos (60 moedas)', 'Reset points (60 coins)'), () => this.refresh(this.systems.resetSkills() ? tr('Pontos devolvidos.', 'Points returned.') : tr('Faltam moedas.', 'Not enough coins.'))));
  }

  render_social(root) {
    const { state } = this.systems;
    const others = [...new Set(this.store.data.slots.filter(Boolean).map((slot) => slot.companionId))].filter((id) => id !== this.store.active.companionId);
    if (!others.length) {
      root.append(make('div', 'empty-state', `${icon('paw')}<p>${tr('Adote um segundo pet e os dois podem ficar juntos em casa.', 'Adopt a second pet and they can share the house.')}</p>`));
      root.lastChild.append(this.button(tr('Ver meus pets', 'See my pets'), () => this.openTool('pets'), { primary: true }));
      return;
    }
    root.append(this.select('secondaryPet', [['', tr('Ninguém', 'No one')], ...others.map((id) => [id, PETS[id].name])], state.secondaryPetId || '', async (value) => { await this.systems.setSecondaryPet(value || null); this.refresh(); }, tr('Quem está em casa junto', 'Who is home too')));
    if (!state.secondaryPetId) return;
    const relation = this.systems.relationship();
    this.title(root, tr('Como se dão', 'How they get along'));
    const list = this.list(root);
    ['familiarity', 'trust', 'affection', 'playfulness'].filter((key) => typeof relation[key] === 'number').forEach((key) => this.line(list, { title: this.relationshipName(key), value: relation[key] }));
    const row = make('div', 'button-row');
    [['play', tr('Brincar juntos', 'Play together')], ['share', tr('Dividir brinquedo', 'Share a toy')], ['rest', tr('Descansar juntos', 'Rest together')]].forEach(([kind, label]) => row.append(this.button(label, () => { this.leaveSheet(); this.systems.socialInteraction(kind); })));
    root.append(row);
  }

  // ---------- comida ----------
  render_kitchen(root) {
    const { state } = this.systems;
    const list = this.list(root);
    Object.entries(RECIPES).forEach(([id, recipe]) => {
      if (!state.recipesUnlocked.includes(id)) return;
      const prepared = state.preparedMeals[id] || 0;
      const missing = Object.entries(recipe.ingredients).filter(([item, count]) => (state.ingredients[item] || 0) < count);
      const needs = Object.entries(recipe.ingredients).map(([item, count]) => `${count}× ${loc(INGREDIENTS[item].name)}`).join(', ');
      const action = prepared > 0
        ? this.button(tr(`Servir (${prepared})`, `Serve (${prepared})`), () => { this.leaveSheet(); this.toast(this.systems.serveMeal(id, 'normal') ? tr('Bom apetite!', 'Enjoy!') : tr('Agora não.', 'Not now.')); this.refresh(); }, { primary: true })
        : this.button(tr('Preparar', 'Cook'), () => { const result = this.systems.cook(id); if (result.ok) this.playSound('positive'); this.refresh(result.ok ? tr('Prontinho!', 'Ready!') : tr('Falta ingrediente.', 'Missing an ingredient.')); }, { disabled: missing.length > 0 });
      this.line(list, { title: loc(recipe.name), note: needs, action });
    });
    const hidden = Object.keys(RECIPES).length - state.recipesUnlocked.length;
    if (hidden > 0) this.note(root, tr(`Faltam ${hidden} receitas. Elas aparecem cozinhando e passeando.`, `${hidden} recipes left. They show up while cooking and exploring.`));
    this.title(root, tr('Ingredientes', 'Ingredients'));
    const pantry = make('div', 'token-grid');
    Object.entries(INGREDIENTS).forEach(([id, item]) => {
      const card = make('button', 'token is-buy', `<strong>${esc(loc(item.name))}</strong><small>${tr('tem', 'have')} ${state.ingredients[id] || 0}</small><em>${icon('coin')}${item.cost}</em>`);
      card.disabled = this.store.active.currency < item.cost;
      card.addEventListener('click', () => { if (this.systems.buyIngredient(id)) this.refresh(); });
      pantry.append(card);
    });
    root.append(pantry);
  }

  // ---------- saúde ----------
  render_grooming(root) {
    const list = this.list(root);
    Object.entries(GROOMING).forEach(([id, item]) => {
      const remaining = Math.max(0, item.cooldown - (Date.now() - (this.systems.state.grooming.actions[id] || 0)));
      this.line(list, {
        title: loc(item.name), note: remaining ? tr(`De novo em ${Math.ceil(remaining / 60000)} min`, `Again in ${Math.ceil(remaining / 60000)} min`) : '',
        action: this.button(tr('Fazer', 'Do it'), () => {
          const result = this.systems.groom(id);
          if (result.ok) { this.scene.spawnParticles('clean', 10); this.scene.cheer(); }
          this.refresh(!result.ok ? tr('Ainda não dá.', 'Not yet.') : result.success ? tr('Ficou quietinho até o fim.', 'Stayed calm the whole time.') : tr('Estranhou um pouco, mas deixou.', 'A bit unsure, but allowed it.'));
        }, { disabled: remaining > 0 })
      });
    });
    root.append(this.select('shampoo', Object.entries(SHAMPOOS).map(([id, item]) => [id, loc(item.name)]), this.systems.state.grooming.shampoo, (value) => { this.systems.setShampoo(value); this.refresh(); }, tr('Xampu do banho', 'Bath shampoo')));
  }

  render_health(root) {
    const { state } = this.systems;
    if (state.conditions.length) {
      const list = this.list(root);
      state.conditions.forEach((condition) => this.line(list, { title: loc(CONDITIONS[condition.id].name), note: loc(CONDITIONS[condition.id].symptoms), value: condition.severity }));
      this.note(root, tr('Qual cuidado combina com esses sinais?', 'Which care fits these signs?'));
      const row = make('div', 'button-row');
      ['rest', 'water', 'bath', 'brush', 'balanced-meal', 'paw-clean', 'calm-affection', 'medicine'].forEach((care) => row.append(this.button(this.careName(care), () => {
        const effective = this.systems.treatCondition(care);
        if (effective) this.playSound('medicine');
        this.refresh(effective ? tr('Era isso. Já está melhorando.', 'That was it. Getting better already.') : tr('Não era isso. Tente outro cuidado.', 'Not quite. Try something else.'));
      })));
      root.append(row);
    } else root.append(make('p', 'lead', tr('Nenhum sinal de doença.', 'No signs of illness.')));
    const list = this.list(root);
    this.line(list, { title: tr('Hidratação', 'Hydration'), value: state.hydration });
    this.line(list, {
      title: tr('Consulta de rotina', 'Check-up'), note: tr('28 moedas, a cada três dias', '28 coins, every three days'),
      action: this.button(tr('Marcar', 'Book'), () => {
        const result = this.systems.preventiveCare();
        this.refresh(result.ok ? tr('Tudo certo na consulta.', 'All good at the check-up.') : result.reason === 'coins' ? tr('Faltam moedas.', 'Not enough coins.') : tr('A próxima consulta ainda não abriu.', 'The next check-up is not open yet.'));
      })
    });
    this.line(list, {
      title: tr('Clínica', 'Clinic'), note: tr('Um passeio até lá para conhecer', 'A trip there to look around'),
      action: this.scene.travelLocation === 'clinic'
        ? this.button(tr('Voltar para casa', 'Go home'), () => this.goHome())
        : this.button(tr('Visitar', 'Visit'), async () => { this.leaveSheet(); await this.systems.visitClinic(); })
    });
    if (state.healthHistory.length) this.note(root, `${tr('Histórico', 'History')}: ${state.healthHistory.slice(-4).map((entry) => loc(CONDITIONS[entry.id]?.name) || tr('Consulta', 'Check-up')).join(', ')}`);
    this.note(root, tr('Isto é um jogo e não substitui o veterinário.', 'This is a game and does not replace a vet.'));
  }

  goHome() {
    this.leaveSheet();
    this.transition(() => this.systems.returnHome());
  }

  // ---------- passeios ----------
  render_walks(root) {
    const { state } = this.systems;
    if (this.scene.travelLocation) root.append(this.button(tr('Voltar para casa', 'Go home'), () => this.goHome(), { primary: true }));
    const { energy } = this.store.active.stats;
    const list = make('div', 'room-list');
    Object.entries(WALK_LOCATIONS).forEach(([id, place]) => {
      const here = this.scene.travelLocation === id;
      const row = make('button', `menu-row ${here ? 'is-here' : ''}`, `${icon('tree')}<span><strong>${esc(loc(place.name))}</strong><small>${here ? tr('Vocês estão aqui', 'You are here') : `${tr('gasta', 'uses')} ${place.energy} ${tr('de energia', 'energy')}${state.walks.visited.includes(id) ? '' : ` · ${tr('lugar novo', 'new place')}`}`}</small></span>${here ? '' : icon('next', 'is-chevron')}`);
      row.disabled = here || energy < place.energy;
      row.addEventListener('click', async () => {
        this.leaveSheet();
        const result = await this.systems.takeWalk(id);
        this.refresh(result.ok ? tr(`Trouxe de lá: ${this.preferenceValue(result.rewardId)}`, `Brought back: ${this.preferenceValue(result.rewardId)}`) : tr('Falta energia para o passeio.', 'Not enough energy for a walk.'));
      });
      list.append(row);
    });
    root.append(list);
    const found = Object.keys(SECRETS).filter((id) => state.secrets[id]);
    this.title(root, `${tr('Segredos', 'Secrets')} · ${found.length}/${Object.keys(SECRETS).length}`);
    if (found.length) this.note(root, found.map((id) => loc(SECRETS[id].name)).join(', '));
    root.append(this.button(tr('Farejar por aqui', 'Sniff around'), () => { this.leaveSheet(); const result = this.systems.scentSearch(); this.refresh(result.found ? tr('Achou um segredo!', 'Found a secret!') : tr('O cheiro sumiu no caminho.', 'The scent faded away.')); }));
  }

  render_activities(root) {
    const species = speciesForPet(this.store.active.companionId);
    const activities = [
      ['fetch', tr('Buscar a bolinha', 'Fetch'), 'any'], ['hide-seek', tr('Esconde-esconde', 'Hide and seek'), 'any'], ['hide-treat', tr('Achar o petisco', 'Find the treat'), 'any'],
      ['laser', tr('Caçar a luzinha', 'Laser chase'), 'cat'], ['scent-trail', tr('Seguir a pista', 'Scent trail'), 'dog'], ['obstacle-course', tr('Circuito de saltos', 'Obstacle course'), 'any'],
      ['toy-selection', tr('Escolher um brinquedo', 'Choose a toy'), 'any'], ['command-sequence', tr('Mostrar os truques', 'Show off tricks'), 'any']
    ].filter(([, , needed]) => needed === 'any' || needed === species);
    const tired = this.store.active.stats.energy < 12;
    if (tired) this.note(root, tr('Está cansado demais para brincar.', 'Too tired to play.'));
    const list = this.list(root);
    activities.forEach(([id, name]) => this.line(list, {
      title: name,
      action: this.button(tr('Começar', 'Start'), async () => {
        if (this.activityBusy) return;
        this.activityBusy = true;
        this.leaveSheet();
        try {
          const result = await this.systems.startWorldActivity(id);
          this.refresh(result.ok ? (result.quality > 0.7 ? tr('Foi perfeito!', 'That was perfect!') : tr('Foi divertido!', 'That was fun!')) : result.reason === 'energy' ? tr('Falta energia.', 'Not enough energy.') : tr('Agora não dá. Tente daqui a pouco.', 'Not right now. Try in a moment.'));
        } finally { this.activityBusy = false; }
      }, { disabled: tired || this.activityBusy })
    }));
  }

  // ---------- histórias ----------
  render_quest(root) {
    const quest = this.systems.questData();
    const progress = this.systems.state.quest;
    root.append(make('p', 'quote', esc(loc(quest.title))));
    const list = this.list(root);
    quest.steps.forEach((step, index) => {
      if (index > progress.step + 1) return;
      this.line(list, { title: index > progress.step ? '…' : loc(step), symbol: index < progress.step ? 'star' : index === progress.step ? 'paw' : 'lock', done: index < progress.step });
    });
    if (progress.completed) this.note(root, tr('Fim desta história. Ela está guardada nos Momentos.', 'The end of this story. It is kept in Moments.'));
    else if (progress.ready) {
      const row = make('div', 'button-row');
      row.append(
        this.button(tr('Responder com carinho', 'Respond gently'), () => { this.systems.advanceQuest('gentle'); this.refresh(tr('A história seguiu.', 'The story moved on.')); }, { primary: true }),
        this.button(tr('Responder brincando', 'Respond playfully'), () => { this.systems.advanceQuest('playful'); this.refresh(tr('A história seguiu.', 'The story moved on.')); })
      );
      root.append(row);
    }
  }

  render_events(root) {
    const { state } = this.systems;
    const emergent = state.simulation.emergentEvents.active;
    if (emergent) {
      this.title(root, eventLabel(emergent.id, getLanguage()));
      const row = make('div', 'button-row');
      emergent.responses.forEach((response) => row.append(this.button(responseLabel(response, getLanguage()), () => { this.systems.respondToEmergentEvent(response); this.refresh(); })));
      root.append(row);
    }
    const available = this.systems.eventAvailable();
    const current = state.activeEvent ? EVENTS.find((event) => event.id === state.activeEvent.id) : available;
    this.title(root, loc(current?.name));
    if (state.activeEvent) {
      const list = this.list(root);
      state.activeEvent.missions.forEach((mission) => this.line(list, { title: loc(mission.label), note: `${mission.progress || 0}/${mission.target}`, value: ((mission.progress || 0) / mission.target) * 100, done: mission.complete }));
    } else root.append(this.button(tr('Começar o evento', 'Start the event'), () => { this.systems.startEvent(available.id); this.refresh(); }, { primary: true }));
    const finished = EVENTS.filter((event) => state.eventArchive.some((entry) => entry.id === event.id) && event.id !== state.activeEvent?.id);
    if (finished.length) {
      this.title(root, tr('Já vividos', 'Past events'));
      const list = this.list(root);
      finished.forEach((event) => this.line(list, { title: loc(event.name), action: this.button(tr('Repetir', 'Replay'), () => { this.systems.replayEvent(event.id); this.refresh(); }) }));
    }
  }

  render_dreams(root) {
    const { state } = this.systems;
    const eligible = this.systems.dreamEligible();
    if (!eligible) this.note(root, this.store.active.isSleeping ? tr('O próximo sonho ainda está se formando.', 'The next dream is still forming.') : tr('Os sonhos abrem quando seu pet dorme.', 'Dreams open while your pet sleeps.'));
    const list = this.list(root);
    Object.entries(DREAMS).forEach(([id, dream]) => this.line(list, {
      title: loc(dream.name), symbol: state.dreams.rare.includes(id) ? 'star' : 'moon', done: state.dreams.rare.includes(id),
      action: this.button(tr('Entrar', 'Enter'), () => this.enterDream(id), { disabled: !eligible })
    }));
  }

  // As faíscas flutuam sobre a própria cena; juntar oito termina o sonho.
  enterDream(theme) {
    const result = this.systems.playDream(theme);
    if (!result.ok) { this.refresh(tr('Agora não dá para entrar no sonho.', 'This dream can’t be entered now.')); return; }
    this.leaveSheet();
    document.querySelector('.dream-field')?.remove();
    const field = make('div', 'dream-field', `<p>${esc(tr('Junte oito faíscas', 'Gather eight sparks'))}</p>`);
    let score = 0;
    const leave = () => { field.remove(); this.scene.endDream(); };
    for (let i = 0; i < 12; i += 1) {
      const spark = make('button', 'dream-spark', icon('star'));
      spark.setAttribute('aria-label', tr('Faísca', 'Spark'));
      spark.style.cssText = `left:${8 + ((i * 37) % 84)}%;top:${18 + ((i * 29) % 50)}%;animation-delay:${-i * 0.7}s`;
      spark.addEventListener('click', () => {
        if (spark.disabled) return;
        spark.disabled = true;
        spark.classList.add('is-collected');
        score += 1;
        this.playSound('positive', { rate: 0.9 + score * 0.05, volume: 0.3, caption: false });
        if (score < 8) return;
        const rare = this.systems.completeDream(score);
        leave();
        this.refresh(rare ? tr('Sonho raro! Virou uma lembrança.', 'A rare dream! It became a memory.') : tr('Sonho bom.', 'A good dream.'));
      });
      field.append(spark);
    }
    const out = this.button(tr('Sair do sonho', 'Leave the dream'), leave);
    out.classList.add('dream-leave');
    field.append(out);
    document.querySelector('#game-interface').append(field);
  }

  render_memories(root) {
    const { state } = this.systems;
    const entries = state.timeline.slice().reverse();
    if (!entries.length) { root.append(make('div', 'empty-state', `${icon('album')}<p>${tr('Os momentos de vocês aparecem aqui.', 'Your moments show up here.')}</p>`)); return; }
    const list = make('ol', 'moment-list');
    let day = '';
    entries.slice(0, this.memoryLimit).forEach((entry) => {
      const date = new Date(entry.at);
      const label = date.toLocaleDateString(getLanguage(), { day: 'numeric', month: 'long' });
      if (label !== day) { list.append(make('li', 'moment-day', esc(label))); day = label; }
      const place = ROOMS[entry.room] ? translate(ROOMS[entry.room].name) : loc(WALK_LOCATIONS[entry.room]?.name) || '';
      list.append(make('li', '', `<time>${date.toLocaleTimeString(getLanguage(), { hour: '2-digit', minute: '2-digit' })}</time><span><strong>${esc(this.memoryTypeName(entry.type))}</strong><small>${esc(place)}</small></span>`));
    });
    root.append(list);
    if (entries.length > this.memoryLimit) root.append(this.button(tr('Ver mais', 'Show more'), () => { this.memoryLimit += 20; this.refresh(); }));
  }

  // ---------- metas ----------
  renderWeekly(root) {
    const { weekly } = this.systems.state;
    this.title(root, weekly.claimed ? tr('Metas da semana cumpridas', 'Weekly goals done') : tr('Metas da semana', 'Weekly goals'));
    const list = this.list(root);
    weekly.challenges.forEach((challenge) => this.line(list, { title: loc(challenge.label), note: `${Math.min(challenge.progress, challenge.target)}/${challenge.target}`, value: (challenge.progress / challenge.target) * 100, done: challenge.progress >= challenge.target }));
  }

  renderCalendar(root) {
    const { days } = this.systems.state.bondCalendar;
    this.title(root, tr('Últimos catorze dias', 'Last fourteen days'));
    const calendar = make('div', 'bond-calendar');
    for (let offset = 13; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const day = days[todayKey(date)];
      calendar.append(make('span', day?.complete ? 'is-complete' : day?.actions?.length ? 'is-partial' : '', String(date.getDate())));
    }
    root.append(calendar);
  }

  actionName(id) {
    return {
      feed: tr('Hora de comer', 'Meal time'), play: tr('Hora de brincar', 'Play time'), pet: tr('Hora do carinho', 'Cuddle time'), sleep: tr('Hora de dormir', 'Bedtime'), walk: tr('Passear', 'Walking'),
      groom: tr('Hora do banho', 'Bath time'), visit: tr('Sua visita', 'Your visit'), 'wait-door': tr('Esperar na porta', 'Waiting at the door'), 'window-watch': tr('Olhar pela janela', 'Window watching'),
      thunder: tr('trovão', 'thunder'), 'sudden-noise': tr('barulho alto', 'loud noise'), 'seek-player': tr('Procurar você', 'Looking for you'), 'request-food': tr('Pedir comida', 'Asking for food'),
      'request-affection': tr('Pedir carinho', 'Asking for cuddles'), 'bring-toy': tr('Trazer brinquedo', 'Bringing a toy'), explore: tr('Explorar', 'Exploring'), training: tr('Treinar', 'Training')
    }[id] || String(id).replaceAll('-', ' ');
  }

  traitName(id){return {playful:L('Playful','Brincalhão'),lazy:L('Lazy','Preguiçoso'),affectionate:L('Affectionate','Carinhoso'),brave:L('Brave','Corajoso'),stubborn:L('Stubborn','Teimoso'),foodMotivated:L('Food-motivated','Motivado por comida'),sociable:L('Sociable','Sociável'),independent:L('Independent','Independente'),curious:L('Curious','Curioso'),calm:L('Calm','Calmo')}[id]||id;}
  traitEffect(id){return {playful:L('More play requests and energetic choices.','Mais pedidos de brincadeira e escolhas energéticas.'),lazy:L('Longer rest and slower routines.','Descanso mais longo e rotina mais lenta.'),affectionate:L('Stronger reactions to gentle attention.','Reações mais fortes ao carinho.'),brave:L('More confidence in storms and exploration.','Mais confiança em tempestades e exploração.'),stubborn:L('Training needs better timing and motivation.','Treinamento exige melhor timing e motivação.'),foodMotivated:L('Food has stronger emotional meaning.','Comida tem significado emocional maior.'),sociable:L('More positive two-pet interaction.','Mais interação positiva entre pets.'),independent:L('More solo play and less frequent requests.','Mais brincadeira sozinho e menos pedidos.'),curious:L('More secrets, exploration and investigation.','Mais segredos, exploração e investigação.'),calm:L('Smoother emotions and grooming tolerance.','Emoções mais suaves e tolerância à higiene.')}[id]||'';}
  preferenceName(id){return {favoriteFood:L('Favorite food','Comida favorita'),dislikedFood:L('Disliked food','Comida rejeitada'),favoriteTreat:L('Favorite treat','Petisco favorito'),favoriteToy:L('Favorite toy','Brinquedo favorito'),favoriteEnvironment:L('Favorite place','Lugar favorito'),favoriteSleepingLocation:L('Sleeping spot','Lugar de dormir'),favoriteMinigame:L('Favorite minigame','Minijogo favorito'),favoriteAffection:L('Favorite affection','Carinho favorito'),activePeriod:L('Active period','Período ativo'),weather:L('Weather preference','Clima preferido'),social:L('Social preference','Preferência social'),groomingTolerance:L('Grooming tolerance','Tolerância à higiene'),fear:L('Specific fear','Medo específico')}[id]||id;}
  preferenceValue(value){return INGREDIENTS[value]?loc(INGREDIENTS[value].name):RECIPES[value]?loc(RECIPES[value].name):PETS[value]?.name||String(value).replaceAll('-',' ');}
  careName(id){return {rest:L('Rest','Descanso'),water:L('Fresh water','Água fresca'),bath:L('Bath','Banho'),brush:L('Brushing','Escovação'),'balanced-meal':L('Balanced meal','Refeição equilibrada'),'paw-clean':L('Paw cleaning','Limpeza das patas'),'calm-affection':L('Calm affection','Carinho calmo'),medicine:L('Medicine','Remédio')}[id]||id;}
  skillPathName(id){return {companion:L('Companion','Companheiro'),athlete:L('Athlete','Atleta'),explorer:L('Explorer','Explorador')}[id]||id;}
  commandLevelPt(level){return {Unknown:'Desconhecido',Learning:'Aprendendo',Familiar:'Familiar',Mastered:'Dominado'}[level]||level;}
  relationshipName(id){return {familiarity:L('Familiarity','Familiaridade'),trust:L('Trust','Confiança'),affection:L('Affection','Afeto'),playCompatibility:L('Play compatibility','Compatibilidade de brincadeira'),resourceTension:L('Resource tension','Tensão por recursos'),protectiveTendency:L('Protective tendency','Tendência protetora'),jealousy:L('Jealousy','Ciúmes'),playfulness:L('Playfulness','Brincadeira'),comfort:L('Comfort','Conforto'),rivalry:L('Rivalry','Rivalidade'),attachment:L('Attachment','Apego'),interactions:L('Interactions','Interações')}[id]||id;}
  emotionName(id){return {excited:L('Excited','Animado'),curious:L('Curious','Curioso'),frightened:L('Frightened','Assustado'),content:L('Content','Contente')}[id]||id;}
  worldName(id){return {clear:L('Clear','Céu limpo'),rain:L('Rain','Chuva'),thunderstorm:L('Thunderstorm','Tempestade'),snow:L('Snow','Neve'),fog:L('Fog','Névoa'),wind:L('Wind','Vento'),sunshine:L('Strong sunshine','Sol forte'),rainbow:L('Rainbow','Arco-íris')}[id]||id;}
  seasonName(id){return {spring:L('Spring','Primavera'),summer:L('Summer','Verão'),autumn:L('Autumn','Outono'),winter:L('Winter','Inverno')}[id]||id;}
  memoryTypeName(id){return {all:L('All','Todas'),feed:L('Meal','Refeição'),walk:L('Walk','Passeio'),'training-success':L('Training success','Sucesso no treino'),quest:L('Story step','Etapa da história'),secret:L('Secret','Segredo'),dream:L('Dream','Sonho'),photo:L('Photo','Foto'),health:L('Health','Saúde'),preference:L('Preference discovery','Descoberta de preferência'),'life-stage':L('Life stage','Fase da vida'),'quest-complete':L('Quest conclusion','Conclusão da missão'),'rare-dream':L('Rare dream','Sonho raro'),'pet-relationship':L('Pet relationship','Relação entre pets'),'memorable-walk':L('Memorable walk','Passeio memorável'),recovery:L('Recovery','Recuperação'),'health-condition':L('Health experience','Experiência de saúde'),recipe:L('Recipe discovery','Descoberta de receita'),'gentle-grooming':L('Gentle grooming','Higiene gentil'),'event-complete':L('Event complete','Evento concluído'),season:L('Season change','Mudança de estação')}[id]||id.replaceAll('-',' ');}
}
