import Image from "next/image";
import Built from "@/components/Built";
import FoodMap from "@/components/FoodMap";
import Nav from "@/components/Nav";
import Opening from "@/components/Opening";
import { EDUCATION, EXPERIENCE, FOOD, INVOLVEMENT, MORE, PERSONAL, PROJECTS, SKILLS, TEXT_ONLY } from "@/lib/data";

const lead = "text-[clamp(25px,2.3vw,33px)] leading-[1.3] tracking-[-.01em]";
const label = "mb-[22px] font-normal text-muted";
const links = "flex flex-wrap gap-x-6 gap-y-1";

export default function Home() {
  return (
    <>
      <Nav />

      <main>
        <Opening projects={PROJECTS}>
          <div className="wrap">
            <h1 className={`${lead} max-w-[23em] text-pretty`}>
              I’m Daniel. <span className="text-muted">{PERSONAL.title}. {PERSONAL.bio}</span>
            </h1>
            <p className={`${links} mt-[18px]`}>
              <a href={`mailto:${PERSONAL.email}`} className="link">Email</a>
              <ExternalLink href={PERSONAL.github}>GitHub</ExternalLink>
              <ExternalLink href={PERSONAL.linkedin}>LinkedIn</ExternalLink>
              <ExternalLink href="/resume.pdf">Resume</ExternalLink>
            </p>
          </div>
        </Opening>

        <Built />

        <section className="pt-[clamp(40px,8vh,80px)] pb-[clamp(80px,14vh,140px)]">
          <div className="wrap">
            <h2 className={label}>Also</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-x-8 gap-y-12">
              {MORE.map((p) => (
                <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="rise group block min-w-0">
                  <div className="relative aspect-16/10 overflow-hidden rounded-xl bg-panel">
                    <Image
                      src={p.image}
                      alt={p.alt}
                      fill
                      unoptimized
                      className="object-cover object-left-top transition-transform duration-700 ease-settle group-hover:scale-[1.025]"
                    />
                    <span className="absolute inset-0 rounded-xl border border-ink/8" />
                  </div>
                  <h3 className="mt-4 text-[18px]">{p.name}</h3>
                  <p className="mt-0.5 text-muted">{p.summary}</p>
                </a>
              ))}
            </div>
            {TEXT_ONLY.map((p) => (
              <div key={p.name} className="rise mt-12 border-t border-line pt-5">
                <h3 className="text-[18px]"><ExternalLink href={p.url}>{p.name}</ExternalLink></h3>
                <p className="text-muted">{p.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="experience" className="scroll-mt-21 pb-[clamp(80px,14vh,140px)]">
          <div className="wrap">
            <h2 className={label}>Experience</h2>
            {EXPERIENCE.map((job) => (
              <Row key={job.org} side={job.period}>
                <h3 className="text-[18px]">{job.org}</h3>
                <p>{job.role}</p>
                <p className="mt-1 max-w-[40em] text-muted">{job.desc}</p>
              </Row>
            ))}
            {EDUCATION.map((e) => (
              <Row key={e.school} side={e.period}>
                <h3 className="text-[18px]">{e.school}</h3>
                <p>{e.degree}</p>
                <p className="mt-1 text-muted">{e.minor}</p>
              </Row>
            ))}
            <Row side="On campus">
              {INVOLVEMENT.map(({ org, role }) => (
                <p key={org}>{role ? `${org}, ${role}` : org}</p>
              ))}
            </Row>
            <Row side="Skills">
              {[SKILLS.languages, SKILLS.tools, SKILLS.spoken].map((list) => (
                <p key={list[0]}>{list.join(", ")}</p>
              ))}
            </Row>
          </div>
        </section>

        <section id="food" className="scroll-mt-21 pb-[clamp(80px,14vh,140px)]">
          <div className="wrap flex flex-wrap items-center gap-x-16 gap-y-7">
            <div className="min-w-0 flex-[0_1_340px]">
              <h2 className="mb-3.5 font-normal text-muted">Food</h2>
              <p className="text-[20px] font-medium">{FOOD.heading}</p>
              <p className="mt-2 text-muted">{FOOD.blurb}</p>
              <p className={`${links} mt-3`}>
                <ExternalLink href={FOOD.mapsList}>Google Maps list</ExternalLink>
                <ExternalLink href={FOOD.beli}>Beli @itsdaniel</ExternalLink>
              </p>
            </div>
            <FoodMap />
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-footer">
        <div className="wrap pt-[clamp(64px,11vh,110px)] pb-8">
          <h2 className={lead}>
            Let’s talk. <span className="text-muted">Open to research, internships, and interesting projects.</span>
          </h2>
          <p className={`${links} mt-[18px]`}>
            <a href={`mailto:${PERSONAL.email}`} className="link">{PERSONAL.email}</a>
            <ExternalLink href={PERSONAL.linkedin}>LinkedIn</ExternalLink>
            <ExternalLink href={PERSONAL.github}>GitHub</ExternalLink>
          </p>
          <p className="mt-[clamp(56px,10vh,100px)] flex flex-wrap justify-between gap-2 text-[15px] text-muted">
            <span>© {new Date().getFullYear()} {PERSONAL.name}</span>
            <span>{PERSONAL.location}</span>
          </p>
        </div>
      </footer>
    </>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link">
      {children}
    </a>
  );
}

function Row({ side, children }: { side: string; children: React.ReactNode }) {
  return (
    <article className="rise flex flex-wrap gap-x-16 gap-y-1 border-t border-line py-[22px]">
      <p className="max-w-full flex-[0_0_340px] text-muted">{side}</p>
      <div className="min-w-0 flex-[1_1_340px]">{children}</div>
    </article>
  );
}
