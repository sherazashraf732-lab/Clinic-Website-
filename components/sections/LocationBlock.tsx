import { Car, Clock, MapPin, Train } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { MapBlock } from "@/components/ui/MapBlock";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { directionsUrl } from "@/lib/utils";

export function LocationBlock() {
  return (
    <section
      className="border-b border-ink/10 bg-paper py-section"
      id="location"
      aria-labelledby="location-heading"
    >
      <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
            Find us
          </p>
          <h2 id="location-heading" className="text-display-m font-semibold text-ink">
            North Lamar,
            <br />
            just north of 45th.
          </h2>
          <p className="prose-editorial mt-5">
            Suite 200 on the second floor. Free garage parking on level 2, with an
            accessible entrance on the north side of the building.
          </p>

          <dl className="mt-8 space-y-4 border-t border-ink/10 pt-6">
            <div className="flex gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                  Address
                </dt>
                <dd className="mt-0.5 text-[13.5px] text-ink">
                  {clinic.address.street}
                  <br />
                  {clinic.address.city}, {clinic.address.state} {clinic.address.zip}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                  Hours
                </dt>
                <dd className="mt-0.5 text-[13.5px] leading-relaxed text-ink">
                  Mon–Fri {clinic.hours.mon_fri}
                  <br />
                  Sat {clinic.hours.sat} · Sun closed
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Car
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                  Parking
                </dt>
                <dd className="mt-0.5 max-w-[36ch] text-[13.5px] leading-relaxed text-ink">
                  {clinic.parking}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Train
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                  Transit
                </dt>
                <dd className="mt-0.5 max-w-[36ch] text-[13.5px] leading-relaxed text-ink">
                  CapMetro route 335 stops three minutes from the door.
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap gap-2">
            <Button href={directionsUrl()} external size="sm" variant="secondary">
              Google Maps
            </Button>
            <Button href="/contact" size="sm" variant="quiet">
              Parking & access details
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <MapBlock className="aspect-[16/11] w-full lg:aspect-auto lg:h-full lg:min-h-[480px]" />
        </Reveal>
      </div>
    </section>
  );
}
