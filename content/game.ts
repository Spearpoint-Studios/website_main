export type Game = {
  title: string
  // The Roblox page for the game. While it is missing, every place that would
  // show a Play button sends people to the Discord instead.
  playUrl?: string
}

export const game: Game = {
  title: 'Dinosaur Roleplay',
}

// The dinosaurs that have skins, from release notes v0.2. The game has a few
// more dinosaurs than this.
export const dinosaurs = [
  'Acrocanthosaurus',
  'Aerosteon',
  'Allosaurus',
  'Ankylosaurus',
  'Baryonyx',
  'Carnotaurus',
  'Compsognathus',
  'Cryolophosaurus',
  'Iguanodon',
  'Kaprosuchus',
  'Majungasaurus',
  'Mosasaurus',
  'Pachyrhinosaurus',
  'Parasaurolophus',
  'Pentaceratops',
  'Spinosaurus',
  'Stegosaurus',
  'Tarbosaurus',
  'Tyrannosaurus Rex',
  'Tyrannotitan',
  'Velociraptor',
] as const

// Splits a list into rows of `size`, the last row taking what is left.
export function inRows<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size))
  return rows
}
