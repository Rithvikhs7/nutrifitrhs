import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const MealPlanSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    note: { type: "string" },
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day_index: { type: "number" },
          label: { type: "string" },
          meals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                meal_type: { type: "string" },
                title: { type: "string" },
                calories: { type: "number" },
                protein: { type: "number" },
                carbs: { type: "number" },
                fat: { type: "number" },
                items: { type: "array", items: { type: "string" } },
              },
              required: ["meal_type", "title", "calories", "protein", "carbs", "fat", "items"],
            },
          },
        },
        required: ["day_index", "label", "meals"],
      },
    },
  },
  required: ["title", "days"],
};

export const generateMealPlan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      goal: z.string().max(40),
      body_type: z.string().max(40),
      weight_kg: z.number().min(25).max(350),
      calorie_target: z.number().min(800).max(7000),
      protein_target: z.number().min(20).max(600),
      carb_target: z.number().min(0).max(1200),
      fat_target: z.number().min(10).max(400),
      preference: z.string().max(240).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const prompt = `You are a sports nutritionist building a 7-day meal plan for one person.

Profile: goal "${data.goal}", body type "${data.body_type}", body weight ${data.weight_kg} kg.
Daily targets: ${data.calorie_target} kcal, ${data.protein_target}g protein, ${data.carb_target}g carbs, ${data.fat_target}g fat.
${data.preference ? `Food preferences and restrictions: ${data.preference}.` : "No stated restrictions — use widely available whole foods."}

Rules:
- Return exactly 7 days, day_index 0 (Monday) through 6 (Sunday), with a realistic label for each.
- Each day has 4 meals: Breakfast, Lunch, Dinner, Snack.
- Every day's meals must add up to within 5% of the calorie target and land close to the protein target.
- Use ordinary, affordable foods with realistic portions; list 3-5 short ingredient items per meal.
- Keep meal titles short and appetising, like "Greek yoghurt & berry bowl".
- Vary the meals across the week; repeat at most one meal.
- The note is one or two sentences of practical advice for this goal.`;

    const result = await context
      .getBase44()
      .asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: MealPlanSchema,
      });

    return result;
  });

export const explainMuscle = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      muscle: z.string().max(40),
      goal: z.string().max(40),
      trained: z.array(z.string().max(80)).max(12),
    }),
  )
  .handler(async ({ data, context }) => {
    const prompt = `You are a strength coach explaining anatomy to a lifter whose main goal is "${data.goal}".
Muscle group: ${data.muscle}. Their current exercises for it: ${data.trained.length ? data.trained.join(", ") : "none yet"}.

Write 3 short paragraphs (max 60 words each) with no markdown headings and no bullet lists:
1. What this muscle does in plain language.
2. Why it matters for their specific goal.
3. One concrete programming or technique cue, referencing their current exercises where useful.
Be direct and specific. Never invent studies or numbers.`;

    const text = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { text: String(text || "") };
  });