'use strict';

window.CAMPUS_AUDIO = (() => {
  const major = 4;
  const minor = 3;
  const resting = null;
  const scores = {
    menu:[75,'keys',[[50,minor],[46,major],[53,major],[48,major]],[0,7,12,resting,10,7,'t',resting]],
    central:[84,'pluck',[[55,major],[52,minor],[48,major],[50,major]],[7,'t',0,resting,2,7,12,9]],
    garden:[104,'pluck',[[60,major],[55,major],[57,minor],[53,major]],[0,7,9,7,'t',2,0,resting]],
    forest:[67,'bow',[[57,minor],[53,major],[50,minor],[52,minor]],[12,resting,7,'t',0,resting,7,5]],
    marsh:[59,'glass',[[50,minor],[45,minor],[46,major],[48,major]],[7,resting,resting,'t',2,0,resting,7]],
    ridge:[92,'bow',[[50,minor],[53,major],[48,major],[55,minor]],[0,resting,7,12,14,12,7,resting]],
    observatory:[76,'glass',[[48,major],[57,minor],[53,major],[55,major]],[12,7,16,resting,14,7,12,resting]],
    lab:[88,'keys',[[52,minor],[48,major],[55,major],[50,major]],[7,resting,'t',4,2,resting,0,7]],
    archiveYard:[78,'pluck',[[57,minor],[48,major],[53,major],[55,major]],[7,resting,12,9,7,2,'t',resting]],
    archive:[64,'felt',[[57,minor],[53,major],[48,major],[55,major]],[12,resting,7,resting,'t',2,0,resting]],
    greenhouse:[95,'glass',[[53,major],[48,major],[50,minor],[46,major]],[0,'t',7,9,12,resting,7,'t']],
    nursery:[106,'felt',[[55,major],[48,major],[57,minor],[50,major]],[12,14,16,12,7,9,'t',resting]],
    field:[71,'pluck',[[50,minor],[53,major],[55,minor],[45,minor]],[0,'t',7,resting,5,'t',2,resting]],
    boathouse:[62,'felt',[[52,minor],[55,major],[48,major],[45,minor]],[7,12,resting,7,'t',resting,0,resting]],
    dome:[56,'glass',[[45,minor],[53,major],[48,major],[55,major]],[12,19,resting,14,resting,7,12,resting]],
    blackout:[55,'bow',[[45,minor],[53,major],[50,minor],[48,major]],[0,12,resting,7,resting,10,7,resting]],
    gardenScene:[86,'felt',[[53,major],[60,major],[57,minor],[55,major]],[0,7,12,resting,9,7,resting,'t']],
    forestScene:[61,'felt',[[52,minor],[48,major],[50,minor],[57,minor]],['t',0,resting,7,5,resting,7,resting]],
    marshScene:[64,'bow',[[45,minor],[50,minor],[53,major],[48,major]],[12,resting,14,7,resting,5,'t',resting]],
    ridgeScene:[83,'bow',[[50,minor],[46,major],[48,major],[53,major]],[0,7,resting,12,14,7,12,resting]],
    observatoryScene:[66,'glass',[[48,major],[50,minor],[53,major],[55,major]],[12,16,7,resting,14,resting,12,7]],
    dawn:[79,'keys',[[53,major],[60,major],[46,major],[53,major]],[0,7,12,14,16,resting,12,7]]
  };

  // Music cue, continuous beds and one-shot calls for each location.
  const worlds = {
    menu:['menu',[],[]],
    exterior:['central',['breeze'],['bird']],
    central:['central',['breeze','fountain'],['bird']],
    garden:['garden',['leaves'],['bird','bird','insect']],
    forest:['forest',['leaves','wind'],['cricket','owl','cricket']],
    marsh:['marsh',['water','leaves'],['frog','frog','drop']],
    ridge:['ridge',['wind'],['hawk','pebbles']],
    observatory:['observatory',['wind','mechanism'],['hawk','gear']],
    lab:['lab',['machine','vent'],['relay','relay','gear']],
    archiveYard:['archiveYard',['breeze'],['bird','pebbles']],
    archive:['archive',['room','hearth'],['clock']],
    greenhouse:['greenhouse',['irrigation','roof'],['drop','bird','drop']],
    nursery:['nursery',['leaves','roof'],['bird','bird','insect']],
    field:['field',['hearth','room'],['spark','cricket']],
    boathouse:['boathouse',['lapping'],['creak','frog','drop']],
    dome:['dome',['mechanism','roof'],['gear','relay']],
    'scene/blackout':['blackout',['wind'],[]],
    'scene/laboratory':['lab',['vent','machine'],['relay']],
    'scene/garden':['gardenScene',['leaves'],['bird']],
    'scene/forest':['forestScene',['leaves','room'],['cricket']],
    'scene/marsh':['marshScene',['lapping'],['frog','drop']],
    'scene/ridge':['ridgeScene',['wind'],['hawk']],
    'scene/observatory':['observatoryScene',['mechanism','wind'],['gear']],
    'scene/dawn':['dawn',['breeze'],['bird','bird']]
  };

  const beds = {
    // Filter, frequency, level, playback rate, and shape of the noise.
    breeze:['bandpass',440,.078,1,'soft'],
    leaves:['bandpass',1420,.065,1.1,'soft'],
    wind:['lowpass',285,.175,.72,'brown'],
    fountain:['bandpass',1240,.103,1.13,'water'],
    water:['bandpass',720,.16,1,'water'],
    lapping:['lowpass',570,.165,.73,'water'],
    irrigation:['bandpass',1700,.078,1.24,'water'],
    hearth:['lowpass',650,.112,.9,'hearth'],
    room:['lowpass',260,.072,.6,'brown'],
    vent:['bandpass',360,.048,.89,'soft'],
    roof:['lowpass',520,.058,.65,'soft'],
    machine:['hum',57,.024],
    mechanism:['hum',42,.035]
  };

  const surfaces = {
    grass:['highpass',690,.15,.14,102],
    gravel:['bandpass',1160,.176,.105,115],
    wood:['lowpass',610,.09,.16,135],
    stone:['bandpass',1260,.095,.18,182],
    carpet:['lowpass',370,.09,.11,87],
    wet:['bandpass',710,.18,.145,98]
  };

  const tuning = {
    keys:{attack:.025,release:.54,harmonics:[[1,'sine',1],[2,'triangle',.17],[3,'sine',.11]]},
    felt:{attack:.025,release:.4,harmonics:[[1,'triangle',1],[2,'sine',.18],[3.007,'sine',.08]]},
    pluck:{attack:.009,release:.23,harmonics:[[1,'triangle',1],[2,'sine',.26],[4,'sine',.075]]},
    glass:{attack:.016,release:.8,harmonics:[[1,'sine',1],[2.005,'sine',.29],[4.009,'sine',.095]]},
    bow:{attack:.18,release:.68,harmonics:[[1,'triangle',1],[2,'sine',.125],[3,'sine',.12]]}
  };

  let ctx = null;
  let master;
  let musicBus;
  let ambientBus;
  let effectsBus;
  let effectSides;
  let pendingCue = null;
  let current = null;
  let desired = null;
  let desiredSince = 0;
  let hidden = false;
  let resuming = false;
  let enabled = true;
  let volumes = {music:48,ambient:58,effects:70};
  let seed = 391441;
  let stepFoot = 0;
  const noiseBuffers = new Map();
  let checkedByPlayer = false;

  function random(){
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed/4294967296;
  }

  function level(node,value,at,tau=.09){
    node.gain.cancelScheduledValues(at);
    node.gain.setTargetAtTime(value,at,tau);
  }

  function gains(){
    if(!ctx) return;
    const now = ctx.currentTime;
    level(master,enabled && !hidden ? .86 : 0,now,.04);
    level(musicBus,volumes.music/100,now);
    level(ambientBus,volumes.ambient/100,now);
    level(effectsBus,volumes.effects/100,now);
  }

  function bus(output,volume=1){
    const node = ctx.createGain();
    node.gain.value = volume;
    node.connect(output);
    return node;
  }

  function ensure(){
    checkedByPlayer = true;
    if(!enabled || hidden) return;
    if(!ctx){
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if(!AudioContext) return;
      try{
        ctx = new AudioContext();
      }catch{
        return;
      }
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 4;
      limiter.release.value = .14;
      limiter.connect(ctx.destination);
      master = bus(limiter,0);
      musicBus = bus(master,volumes.music/100);
      ambientBus = bus(master,volumes.ambient/100);
      effectsBus = bus(master,volumes.effects/100);
      effectSides = [onSide(effectsBus,-.15),onSide(effectsBus,.15)];
      gains();
    }
    if(ctx.state !== 'running' && !resuming){
      resuming = true;
      ctx.resume().catch(() => {}).finally(() => { resuming = false; });
    }
  }

  function playing(){
    return Boolean(enabled && !hidden && ctx?.state === 'running');
  }

  function configure(sound,mix){
    enabled = sound;
    volumes = {...mix};
    if(!enabled){ pendingCue = null; retire(.18); }
    gains();
    if(enabled && checkedByPlayer && !hidden) ensure();
  }

  function setHidden(value){
    hidden = value;
    if(!ctx) return;
    gains();
    if(hidden){ pendingCue = null; retire(.16); }
    else if(checkedByPlayer && enabled) ensure();
  }

  function envelope(start,length,amplitude,attack,output,release=Math.min(length*.56,.16)){
    const gain = bus(output,0);
    const peak = start+Math.min(attack,length*.55);
    const fade = Math.max(peak+.005,start+length-release);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(amplitude,peak);
    gain.gain.setValueAtTime(amplitude,fade);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    return gain;
  }

  function tone(freq,to,start,length,volume,output,type='sine',attack=.012,release,filter){
    const source = ctx.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(freq,start);
    if(to !== freq) source.frequency.exponentialRampToValueAtTime(Math.max(10,to),start+length*.84);
    const gain = envelope(start,length,volume,attack,output,release);
    let low;
    if(filter){
      low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = filter;
      source.connect(low).connect(gain);
    }else{
      source.connect(gain);
    }
    source.onended = () => { source.disconnect(); low?.disconnect(); gain.disconnect(); };
    source.start(start);
    source.stop(start+length+.015);
  }

  function noiseBuffer(kind){
    if(noiseBuffers.has(kind)) return noiseBuffers.get(kind);
    // A deterministic recording with a short wrap blend, reused by every source.
    const rate = ctx.sampleRate;
    const length = Math.round(rate*(kind === 'short' ? 2 : 8));
    const wrap = Math.round(rate*.035);
    const output = ctx.createBuffer(1,length,rate);
    const channel = output.getChannelData(0);
    const raw = new Float32Array(length+wrap);
    let prev = 0;
    let slower = 0;
    let crackle = 0;
    let phase = kind === 'short' ? 41791 : 713397;
    for(let i=0;i<raw.length;i++){
      phase = (Math.imul(phase,1664525)+1013904223) >>> 0;
      const r = phase/4294967296;
      const n = r*2-1;
      prev = prev*.86+n*.14;
      slower = slower*.994+prev*.006;
      if(kind === 'short') raw[i] = n*.74;
      else if(kind === 'soft') raw[i] = (n*.25+prev*.75)*(.66+.24*Math.sin(i/rate*1.55));
      else if(kind === 'brown') raw[i] = prev*.45+slower*1.9;
      else if(kind === 'water'){
        const waves = .56+.17*Math.sin(i/rate*2.1)+.11*Math.cos(i/rate*4.3);
        raw[i] = (n*.25+prev*.9)*waves;
      }else{
        if(r > .99962) crackle = .4+(r-.99962)*820;
        raw[i] = prev*.48+n*crackle;
        crackle *= .988;
      }
    }
    for(let i=0;i<length;i++){
      if(i < length-wrap){
        channel[i] = raw[i+wrap];
      }else{
        const mix = (i-length+wrap)/wrap;
        channel[i] = raw[i+wrap]*(1-mix)+raw[i-length+wrap]*mix;
      }
    }
    noiseBuffers.set(kind,output);
    return output;
  }

  function onSide(output,pan=0){
    if(!pan || !ctx.createStereoPanner) return output;
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    panner.connect(output);
    return panner;
  }

  function hiss(filter,frequency,start,length,volume,output,attack=.02,to=frequency){
    const source = ctx.createBufferSource();
    const color = ctx.createBiquadFilter();
    color.type = filter;
    color.Q.value = .7;
    color.frequency.setValueAtTime(frequency,start);
    if(to !== frequency) color.frequency.exponentialRampToValueAtTime(to,start+length*.82);
    source.buffer = noiseBuffer('short');
    const gain = envelope(start,length,volume,attack,output);
    source.connect(color).connect(gain);
    source.onended = () => { source.disconnect(); color.disconnect(); gain.disconnect(); };
    source.start(start,random()*.9);
    source.stop(start+length+.012);
  }

  function startBed(name,at,track){
    const [filter,frequency,volume,rate,kind] = beds[name];
    const output = track.ambience;
    if(filter === 'hum'){
      for(const [register,amount] of [[1,1],[2,.24],[3,.08]]){
        const oscillator = ctx.createOscillator();
        oscillator.frequency.value = frequency*register;
        const gain = bus(output,volume*amount);
        oscillator.connect(gain);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
        oscillator.start(at);
        track.bedSources.push(oscillator);
      }
    }else{
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer(kind);
      source.loop = true;
      source.playbackRate.value = rate;
      const color = ctx.createBiquadFilter();
      color.type = filter;
      color.frequency.value = frequency;
      color.Q.value = .62;
      const gain = bus(output,volume);
      source.connect(color).connect(gain);
      source.onended = () => { source.disconnect(); color.disconnect(); gain.disconnect(); };
      source.start(at,random()*2);
      track.bedSources.push(source);
    }
  }

  function note(midi,start,beats,amplitude,output,voice,beatLength){
    const instrument = tuning[voice];
    const pitch = 440*2**((midi-69)/12);
    const length = beats*beatLength + instrument.release;
    for(const [ratio,type,weight] of instrument.harmonics){
      tone(pitch*ratio,pitch*ratio,start,length,amplitude*weight,output,type,instrument.attack,instrument.release);
    }
  }

  function playScoreStep(track,at){
    const [tempo,instrument,chords,melody] = scores[track.score];
    const duration = 60/tempo;
    const position = track.beat%8;
    const bar = Math.floor(track.beat/8)%chords.length;
    const [root,third] = chords[bar];
    const left = track.left;
    const right = track.right;
    if(position === 0){
      note(root-12,at,3.2,.047,left,'felt',duration);
      [7,third+12].forEach((interval,index) => note(root+interval,at+.08*index,2.5,.032,right,'bow',duration));
    }
    if(position === 4){
      note(root+(bar%2 ? 0 : -5),at,2.15,.038,left,'felt',duration);
      note(root+7,at+.14,1.5,.026,left,'felt',duration);
    }
    const interval = melody[position];
    if(interval !== null){
      const octave = bar === 2 && position % 3 === 0 ? 0 : 12;
      const degree = interval === 't' ? third : interval%12 === 4 && third === minor ? interval-1 : interval;
      const pitch = root+octave+degree;
      note(pitch,at+.024,position%3 === 0 ? .77 : .45,.073,right,instrument,duration);
    }
    track.beat += 1;
    track.next += duration/2;
  }

  function call(name,at,space){
    const chirp = (from,to,delay,length,volume=.08) => tone(from,to,at+delay,length,volume,space,'sine',.015);
    switch(name){
      case 'bird': {
        const f = 1250+random()*650;
        chirp(f,f*1.52,0,.105,.105);
        chirp(f*1.46,f*.89,.145,.125,.096);
        if(random() > .23) chirp(f*1.12,f*1.4,.31,.09,.078);
        break;
      }
      case 'owl':
        chirp(402,351,0,.28,.095);
        chirp(385,310,.34,.46,.105);
        break;
      case 'hawk':
        chirp(920,586,0,.39,.085);
        chirp(850,558,.47,.29,.064);
        break;
      case 'frog': {
        const base = 88+random()*65;
        for(const [delay,len] of [[0,.145],[.18,.162],[.39,.125]]){
          tone(base,base*.65,at+delay,len,.146,space,'sawtooth',.023,.073,560);
          tone(base*2.07,base*1.8,at+delay+.013,len*.62,.03,space,'sine',.013);
        }
        break;
      }
      case 'insect':
      case 'cricket': {
        const base = name === 'cricket' ? 3080+random()*710 : 660+random()*100;
        for(let i=0;i<5;i++) chirp(base,base*.95,.052*i,.037,.045);
        break;
      }
      case 'drop':
        chirp(600,247,0,.18,.085);
        chirp(1120,489,.014,.068,.056);
        hiss('bandpass',885,at,.115,.10,space);
        break;
      case 'relay':
      case 'clock':
      case 'gear':
        hiss('bandpass',name === 'clock' ? 1640 : 940,at,.049,.18,space,.003);
        tone(198,154,at,.085,.055,space,'triangle',.004);
        if(name === 'gear') hiss('lowpass',470,at+.097,.23,.15,space);
        break;
      case 'spark':
      case 'pebbles':
        for(const delay of [0,.049,.17]) hiss('highpass',1300,at+delay,.063,.18,space,.005);
        break;
      case 'creak':
        tone(168,80,at,.28,.087,space,'triangle',.045,.16,520);
        hiss('bandpass',645,at,.24,.158,space,.042,380);
        break;
    }
  }

  function retire(seconds){
    if(!current) return;
    const next = ctx.currentTime+.01;
    const old = current;
    current = null;
    level(old.music,0,next,seconds*.24);
    level(old.ambience,0,next,seconds*.24);
    old.bedSources.forEach(source => source.stop(next+seconds));
    // Disconnect after the scheduled fade even if the user switches places repeatedly.
    window.setTimeout(() => {
      for(const node of new Set([old.left,old.right,...old.ambientSides,old.music,old.ambience])) node.disconnect();
    },Math.ceil((seconds+.2)*1000));
  }

  function begin(place,at,cinematic){
    const [score,background,calls] = worlds[place] || worlds.exterior;
    retire(cinematic ? .35 : .85);
    const music = bus(musicBus,0);
    const ambience = bus(ambientBus,0);
    const track = {place,score,calls,music,ambience,beat:0,next:at+.07,nextCall:at+1.05,bedSources:[],
      left:onSide(music,-.22),right:onSide(music,.26),
      ambientSides:[onSide(ambience,-.56),onSide(ambience,.56)],duck:null};
    const fade = cinematic ? .23 : .38;
    level(music,.86,at,fade);
    level(ambience,.92,at,fade);
    background.forEach(name => startBed(name,at,track));
    current = track;
  }

  function update(place,duck=false){
    if(!playing()) return;
    const now = ctx.currentTime;
    const cinematic = place.startsWith('scene/');
    if(desired !== place){
      desired = place;
      desiredSince = now;
    }
    // Outdoors, linger briefly near regional boundaries to avoid interrupting the music.
    const room = window.CAMPUS_ROOMS?.some(entry => entry.id === place);
    if(!current || (current.place !== place && (cinematic || room || current.place.startsWith('scene/') || now-desiredSince >= .4))){
      begin(place,now+.018,cinematic);
    }
    if(current.duck !== duck){
      current.duck = duck;
      level(current.music,duck ? .52 : .88,now,.19);
      level(current.ambience,duck ? .56 : .94,now,.2);
    }
    if(pendingCue){
      const {scene,frame,speaker} = pendingCue;
      pendingCue = null;
      if(place === 'scene/'+scene) cue(scene,frame,speaker);
    }
    if(current.next < now-.1) current.next = now+.035;
    while(current.next < now+.17) playScoreStep(current,current.next);
    if(current.calls.length && now >= current.nextCall){
      const name = current.calls[Math.floor(random()*current.calls.length)];
      const side = current.ambientSides[random()<.5 ? 0 : 1];
      call(name,now+.025,side);
      const delay = name === 'clock' ? 1.15 : 2.2+random()*3.7;
      current.nextCall = now+delay;
    }
  }

  function step(surface){
    if(!playing() || volumes.effects === 0) return;
    const [filter,freq,length,volume,bump] = surfaces[surface] || surfaces.stone;
    const now = ctx.currentTime+.014;
    const side = effectSides[stepFoot];
    stepFoot ^= 1;
    const variation = .88+random()*.24;
    hiss(filter,freq*variation,now,length,volume*variation,side,.006,freq*.72);
    tone(bump*variation,bump*.59,now,.079,surface === 'carpet' ? .053 : .10,side,'sine',.004);
    if(surface === 'wet') hiss('highpass',1310,now+.03,.11,.072,side,.012,900);
  }

  function door(kind){
    if(!playing()) return;
    const at = ctx.currentTime+.017;
    if(kind === 'tram'){
      tone(660,652,at,.32,.12,effectsBus,'triangle',.008);
      tone(886,878,at+.13,.33,.096,effectsBus);
      hiss('lowpass',420,at+.24,.65,.26,effectsBus,.16,690);
      return;
    }
    if(kind === 'iron'){
      hiss('bandpass',1450,at,.16,.19,effectsBus,.01,690);
      tone(211,73,at+.05,.38,.16,effectsBus,'triangle',.012,.18,950);
    }else{
      call('creak',at+.038,effectSides[0]);
    }
    hiss('bandpass',1550,at,.048,.2,effectsBus,.005);
    tone(kind === 'iron' ? 145 : 101,56,at+.31,.145,.18,effectsBus,'triangle',.009);
    hiss('lowpass',618,at+.31,.09,.16,effectsBus,.007);
  }

  function cue(scene,frame,speaker){
    if(!playing()){
      if(enabled && !hidden) pendingCue = {scene,frame,speaker};
      return;
    }
    const at = ctx.currentTime+.025;
    if(frame === 0){
      if(scene === 'blackout'){
        tone(100,38,at,.83,.25,effectsBus,'triangle',.03,.65,610);
        hiss('bandpass',1530,at+.06,.61,.25,effectsBus,.09,180);
        tone(281,95,at+.15,.39,.135,effectsBus,'sawtooth',.024,.28,880);
        return;
      }
      if(scene === 'dawn'){
        for(const [key,delay] of [[65,0],[72,.16],[77,.35],[81,.55]]){
          note(key,at+delay,.62,.126,effectsBus,'glass',.64);
        }
        return;
      }
      const frequency = {garden:460,forest:255,marsh:205,ridge:389,observatory:534}[scene] || 319;
      tone(frequency,frequency*.98,at,.47,.16,effectsBus,'sine',.04,.24);
      tone(frequency*1.5,frequency*1.49,at+.13,.36,.09,effectsBus,'triangle',.037);
      if(scene === 'marsh') call('drop',at+.3,effectSides[1]);
      if(scene === 'ridge') hiss('bandpass',420,at+.08,.65,.16,effectsBus,.14,790);
    }else if(speaker.includes('Rádio')){
      hiss('bandpass',2250,at,.14,.23,effectsBus,.009,1170);
      tone(960,490,at+.024,.088,.075,effectsBus,'triangle',.012);
    }else{
      hiss('bandpass',830,at,.18,.103,effectsBus,.025,460);
      tone(315,290,at+.02,.12,.054,effectsBus);
    }
  }

  function feedback(kind){
    if(!playing()) return;
    const now = ctx.currentTime+.01;
    if(kind === 'ok'){
      tone(520,520,now,.11,.09,effectsBus);
      tone(698,705,now+.073,.18,.085,effectsBus);
    }else if(kind === 'no'){
      tone(221,163,now,.15,.12,effectsBus,'triangle');
    }else{
      tone(500,452,now,.054,.079,effectsBus,'sine',.005);
    }
  }

  return {
    ensure,configure,setHidden,update,step,door,cue,
    hasSoundscape:place => Object.hasOwn(worlds,place),
    ok:() => feedback('ok'),
    no:() => feedback('no'),
    tick:() => feedback('tick')
  };
})();
