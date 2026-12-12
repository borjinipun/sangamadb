import { computeRoi, ROI_ASSUMPTIONS, ROI_LIMITS, type RoiInput } from "@sangama/contracts"

/** Parse slider query params, falling back to ROI_LIMITS defaults. */
export function parseRoiInput(q: URLSearchParams): RoiInput {
  const def = (key: keyof typeof ROI_LIMITS): number => ROI_LIMITS[key].default
  const get = (key: keyof typeof ROI_LIMITS): number => {
    const v = Number(q.get(key))
    return Number.isFinite(v) && v >= ROI_LIMITS[key].min && v <= ROI_LIMITS[key].max
      ? v
      : def(key)
  }
  return { instances: get("instances"), incidents: get("incidents"), tasks: get("tasks"), hourlyRate: get("hourlyRate") }
}

export { computeRoi, ROI_ASSUMPTIONS, ROI_LIMITS }
