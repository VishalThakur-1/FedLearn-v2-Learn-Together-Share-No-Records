// All talking to the backend happens in this one file.
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const getDashboard = () => api.get("/dashboard").then((r) => r.data);
export const getDatasets = () => api.get("/datasets").then((r) => r.data);
export const createSimulation = (body) => api.post("/simulations", body).then((r) => r.data);
export const getSimulation = (id) => api.get(`/simulations/${id}`).then((r) => r.data);
export const getSimulationMetrics = (id) => api.get(`/simulations/${id}/metrics`).then((r) => r.data);
export const getExperiments = () => api.get("/experiments").then((r) => r.data);
export const getExperiment = (id) => api.get(`/experiments/${id}`).then((r) => r.data);
export const deleteExperiment = (id) => api.delete(`/experiments/${id}`);
export const exportUrl = (id) => `/api/experiments/${id}/export`;

// Turn any error into a readable sentence for the user.
export function errMsg(e) {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join("; ");
  if (e?.code === "ERR_NETWORK" || !e?.response) return "Cannot reach the backend. Is the backend window still running?";
  return e.message || "Something went wrong.";
}
