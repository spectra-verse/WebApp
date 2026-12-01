import curated from "@/lib/models/curated-models.json";

export type CuratedModel = (typeof curated.models)[number];

/** Curated models grouped by the smallest memory (GB) they run comfortably on, ascending. */
export function modelsByMemory(models: CuratedModel[] = curated.models) {
  const tiers = new Map<number, CuratedModel[]>();
  for (const m of models) {
    const list = tiers.get(m.minMemoryGB) ?? [];
    list.push(m);
    tiers.set(m.minMemoryGB, list);
  }
  return [...tiers.entries()]
    .sort(([a], [b]) => a - b)
    .map(([memoryGB, list]) => ({
      memoryGB,
      models: [...list].sort((a, b) => a.sizeGB - b.sizeGB),
    }));
}

export const MODELS_UPDATED = curated.updated;
export const DEFAULT_MODEL = curated.models.find((m) => m.value === curated.defaultModel);
