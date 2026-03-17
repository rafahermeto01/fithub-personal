import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Camera, Trash2, ChevronDown, ChevronUp, Ruler, Scale, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Props {
  studentId: string;
}

const MEASUREMENT_FIELDS = [
  { key: "weight_kg", label: "Peso (kg)", step: "0.1" },
  { key: "height_cm", label: "Altura (cm)", step: "0.1" },
  { key: "body_fat_pct", label: "% Gordura", step: "0.1" },
  { key: "arm_cm", label: "Braço (cm)", step: "0.1" },
  { key: "chest_cm", label: "Peito (cm)", step: "0.1" },
  { key: "waist_cm", label: "Cintura (cm)", step: "0.1" },
  { key: "hip_cm", label: "Quadril (cm)", step: "0.1" },
  { key: "thigh_cm", label: "Coxa (cm)", step: "0.1" },
  { key: "calf_cm", label: "Panturrilha (cm)", step: "0.1" },
] as const;

const PHOTO_TYPES = [
  { type: "front", label: "Frente" },
  { type: "side", label: "Lado" },
  { type: "back", label: "Costas" },
] as const;

function calcIMC(weight?: number | null, height?: number | null): string {
  if (!weight || !height || height === 0) return "—";
  const heightM = height / 100;
  return (weight / (heightM * heightM)).toFixed(1);
}

export default function PhysicalAssessmentManager({ studentId }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [expandedAssessment, setExpandedAssessment] = useState<string | null>(null);
  const [showChart, setShowChart] = useState(false);

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ["physical-assessments", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("physical_assessments")
        .select("*")
        .eq("student_id", studentId)
        .order("assessment_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const { data: allPhotos = [] } = useQuery({
    queryKey: ["progress-photos", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("progress_photos")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const deleteAssessment = useMutation({
    mutationFn: async (id: string) => {
      // Delete photos from storage first
      const photos = allPhotos.filter((p: any) => p.assessment_id === id);
      for (const photo of photos) {
        await supabase.storage.from("progress-photos").remove([photo.storage_path]);
      }
      await supabase.from("progress_photos").delete().eq("assessment_id", id);
      const { error } = await supabase.from("physical_assessments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["physical-assessments"] });
      queryClient.invalidateQueries({ queryKey: ["progress-photos"] });
      toast({ title: "Avaliação removida." });
    },
  });

  // Chart data
  const chartData = [...assessments].reverse().map((a: any) => ({
    date: new Date(a.assessment_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    peso: a.weight_kg ? parseFloat(a.weight_kg) : null,
    gordura: a.body_fat_pct ? parseFloat(a.body_fat_pct) : null,
    imc: a.weight_kg && a.height_cm ? parseFloat((a.weight_kg / Math.pow(a.height_cm / 100, 2)).toFixed(1)) : null,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-display font-bold text-foreground">Avaliação Física</h4>
        <div className="flex gap-2">
          {assessments.length >= 2 && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowChart(!showChart)}
              className="h-8 px-3 bg-secondary text-foreground text-xs font-medium rounded-lg hover:bg-muted transition-colors flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> {showChart ? "Ocultar" : "Gráfico"}
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowForm(!showForm)}
            className="h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Nova Avaliação
          </motion.button>
        </div>
      </div>

      {/* Chart */}
      <AnimatePresence>
        {showChart && chartData.length >= 2 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
            <div className="bg-secondary/50 border border-border rounded-lg p-4">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-3">Evolução</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(0 0% 64%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(0 0% 64%)" }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(0 0% 10%)", border: "1px solid hsl(0 0% 14%)", borderRadius: "8px", fontSize: "12px" }}
                    labelStyle={{ color: "hsl(0 0% 98%)" }}
                  />
                  <Line type="monotone" dataKey="peso" stroke="hsl(75 100% 50%)" strokeWidth={2} dot={{ r: 3 }} name="Peso (kg)" connectNulls />
                  <Line type="monotone" dataKey="gordura" stroke="hsl(0 84% 60%)" strokeWidth={2} dot={{ r: 3 }} name="% Gordura" connectNulls />
                  <Line type="monotone" dataKey="imc" stroke="hsl(210 40% 60%)" strokeWidth={2} dot={{ r: 3 }} name="IMC" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Assessment Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
            <AssessmentForm
              studentId={studentId}
              trainerId={user!.id}
              onDone={() => { setShowForm(false); queryClient.invalidateQueries({ queryKey: ["physical-assessments"] }); }}
              onCancel={() => setShowForm(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assessments List */}
      {isLoading ? (
        <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />)}</div>
      ) : assessments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6">
          <Ruler className="w-6 h-6 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Nenhuma avaliação registrada.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {assessments.map((a: any) => {
            const isExpanded = expandedAssessment === a.id;
            const photos = allPhotos.filter((p: any) => p.assessment_id === a.id);
            return (
              <div key={a.id} className="bg-secondary/50 border border-border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-3">
                  <button onClick={() => setExpandedAssessment(isExpanded ? null : a.id)} className="flex items-center gap-3 flex-1 text-left">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Scale className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{new Date(a.assessment_date).toLocaleDateString("pt-BR")}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {a.weight_kg ? `${a.weight_kg}kg` : "—"} · IMC: {calcIMC(a.weight_kg, a.height_cm)} · {a.body_fat_pct ? `${a.body_fat_pct}%` : "—"} gordura
                      </p>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground ml-auto" /> : <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />}
                  </button>
                  <button onClick={() => { if (confirm("Remover avaliação?")) deleteAssessment.mutate(a.id); }}
                    className="p-1.5 rounded hover:bg-destructive/10 ml-2"><Trash2 className="w-3.5 h-3.5 text-destructive" /></button>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="px-3 pb-3">
                        {/* Measurements Grid */}
                        <div className="grid grid-cols-3 gap-2 mb-3">
                          {MEASUREMENT_FIELDS.map((f) => (
                            <div key={f.key} className="bg-background/50 rounded-md p-2 text-center">
                              <p className="text-[9px] uppercase tracking-wider font-semibold text-muted-foreground">{f.label}</p>
                              <p className="text-sm font-bold text-foreground tabular-nums">{a[f.key] ?? "—"}</p>
                            </div>
                          ))}
                          <div className="bg-primary/10 rounded-md p-2 text-center">
                            <p className="text-[9px] uppercase tracking-wider font-semibold text-primary">IMC</p>
                            <p className="text-sm font-bold text-primary tabular-nums">{calcIMC(a.weight_kg, a.height_cm)}</p>
                          </div>
                        </div>

                        {a.notes && (
                          <p className="text-xs text-muted-foreground italic mb-3 bg-background/50 p-2 rounded-md">"{a.notes}"</p>
                        )}

                        {/* Photos */}
                        {photos.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-2">Fotos de Progresso</p>
                            <div className="grid grid-cols-3 gap-2">
                              {photos.map((photo: any) => {
                                const url = supabase.storage.from("progress-photos").getPublicUrl(photo.storage_path).data.publicUrl;
                                return (
                                  <div key={photo.id} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
                                    <img src={url} alt={photo.photo_type} className="w-full h-full object-cover" />
                                    <span className="absolute bottom-1 left-1 text-[9px] uppercase tracking-wider font-semibold bg-background/80 text-foreground px-1.5 py-0.5 rounded">
                                      {photo.photo_type === "front" ? "Frente" : photo.photo_type === "side" ? "Lado" : "Costas"}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Assessment Form ─────────────────────────────────────────────────
function AssessmentForm({ studentId, trainerId, onDone, onCancel }: {
  studentId: string; trainerId: string; onDone: () => void; onCancel: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<{ type: string; file: File }[]>([]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentPhotoType, setCurrentPhotoType] = useState("");

  const handlePhotoSelect = (type: string) => {
    setCurrentPhotoType(type);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentPhotoType) {
      setPhotos((prev) => [...prev.filter((p) => p.type !== currentPhotoType), { type: currentPhotoType, file }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      // Create assessment
      const payload: Record<string, any> = {
        trainer_id: trainerId,
        student_id: studentId,
        notes: notes || null,
      };
      MEASUREMENT_FIELDS.forEach((f) => {
        if (values[f.key]) payload[f.key] = parseFloat(values[f.key]);
      });

      const { data: assessment, error } = await supabase
        .from("physical_assessments")
        .insert(payload as any)
        .select()
        .single();
      if (error) throw error;

      // Upload photos
      for (const photo of photos) {
        const ext = photo.file.name.split(".").pop();
        const path = `${trainerId}/${studentId}/${assessment.id}_${photo.type}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("progress-photos").upload(path, photo.file);
        if (uploadErr) throw uploadErr;

        await supabase.from("progress_photos").insert({
          assessment_id: assessment.id,
          student_id: studentId,
          trainer_id: trainerId,
          photo_type: photo.type,
          storage_path: path,
        });
      }

      queryClient.invalidateQueries({ queryKey: ["progress-photos"] });
      toast({ title: "Avaliação registrada!" });
      onDone();
    } catch (e: any) {
      toast({ title: "Erro", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full h-8 px-2 bg-background border border-border rounded-md text-sm text-foreground tabular-nums focus:outline-none focus:ring-1 focus:ring-primary text-center";

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-4">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nova Avaliação Física</p>

      {/* Measurements */}
      <div className="grid grid-cols-3 gap-2">
        {MEASUREMENT_FIELDS.map((f) => (
          <div key={f.key}>
            <label className="text-[9px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1">{f.label}</label>
            <input type="number" step={f.step} value={values[f.key] || ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              className={inputClass} placeholder="—" />
          </div>
        ))}
        {/* IMC calculated */}
        <div>
          <label className="text-[9px] uppercase tracking-wider font-semibold text-primary block mb-1">IMC (auto)</label>
          <div className="h-8 flex items-center justify-center bg-primary/10 border border-primary/20 rounded-md text-sm font-bold text-primary tabular-nums">
            {calcIMC(values.weight_kg ? parseFloat(values.weight_kg) : null, values.height_cm ? parseFloat(values.height_cm) : null)}
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="text-[9px] uppercase tracking-wider font-semibold text-muted-foreground block mb-1">Observações</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notas sobre a avaliação..."
          className="w-full px-2 py-1.5 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
      </div>

      {/* Photo Upload */}
      <div>
        <p className="text-[9px] uppercase tracking-wider font-semibold text-muted-foreground mb-2">Fotos de Progresso</p>
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        <div className="grid grid-cols-3 gap-2">
          {PHOTO_TYPES.map((pt) => {
            const photo = photos.find((p) => p.type === pt.type);
            return (
              <button key={pt.type} onClick={() => handlePhotoSelect(pt.type)} type="button"
                className="aspect-[3/4] rounded-lg border-2 border-dashed border-border hover:border-primary/30 flex flex-col items-center justify-center gap-1 transition-colors overflow-hidden relative">
                {photo ? (
                  <img src={URL.createObjectURL(photo.file)} alt={pt.label} className="w-full h-full object-cover absolute inset-0" />
                ) : (
                  <>
                    <Camera className="w-5 h-5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground font-medium">{pt.label}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <motion.button whileTap={{ scale: 0.95 }} onClick={handleSubmit} disabled={saving}
          className="h-9 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg disabled:opacity-50">
          {saving ? "Salvando..." : "Salvar Avaliação"}
        </motion.button>
        <button onClick={onCancel} className="h-9 px-4 text-muted-foreground text-xs rounded-lg hover:bg-secondary transition-colors">Cancelar</button>
      </div>
    </div>
  );
}
