import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

export function useProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await base44.entities.Profile.filter(
        { created_by_id: user.id },
        { sort: "-created_date", limit: 1 },
      );
      return asItems(res)[0] || null;
    },
  });
}

export function useActivePlan() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["plan", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await base44.entities.WorkoutPlan.filter(
        { active: true },
        { sort: "-created_date", limit: 1 },
      );
      return asItems(res)[0] || null;
    },
  });
}

export function useActiveMealPlan() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["meal-plan", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await base44.entities.MealPlan.filter(
        { active: true },
        { sort: "-created_date", limit: 1 },
      );
      return asItems(res)[0] || null;
    },
  });
}

export function useExercises(filters = {}) {
  const query = {};
  if (filters.muscle) query.primary_muscle = filters.muscle;
  if (filters.equipment) query.equipment = filters.equipment;
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.search) query.name = { $regex: filters.search, $options: "i" };

  return useQuery({
    queryKey: ["exercises", query],
    queryFn: async () => {
      const res = await base44.entities.Exercise.filter(query, { sort: "name", limit: 200 });
      return asItems(res);
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useMealLogs(date) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["meal-logs", user?.id, date],
    enabled: !!user?.id && !!date,
    queryFn: async () => {
      const res = await base44.entities.MealLog.filter({ date }, { sort: "created_date", limit: 200 });
      return asItems(res);
    },
  });
}

export function useWorkoutLogs(date) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["workout-logs", user?.id, date],
    enabled: !!user?.id && !!date,
    queryFn: async () => {
      const res = await base44.entities.WorkoutLog.filter({ date }, { sort: "created_date", limit: 200 });
      return asItems(res);
    },
  });
}

export function useLogsBetween(start, end) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["logs-between", user?.id, start, end],
    enabled: !!user?.id && !!start && !!end,
    queryFn: async () => {
      const [meals, workouts] = await Promise.all([
        base44.entities.MealLog.filter({ date: { $gte: start, $lte: end } }, { limit: 500 }),
        base44.entities.WorkoutLog.filter({ date: { $gte: start, $lte: end } }, { limit: 500 }),
      ]);
      return { meals: asItems(meals), workouts: asItems(workouts) };
    },
  });
}