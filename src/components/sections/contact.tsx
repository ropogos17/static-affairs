import type { Dictionary } from "@/app/[locale]/dictionaries";
import { publicConfig } from "@/config/public";

export function Contact({ contact }: { contact: Dictionary["contact"] }) {
  const { bookingUrl, contactEmail } = publicConfig;
  const emailHref = contactEmail
    ? `mailto:${encodeURIComponent(contactEmail).replace("%40", "@")}`
    : undefined;
  const consultationEmailHref = emailHref
    ? `${emailHref}?subject=${encodeURIComponent(contact.consultationTitle)}`
    : undefined;
  const consultationHref = bookingUrl ?? consultationEmailHref;

  return (
    <div className="bg-surface-tint pb-2">
      <div className="page-container @container wrap-anywhere [&:lang(de)]:hyphens-auto">
        <section
          id="contact"
          aria-labelledby="contact-title"
          tabIndex={-1}
          className="grid scroll-mt-4 items-start gap-y-8 py-14 @min-[56rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] @min-[56rem]:gap-x-16 lg:py-24"
        >
          <div>
            <h2 id="contact-title" className="font-bold tracking-[-0.035em] lg:text-[2.5rem] xl:text-[2.75rem]">
              {contact.title}
            </h2>
            <p className="mt-4 max-w-[52ch] text-pretty xl:text-lg">{contact.description}</p>
            {consultationHref && (
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={consultationHref}
                  aria-describedby={bookingUrl ? undefined : "contact-email-guidance"}
                  className="inline-flex min-h-12 max-w-full items-center rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground no-underline hover:bg-primary-hover hover:text-primary-foreground active:bg-primary-hover active:text-primary-foreground lg:min-h-13 lg:px-6 lg:text-lg"
                >
                  {bookingUrl ? contact.bookingLink : contact.emailConsultationLink}
                </a>
                {emailHref && (
                  <a
                    href={emailHref}
                    aria-describedby="contact-email-guidance"
                    className="inline-block min-h-11 max-w-full py-2 font-semibold hyphens-none underline-offset-[0.3em]"
                  >
                    {contactEmail}
                  </a>
                )}
              </div>
            )}
            {emailHref && (
              <p id="contact-email-guidance" className="mt-3 max-w-[52ch] text-pretty">
                {contact.emailGuidance}
              </p>
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight lg:text-2xl">{contact.consultationTitle}</h3>
            <dl className="mt-3 divide-y divide-border-muted border-y border-border-muted">
              {contact.details.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-2 items-baseline gap-3 py-2">
                  <dt>{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
