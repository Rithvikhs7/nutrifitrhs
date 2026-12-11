// The anatomy atlas: 11 muscle groups, their actions and coaching cues.
export const MUSCLES = [
  {
    id: "chest",
    name: "Chest",
    latin: "Pectoralis major & minor",
    view: "front",
    summary:
      "The two fan-shaped slabs across the front of the ribcage. They pull the arms across the body and drive every pushing pattern — press, fly, push-up.",
    actions: ["Shoulder horizontal adduction", "Shoulder flexion", "Internal rotation"],
    why: "A strong chest carries pressing strength into every upper-body lift and gives the torso its front-facing shape.",
    cue: "Think 'elbows to hips' on the press instead of 'push the bar up' — the pec does the work when the arm travels across the body.",
  },
  {
    id: "back",
    name: "Back",
    latin: "Latissimus dorsi, trapezius, rhomboids",
    view: "back",
    summary:
      "The widest muscle in the body paired with the mid-back retractors. Together they pull the arm down and back, and hold the shoulder blade where it belongs.",
    actions: ["Shoulder extension", "Shoulder adduction", "Scapular retraction & depression"],
    why: "A developed back is what makes a physique look wide, and it protects the shoulder in every press you do.",
    cue: "Start a pull by setting the shoulder blade down and back, then let the elbow finish the job.",
  },
  {
    id: "shoulders",
    name: "Shoulders",
    latin: "Deltoideus (anterior, lateral, posterior)",
    view: "front",
    summary:
      "Three heads wrapping the shoulder joint. The front raises the arm, the side lifts it out, the rear pulls it back — three different jobs, three different angles.",
    actions: ["Abduction", "Flexion", "Extension", "External rotation"],
    why: "Balanced delts widen the frame and keep the joint healthy under heavy pressing and pulling.",
    cue: "Raise with the elbow leading, not the hand — and stop at shoulder height so the trap doesn't take over.",
  },
  {
    id: "biceps",
    name: "Biceps",
    latin: "Biceps brachii & brachialis",
    view: "front",
    summary:
      "Two-headed elbow flexor on the front of the arm. It bends the elbow and turns the palm up, which is why a supinated curl feels strongest.",
    actions: ["Elbow flexion", "Forearm supination"],
    why: "Direct biceps work adds arm size and carries over to every row, pull-up and carry you perform.",
    cue: "Keep the elbow pinned at your side and squeeze at the top instead of swinging the weight up.",
  },
  {
    id: "triceps",
    name: "Triceps",
    latin: "Triceps brachii (long, lateral, medial heads)",
    view: "back",
    summary:
      "Two-thirds of your upper arm. Three heads straighten the elbow, and the long head also crosses the shoulder, so overhead work hits it differently.",
    actions: ["Elbow extension", "Shoulder extension (long head)"],
    why: "Triceps dominate pressing strength and arm size — more than the biceps do.",
    cue: "Lock the upper arm still and finish every rep with a hard straight-arm squeeze.",
  },
  {
    id: "forearms",
    name: "Forearms",
    latin: "Wrist flexors, extensors & brachioradialis",
    view: "front",
    summary:
      "The grip engine. Dozens of small muscles control the wrist and fingers, and the brachioradialis adds thickness on the thumb side.",
    actions: ["Wrist flexion & extension", "Grip", "Elbow flexion (brachioradialis)"],
    why: "Grip is the limiting factor on deadlifts, rows and pull-ups — a stronger forearm means more reps everywhere.",
    cue: "Train the forearms at the end of a session, and hold the last rep of every carry for time.",
  },
  {
    id: "abs",
    name: "Core",
    latin: "Rectus abdominis, obliques & transverse abdominis",
    view: "front",
    summary:
      "A layered cylinder around the trunk. It flexes the spine, resists extension and rotation, and transfers force between the legs and arms.",
    actions: ["Spinal flexion", "Anti-extension", "Rotation & anti-rotation"],
    why: "Visible abs are made in the kitchen, but a trained core is what keeps heavy squats and presses stable.",
    cue: "Exhale and pull the ribs toward the pelvis — a braced core, not a sucked-in stomach.",
  },
  {
    id: "glutes",
    name: "Glutes",
    latin: "Gluteus maximus, medius & minimus",
    view: "back",
    summary:
      "The largest muscle group in the body. The maximus extends the hip, the medius stabilises it — together they power every sprint, squat and hinge.",
    actions: ["Hip extension", "Hip abduction", "External rotation"],
    why: "Strong glutes drive deadlifts and squats, and fix the lower-back compensation that comes from sitting all day.",
    cue: "Finish a hip thrust by tucking the tailbone slightly — that last inch is where the glute actually fires.",
  },
  {
    id: "quads",
    name: "Quads",
    latin: "Quadriceps femoris (four heads)",
    view: "front",
    summary:
      "Four muscles on the front of the thigh that straighten the knee; the rectus femoris also flexes the hip.",
    actions: ["Knee extension", "Hip flexion (rectus femoris)"],
    why: "The quads carry the bulk of leg-day volume and are the main driver of squatting strength.",
    cue: "Sit down between your hips rather than pushing them back — depth loads the quad, not just the hip.",
  },
  {
    id: "hamstrings",
    name: "Hamstrings",
    latin: "Biceps femoris, semitendinosus, semimembranosus",
    view: "back",
    summary:
      "The back of the thigh. They bend the knee and extend the hip, which makes them the bridge between squatting and hinging patterns.",
    actions: ["Knee flexion", "Hip extension"],
    why: "Hamstrings are the most commonly injured muscle in lifting — training them through both hip and knee actions keeps them resilient.",
    cue: "Hinge with a soft knee and push the hips back until you feel a stretch, not a pull, in the hamstring.",
  },
  {
    id: "calves",
    name: "Calves",
    latin: "Gastrocnemius & soleus",
    view: "back",
    summary:
      "Two muscles stacked on the back of the lower leg. The gastrocnemius works with a straight knee, the soleus with a bent knee.",
    actions: ["Ankle plantarflexion", "Knee flexion (gastrocnemius)"],
    why: "Calves absorb landing force and finish every jump, sprint and heavy carry — and they respond to slow, loaded reps.",
    cue: "Pause two seconds at the bottom stretch and at the top squeeze; bouncing skips the work.",
  },
];

export const MUSCLE_BY_ID = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
export const MUSCLE_NAMES = MUSCLES.map((m) => m.name);

// Exercise records use these labels for their primary_muscle field.
export const QUERY_MUSCLE_BY_ID = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  abs: "Abs",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
};

// Maps an exercise's muscle label back to an atlas region id.
export const MUSCLE_ID_BY_NAME = {
  Chest: "chest",
  Back: "back",
  Shoulders: "shoulders",
  Biceps: "biceps",
  Triceps: "triceps",
  Forearms: "forearms",
  Abs: "abs",
  Core: "abs",
  Glutes: "glutes",
  Quads: "quads",
  Hamstrings: "hamstrings",
  Calves: "calves",
};