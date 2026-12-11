// Cinematic artwork generated for NutriFit. Shared across the app's screens.
export const ART = {
  hero: "https://media.base44.com/images/public/6b1b927170fd8b186ddd8c7e/125afa9f81d873187c032e75dbc347e3_generated_image.png",
  anatomy: "https://media.base44.com/images/public/6b1b927170fd8b186ddd8c7e/9bb939dd42355baaa805bbf835a3925b_generated_image.png",
  push: "https://media.base44.com/images/public/6b1b927170fd8b186ddd8c7e/2cb5b74ef13de2f9dab6b660336c3798_generated_image.png",
  pull: "https://media.base44.com/images/public/6b1b927170fd8b186ddd8c7e/f9a477af0cb0b4259e6780baeb85f4f9_generated_image.png",
  legs: "https://media.base44.com/images/public/6b1b927170fd8b186ddd8c7e/acf3d4119bbd555288c78d121087c405_generated_image.png",
};

export const POSTER_BY_GROUP = {
  Chest: ART.push,
  Back: ART.pull,
  Legs: ART.legs,
  Shoulders: ART.push,
  Arms: ART.pull,
  Core: ART.legs,
  Glutes: ART.legs,
  "Full Body": ART.hero,
  Cardio: ART.hero,
};

export function posterFor(muscleGroup) {
  return POSTER_BY_GROUP[muscleGroup] || ART.hero;
}