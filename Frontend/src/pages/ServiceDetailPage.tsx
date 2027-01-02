import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  IndianRupee,
} from 'lucide-react'
import { SERVICES_CATALOG, type ServiceDetail } from '../data/servicesData'
import { STUDIO_WORKS } from '../data/works'
import { soundEngine } from '../audio/SoundEngine'

interface ServiceDetailPageProps {
  service: ServiceDetail
  onNavigatePath: (path: string) => void
  onStartProject: (scope?: string) => void
}

export function ServiceDetailPage({
  service,
  onNavigatePath,
  onStartProject,
}: ServiceDetailPageProps) {
  const relatedWorks = STUDIO_WORKS.filter((w) =>
    service.relatedWorkIds.includes(w.id),
  )
  const siblingServices = SERVICES_CATALOG.filter((s) => s.slug !== service.slug).slice(
    0,
    4,
  )

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-20 sm:pt-28 pb-16">
      {/* Top Breadcrumb + Hero */}
      <section className="px-4 sm:px-10 pb-12 sm:pb-16 border-b border-black/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500 mb-6">
            <button
              type="button"
              onClick={() => onNavigatePath('/')}
              className="hover:text-black cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigatePath('/services')}
              className="hover:text-black cursor-pointer"
            >
              Services
            </button>
            <span>/</span>
            <span className="text-black">{service.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2">
                <span
                  className="px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-black border border-black/15"
                  style={{ backgroundColor: service.accent }}
                >
                  {service.group} · {service.title}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.06]">
                {service.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-zinc-700 leading-relaxed max-w-2xl">
                {service.longDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClack()
                    onStartProject(`${service.title} (${service.startingInr})`)
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  <span>Talk to Our Engineers</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePath('/work')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#F3F1EC] border border-black/20 hover:border-black text-black font-medium text-sm transition-colors cursor-pointer"
                >
                  <span>See Completed Work</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Quick Specs Card */}
            <div className="lg:col-span-4 bg-[#09090B] text-[#F3F1EC] p-5 sm:p-6 border-2 border-black shadow-[4px_4px_0_#5A2FC4] sm:shadow-[8px_8px_0_#5A2FC4] space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-white/12">
                <img
                  src="/images/nutzy-mascot-transparent.png"
                  alt="NutzyCraft"
                  className="h-11 w-11 object-contain"
                />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#5EEAD4]">
                    NUTZYCRAFT INDIA POD
                  </div>
                  <div className="text-sm font-medium">Managed Delivery</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-zinc-400">
                    <IndianRupee className="h-3 w-3 text-[#5EEAD4]" />
                    <span>Starting At</span>
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-white">
                    {service.startingInr}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    or {service.startingUsd} USD
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-zinc-400">
                    <Clock className="h-3 w-3 text-[#B890FF]" />
                    <span>Typical Delivery</span>
                  </div>
                  <div className="mt-1 text-lg font-semibold text-white">
                    {service.timeline}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    Weekly live demos
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/12">
                <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                  CORE TECH STACK
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {service.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 bg-white/10 font-mono text-[10px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Build Deliverables Grid */}
      <section className="px-4 sm:px-10 py-12 sm:py-16 border-b border-black/10">
        <div className="max-w-6xl mx-auto">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            01 // WHAT WE DELIVER
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight mb-10">
            Everything included in {service.title}.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {service.deliverables.map((item, idx) => (
              <div
                key={item.title}
                className="bg-[#F3F1EC] border border-black/15 p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="font-mono text-xs font-semibold px-2 py-0.5 text-black"
                    style={{ backgroundColor: service.accent }}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-black">{item.title}</h3>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases + Delivery Process */}
      <section className="px-4 sm:px-10 py-12 sm:py-16 border-b border-black/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Real Business Use Cases */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                02 // COMMON USE CASES
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                What clients build with us.
              </h2>
            </div>

            <ul className="space-y-3">
              {service.useCases.map((uc) => (
                <li
                  key={uc}
                  className="flex items-start gap-3 bg-[#F3F1EC] border border-black/12 p-4 text-sm text-zinc-800"
                >
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-black"
                    style={{ backgroundColor: service.accent }}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>{uc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4-Step Delivery Process */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                03 // MANAGED EXECUTION
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                From idea to live production.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {service.process.map((p) => (
                <div
                  key={p.step}
                  className="bg-white border border-black/15 p-5 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-[#5A2FC4]">
                    STEP {p.step}
                  </span>
                  <h3 className="text-base font-semibold text-black">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related Completed Case Studies */}
      {relatedWorks.length > 0 && (
        <section className="px-4 sm:px-10 py-12 sm:py-16 border-b border-black/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                  04 // PROOF OF WORK
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                  Related completed projects.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePath('/work')}
                className="font-mono text-xs uppercase tracking-wider text-[#5A2FC4] hover:underline cursor-pointer"
              >
                View all case studies →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedWorks.map((work) => (
                <button
                  key={work.id}
                  type="button"
                  onClick={() => onNavigatePath(`/work/${work.id}`)}
                  className="group bg-[#09090B] text-[#F3F1EC] p-6 text-left flex flex-col justify-between gap-5 border border-black hover:-translate-y-1 transition-all cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                      <span style={{ color: work.accent }}>
                        {work.index} · {work.category}
                      </span>
                      <span>{work.sprint}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold group-hover:text-[#5EEAD4] transition-colors">
                      {work.title}
                    </h3>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed line-clamp-3">
                      {work.brief}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#B890FF]">
                    Read Case Study <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Other Services Switcher */}
      <section className="px-4 sm:px-10 pt-10 sm:pt-14">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              Explore More Services
            </span>
            <button
              type="button"
              onClick={() => onNavigatePath('/services')}
              className="inline-flex items-center gap-1 text-xs font-mono uppercase text-black hover:text-[#5A2FC4] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All Services
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {siblingServices.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => onNavigatePath(`/services/${s.slug}`)}
                className="p-4 bg-[#F3F1EC] border border-black/15 hover:border-black text-left transition-colors cursor-pointer"
              >
                <div className="font-mono text-[10px] text-zinc-500 uppercase">
                  {s.group} · {s.startingInr}
                </div>
                <div className="mt-1 font-semibold text-sm text-black">{s.title}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
