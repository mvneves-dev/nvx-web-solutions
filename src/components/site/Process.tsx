import { processSteps } from "@/lib/site";
import { Reveal } from "./Reveal";

export function ProcessSteps() {
  return (
    <ol className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      <Reveal variant="line" className="absolute left-0 right-0 top-[2.1rem] hidden h-px metal-line lg:block" />
      {processSteps.map((step, i) => (
        <li key={step.title} className="relative">
          <Reveal delay={i * 120} className="spotlight tilt relative h-full rounded-2xl glass p-6 pt-5 card-interactive">
            <span className="relative z-10 grid size-12 place-items-center rounded-full bg-metal-gradient font-display text-base font-bold text-primary-foreground shadow-metal">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-6 text-lg font-semibold uppercase tracking-wide text-foreground">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
