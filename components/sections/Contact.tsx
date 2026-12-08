import { DecorSlot, RoomFrame } from "@/components/experience/DecorSlot";
import { CutoutIcon } from "@/components/craft/Cutout";
import { CopyEmailButton } from "@/components/sections/CopyEmailButton";
import { analyticsEvents } from "@/lib/analytics";
import type { Profile, SiteCopy } from "@/lib/content";
import { WaveText } from "@/components/markdown/WaveText";

type ContactProps = {
  profile: Profile;
  heading: string;
  labels: SiteCopy["microcopy"]["contact"];
};

const EMAIL_ID = "contact-email";

// v8: the three actions look alike; v9: as taped collage labels, like every button on the site
const linkClass = "collage-btn font-mono text-label tracking-wide";

/*
 * The address itself is the biggest thing here: it works as a mailto link, and stays selectable
 * text when the clipboard is refused. Secondary actions sit in one row under it. v8 (user: "iletişim
 * kısmını genel siteye uygun olacak şekilde gözden geçir"): the heading on its own line like every other
 * section, the address and actions on the left, the painting hung on the right at the address's height.
 * v10: Fraunces sets the address wider than the old display face, so it steps down a size at each
 * width to stay on one line (it broke as "gmail.c / om").
 */
export function Contact({ profile, heading, labels }: ContactProps) {
  return (
    <section id="contact" aria-labelledby="contact-heading" data-time="dusk">
      <div className="relative mx-auto grid max-w-page gap-12 px-(--gutter) py-24 md:py-32 lg:grid-cols-12 lg:gap-8">
        <DecorSlot name="contact-right" side="right" />
        <h2 id="contact-heading" className="font-display text-h1 font-black lg:col-span-12">
          <WaveText text={heading} />
        </h2>

        <div className="flex flex-col gap-8 lg:col-span-7">
          <a
            id={EMAIL_ID}
            href={`mailto:${profile.email}`}
            data-umami-event={analyticsEvents.contactEmailClick}
            data-umami-event-method="mailto"
            className="sm:text-h3 font-display text-lead font-bold wrap-anywhere text-accent underline decoration-2 underline-offset-8 md:text-h2"
          >
            {profile.email}
          </a>

          <ul className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <li>
              <CopyEmailButton email={profile.email} targetId={EMAIL_ID} labels={labels} />
            </li>
            <li>
              <span className="collage-tape">
                <a
                  href={profile.linkedin}
                  data-umami-event={analyticsEvents.contactLinkedinClick}
                  lang="en"
                  className={linkClass}
                  data-paper="sky"
                >
                  <CutoutIcon icon="linkedin" text={labels.linkedin} />
                  <span aria-hidden="true">↗</span>
                </a>
              </span>
            </li>
            <li>
              {/* Brand names: lang="en" keeps Turkish uppercasing from turning them into "LİNKEDİN" */}
              <span className="collage-tape">
                <a href={profile.github} lang="en" className={linkClass} data-paper="rose">
                  <CutoutIcon icon="github" text={labels.github} />
                  <span aria-hidden="true">↗</span>
                </a>
              </span>
            </li>
          </ul>
        </div>
        {/* v3: a painting on the dusk wall; v8: beside the address, not under the heading */}
        <RoomFrame
          name="contact-painting"
          className="lg:col-span-4 lg:col-start-9 lg:justify-self-end"
        />
      </div>
    </section>
  );
}
