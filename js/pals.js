// What chests can contain. Each one is something the TEAS asks about, with a face, so
// even the prizes are worth remembering. Ids are saved on the phone: keep them stable.
const common = [
  ['bone', '🦴', 'Femur', 'The thigh bone, and the longest bone in the body.'],
  ['tooth', '🦷', 'Tooth', 'Enamel is the hardest substance in the body.'],
  ['ear', '👂', 'Ear', 'Three tiny bones carry sound: hammer, anvil and stirrup.'],
  ['eye', '👁️', 'Eye', 'The retina at the back turns light into nerve signals.'],
  ['nose', '👃', 'Nose', 'Warms, filters and moistens the air you breathe in.'],
  ['tongue', '👅', 'Tongue', 'A muscle covered in taste buds. It also starts the swallow.'],
  ['biceps', '💪', 'Biceps', 'Contracts to bend the elbow while the triceps relaxes.'],
  ['redcell', '🩸', 'Red Blood Cell', 'Carries oxygen on hemoglobin. No nucleus when mature.'],
  ['bacterium', '🦠', 'Bacterium', 'A single cell with no nucleus. Antibiotics can kill it.'],
  ['carb', '🍞', 'Carb', 'The body’s quickest fuel. It breaks down into simple sugars.'],
  ['fat', '🧈', 'Lipid', 'Stores energy long term and won’t mix with water.'],
  ['protein', '🥚', 'Protein', 'A chain of amino acids folded into a working shape.'],
  ['thermo', '🌡️', 'Thermometer', 'Body temperature is about 37 °C, or 98.6 °F.'],
  ['scale', '⚖️', 'Balance', 'Measures mass. Mass stays the same even on the Moon.'],
];
const rare = [
  ['lungs', '🫁', 'Lungs', 'Three lobes on the right, two on the left to fit the heart.'],
  ['kidney', '🫘', 'Kidney', 'About a million nephrons filter your blood all day.'],
  ['scope', '🔬', 'Microscope', 'Total magnification is eyepiece times objective.'],
  ['petri', '🧫', 'Control Group', 'Gets no treatment, so you have something to compare with.'],
  ['tube', '🧪', 'pH Test', 'Below 7 is acidic, 7 is neutral, above 7 is basic.'],
  ['water', '💧', 'Water', 'Polar, so it dissolves many things. Ice floats because it’s less dense.'],
  ['vaccine', '💉', 'Vaccine', 'Trains your immune system without making you sick first.'],
  ['steth', '🩺', 'Stethoscope', 'The lub-dub you hear is heart valves closing.'],
  ['battery', '🔋', 'Mitochondrion', 'Turns food energy into ATP, the cell’s fuel.'],
  ['soap', '🧼', 'Soap', 'Washing your hands is one of the best ways to stop germs.'],
];
const legendary = [
  ['heart', '🫀', 'Heart', 'Beats about 100,000 times a day, set by its own SA node.'],
  ['brain', '🧠', 'Brain', 'Around 2% of your weight, but it uses about 20% of your energy.'],
  ['dna', '🧬', 'DNA', 'A pairs with T, C pairs with G. Three letters code one amino acid.'],
  ['atom', '⚛️', 'Atom', 'Protons and neutrons in the middle, electrons around them.'],
  ['lamp', '🪔', 'Nightingale’s Lamp', 'Florence Nightingale used data to prove clean wards save lives.'],
  ['nurse', '🧑‍⚕️', 'Future Nurse', 'That’s you. Keep going.'],
];

export const PALS = Object.entries({ common, rare, legendary }).flatMap(([rarity, list]) =>
  list.map(([id, emoji, name, fact]) => ({ id, emoji, name, fact, rarity })));
