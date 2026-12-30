// The idea of federated learning in four cards. Used on the Home page.
import { Building2, Lock, Repeat, Users } from "lucide-react";

const steps = [
  { icon: Users, title: "Split the patients",
    text: "The patient records of one dataset are shared out among several clinics. Each clinic only ever sees its own patients.", tone: "bg-azure-light text-azure" },
  { icon: Building2, title: "Each clinic learns",
    text: "Every clinic trains its own small model using only its own patients. Nobody else can see them.", tone: "bg-fed-light text-fed-dark" },
  { icon: Lock, title: "Share only numbers",
    text: "Clinics send the numbers their model learned to a server. The patient records never leave the clinic.", tone: "bg-central-light text-central" },
  { icon: Repeat, title: "Average and repeat",
    text: "The server averages all the models into one better model and sends it back. The cycle repeats for several rounds.", tone: "bg-loss-light text-loss" },
];

export default function HowItWorks() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <div key={s.title} className="card !p-4 sm:!p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className={`grid h-11 w-11 place-items-center rounded-xl ${s.tone}`}><s.icon size={22} /></div>
            <span className="text-3xl font-extrabold text-line">{i + 1}</span>
          </div>
          <h3 className="font-extrabold">{s.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.text}</p>
        </div>
      ))}
    </div>
  );
}
