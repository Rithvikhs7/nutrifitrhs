import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/** Set-by-set logging for one training day, shared by the home list and the tracker. */
export function useSetTracking({ date, dayIndex, focus, logs = [] }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["workout-logs"] });
    qc.invalidateQueries({ queryKey: ["logs-between"] });
    qc.invalidateQueries({ queryKey: ["plan"] });
  };

  const record = (ex, setsDone, done) => ({
    date,
    day_index: dayIndex,
    focus,
    exercise_id: ex.exercise_id,
    exercise_name: ex.name,
    muscle: ex.muscle,
    sets_target: ex.sets,
    sets_done: setsDone,
    done,
  });

  async function setSets(ex, n) {
    setBusy(ex.exercise_id);
    const log = logs.find((l) => l.exercise_id === ex.exercise_id);
    if (log) {
      await base44.entities.WorkoutLog.update(log.id, { sets_done: n, done: n >= ex.sets });
    } else {
      await base44.entities.WorkoutLog.create(record(ex, n, n >= ex.sets));
    }
    await refresh();
    setBusy(null);
  }

  async function toggleDone(ex) {
    const log = logs.find((l) => l.exercise_id === ex.exercise_id);
    setBusy(ex.exercise_id);
    if (log) {
      const done = !log.done;
      await base44.entities.WorkoutLog.update(log.id, {
        done,
        sets_done: done ? ex.sets : log.sets_done,
      });
    } else {
      await base44.entities.WorkoutLog.create(record(ex, ex.sets, true));
    }
    await refresh();
    setBusy(null);
  }

  return { setSets, toggleDone, busy };
}