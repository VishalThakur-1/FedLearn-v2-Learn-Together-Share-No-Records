// Turns numbers into plain-English sentences so the results are easy to understand.
import { pct } from "./format.js";

export const guessRate = (sim) => 1 / (sim.partition?.classes?.length || 2);

export function resultSentence(sim) {
  const lines = [
    `${sim.n_clients} clinics learned together for ${sim.total_rounds} rounds and reached ${pct(sim.final_accuracy)} accuracy on test patients that none of them had trained on. ` +
      `Not one patient record was sent to the server: only the model's numbers travelled.`,
  ];
  if (sim.central_accuracy != null) {
    const diff = (sim.final_accuracy - sim.central_accuracy) * 100;
    const how =
      Math.abs(diff) < 0.5 ? "about the same as"
      : diff > 0 ? `${Math.abs(diff).toFixed(1)} points better than`
      : `${Math.abs(diff).toFixed(1)} points lower than`;
    lines.push(`For reference, one model trained on all records pooled together reached ${pct(sim.central_accuracy)}. Learning together was ${how} pooling the data.`);
  }
  return lines;
}

export function accuracyMeaning(sim) {
  const g = guessRate(sim);
  return `Accuracy is the share of test patients the model sorts into the right group. Random guessing would score about ${pct(g)}, so anything clearly above that means the model has learned something.`;
}
