export type ArmAnim =
  | 'swing' | 'wipe' | 'limp' | 'shield' | 'reach' | 'balance' | 'cap'
  | 'tuck' | 'umbrella' | 'hug' | 'guard' | 'shiver';
export type LegAnim = 'walk' | 'drag' | 'careful' | 'high' | 'crouch';
export type Prop = 'cap' | 'hood' | 'umbrella' | 'scarf';
export type Fx = 'sweat' | 'breath' | 'shake' | 'pushback' | 'flinch' | 'squint';
export type ParticleKind = 'dust' | 'leaves' | 'rain' | 'snow' | 'debris';

export type Level = {
  level: number;
  name: string;
  icon: string;
  look: string; // description, also the scene's aria-label
  adapt: string;
  pass: string;
  sky: [string, string]; // top, bottom
  ground: string;
  particles?: { kind: ParticleKind; count: number; vx: number; vy: number; color: string };
  pose: { lean: number; walk: number; front: ArmAnim; back: ArmAnim; legs: LegAnim; props: Prop[]; fx: Fx[] };
};

// Wind blows right → left: the character always walks into it.
export const LEVELS: Level[] = [
  {
    level: 1, name: 'Scorching heatwave', icon: '🔥',
    look: 'A white-hot sun fills the corner, the sky is bleached orange-white, heat haze warps everything and the ground is cracked dry.',
    adapt: 'Heavy dragging steps, sweat flung off the head, one arm wiping the brow, the other hanging limp, panting.',
    pass: 'Staggers into the shade, pours water over their head, steam rises, and they get back up.',
    sky: ['#fff1d6', '#f4a04a'], ground: '#b9824a',
    pose: { lean: 8, walk: 1.5, front: 'wipe', back: 'limp', legs: 'drag', props: [], fx: ['sweat'] },
  },
  {
    level: 2, name: 'Dust storm', icon: '🌪️',
    look: 'A hazy brown-orange sky, sand streaking sideways, the sun only a dim disc behind the dust.',
    adapt: 'Squinting, arm across the eyes, coughing, leaning into the wind as sand piles at the feet.',
    pass: 'Pushes through the dust wall, wipes their face, spits out sand and keeps walking.',
    sky: ['#a8774a', '#d9a066'], ground: '#9a6a3d',
    particles: { kind: 'dust', count: 260, vx: -9, vy: 0.4, color: 'rgba(120,80,40,0.55)' },
    pose: { lean: 12, walk: 1.2, front: 'shield', back: 'swing', legs: 'walk', props: [], fx: ['squint'] },
  },
  {
    level: 3, name: 'Freezing fog', icon: '🌫️',
    look: 'Thick grey-white fog hides the path, frost creeps over the ground and everything is muted.',
    adapt: 'Slow careful steps, one arm reaching ahead to feel the way, shivering, breath puffs in the cold.',
    pass: 'The fog thins, the path appears, they rub their hands together and stride out.',
    sky: ['#8d959c', '#c9cfd4'], ground: '#a8b4bc',
    pose: { lean: 4, walk: 1.6, front: 'reach', back: 'shiver', legs: 'careful', props: [], fx: ['breath', 'shake'] },
  },
  {
    level: 4, name: 'Strong gale', icon: '💨',
    look: 'A grey sky, clouds racing past, leaves and branches whipping across the screen.',
    adapt: 'Leaning forward, one hand clamped on the cap, the other arm out for balance, shoved back now and then.',
    pass: 'The cap blows off; they snatch it out of the air at the finish and jam it back on.',
    sky: ['#6d7681', '#aab2ba'], ground: '#5c6b4e',
    particles: { kind: 'leaves', count: 40, vx: -12, vy: 1.5, color: '#8a6b2f' },
    pose: { lean: 18, walk: 1.0, front: 'cap', back: 'balance', legs: 'walk', props: ['cap'], fx: ['pushback'] },
  },
  {
    level: 5, name: 'Cold driving rain', icon: '🌧️',
    look: 'A grey sky, rain slanting in hard, puddles everywhere with ripple rings.',
    adapt: 'Hood up, shoulders hunched, arms tucked tight, shivering, quick short steps through puddles.',
    pass: 'The rain eases; they pull the hood down, wring out a sleeve and shake off the water.',
    sky: ['#4f5963', '#7d8791'], ground: '#3d4a52',
    particles: { kind: 'rain', count: 220, vx: -7, vy: 16, color: 'rgba(200,215,230,0.6)' },
    pose: { lean: 10, walk: 0.75, front: 'tuck', back: 'tuck', legs: 'walk', props: ['hood'], fx: ['shake'] },
  },
  {
    level: 6, name: 'Downpour & flooding', icon: '🌊',
    look: 'A dark slate sky, dense rain, water rising to the ankles and flowing across the ground.',
    adapt: 'Umbrella held forward and wobbling in gusts, wading with high steps, slipping once and recovering.',
    pass: 'Climbs onto dry high ground, closes the umbrella and empties a shoe.',
    sky: ['#2c3640', '#56616b'], ground: '#2a3a44',
    particles: { kind: 'rain', count: 420, vx: -5, vy: 20, color: 'rgba(190,205,220,0.6)' },
    pose: { lean: 10, walk: 1.2, front: 'umbrella', back: 'balance', legs: 'high', props: ['umbrella'], fx: [] },
  },
  {
    level: 7, name: 'Thunderstorm', icon: '⛈️',
    look: 'Near-black clouds, flashes that light up the whole sky, heavy rain.',
    adapt: 'Hunched, umbrella braced in both hands, flinching at every flash, a steady determined pace.',
    pass: 'Pushes through one final flash onto a wet, calm road, umbrella raised in victory.',
    sky: ['#111419', '#353c45'], ground: '#1e262c',
    particles: { kind: 'rain', count: 480, vx: -8, vy: 22, color: 'rgba(180,195,215,0.55)' },
    pose: { lean: 14, walk: 1.0, front: 'umbrella', back: 'umbrella', legs: 'walk', props: ['umbrella'], fx: ['flinch'] },
  },
  {
    level: 8, name: 'Blizzard', icon: '❄️',
    look: 'A white-out sky, thick snow streaming sideways, drifts piling up and frost on the edges of the screen.',
    adapt: 'Scarf over the face, arms wrapped around the body, knees high through the drifts, breath puffing.',
    pass: 'Breaks out of the snow wall, shakes the snow off and steams as the sun hits.',
    sky: ['#b9c3cc', '#e8eef2'], ground: '#f2f6f8',
    particles: { kind: 'snow', count: 520, vx: -10, vy: 3, color: 'rgba(255,255,255,0.95)' },
    pose: { lean: 16, walk: 1.4, front: 'hug', back: 'hug', legs: 'high', props: ['scarf', 'hood'], fx: ['breath', 'shake'] },
  },
  {
    level: 9, name: 'Hurricane', icon: '🌀',
    look: 'A swirling dark green-grey sky, trees bent flat, debris and sheets of rain whipping past.',
    adapt: 'Leaning hard into the wind, one arm shielding the face, the other reaching ahead, shoved back and recovering.',
    pass: 'Grabs a signpost to steady, makes a final push, the wind drops and they stand tall and breathe out.',
    sky: ['#1d2a24', '#4a5a50'], ground: '#26332b',
    particles: { kind: 'debris', count: 70, vx: -18, vy: 2, color: '#6b5a3a' },
    pose: { lean: 30, walk: 1.1, front: 'shield', back: 'reach', legs: 'walk', props: ['hood'], fx: ['pushback', 'shake'] },
  },
  {
    level: 10, name: 'Lightning tornado', icon: '⚡',
    look: 'A grey spiralling tornado with gold lightning crackling inside it, a purple-black sky and debris orbiting the funnel.',
    adapt: 'Crouched low, both arms guarding the head, pulled back toward the funnel, slow heavy steps pushing on.',
    pass: 'Sprints and dives through as a bolt splits the funnel; it bursts into sparks and they rise into a golden sunrise, fist raised.',
    sky: ['#0d0812', '#2e2238'], ground: '#1a141f',
    particles: { kind: 'debris', count: 60, vx: -14, vy: 1, color: '#5a5060' },
    pose: { lean: 22, walk: 1.6, front: 'guard', back: 'guard', legs: 'crouch', props: [], fx: ['pushback', 'shake', 'flinch'] },
  },
];

export const levelFor = (d: number) => LEVELS[Math.min(10, Math.max(1, Math.round(d))) - 1];
