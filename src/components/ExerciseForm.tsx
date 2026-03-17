import { useState } from "react";
import { Exercise } from "@/types/workout";

interface Props {
  exercise?: Exercise;
  onSave: (values: any) => void;
  onCancel?: () => void;
  mode: "create" | "edit";
}

export default function ExerciseForm({ exercise, onSave, onCancel, mode }: Props) {
  const [name, setName] = useState(exercise?.name || "");
  const [sets, setSets] = useState(exercise?.sets || 3);
  const [reps, setReps] = useState(exercise?.reps || "12");
  const [loadKg, setLoadKg] = useState(exercise?.load_kg?.toString() || "");
  const [restSeconds, setRestSeconds] = useState(exercise?.rest_seconds || 60);
  const [notes, setNotes] = useState(exercise?.notes || "");
  const [videoUrl, setVideoUrl] = useState(exercise?.video_url || "");

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    onSave({
      name,
      sets,
      reps,
      load_kg: loadKg ? parseFloat(loadKg) : null,
      rest_seconds: restSeconds,
      notes: notes || null,
      video_url: videoUrl || null,
    });
  };

  const inputClass = "w-full h-8 px-2 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";
  const labelClass = "text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className={labelClass}>Nome do Exercício</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Supino Reto"
          required
          className={inputClass}
          autoFocus={mode === "create"}
        />
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div>
          <label className={labelClass}>Séries</label>
          <input type="number" value={sets} onChange={(e) => setSets(parseInt(e.target.value) || 0)} min={1} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Reps</label>
          <input type="text" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="12" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Carga (kg)</label>
          <input type="number" step="0.5" value={loadKg} onChange={(e) => setLoadKg(e.target.value)} placeholder="—" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Descanso (s)</label>
          <input type="number" value={restSeconds} onChange={(e) => setRestSeconds(parseInt(e.target.value) || 0)} min={0} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Link do Vídeo (YouTube)</label>
        <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Observações</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Dicas, variações..."
          rows={2}
          className="w-full px-2 py-1.5 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="h-8 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-opacity"
        >
          {mode === "create" ? "Adicionar" : "Salvar"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-8 px-4 text-muted-foreground text-xs rounded-lg hover:bg-secondary transition-colors">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
