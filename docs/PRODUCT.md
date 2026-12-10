# Static Affairs — Product Specification

Status: owner-confirmed MVP decisions are reflected below. Open decisions and
release inputs are tracked in section 10.

## 1. Product vision

Static Affairs is the personal business brand of an independent freelance software developer. The website is a business-first presentation of services, engineering work and professional background. Its primary conversion is a free 30-minute introductory consultation with a potential client.

The site should communicate technical competence, direct collaboration with an individual developer, and a thoughtful engineering approach. It must not imply a larger agency, a team, seniority, client experience or results that cannot be substantiated. It may also serve as a professional reference, but employment and working-student applications are not product objectives.

## 2. Audience and positioning

Confirmed by the owner:
- Potential clients include SMEs, startups and larger companies seeking freelance or subcontracted development.
- Target markets include Hungary and the DACH region.
- Static Affairs is a personal freelancer brand, not an agency.
- All three service areas are equally relevant.

Recommended launch focus (to validate through real inquiries):
- Prioritize SMEs and startups in messaging; remain open to larger-company subcontracting.
- Prioritize Germany and the broader German-speaking market for initial outreach, with Hungary as a parallel secondary market.
- Communicate in terms of customer problems and outcomes rather than a list of programming tools.

Suggested positioning, not final public copy: “Independent Software Engineering — Custom software, intelligent automation and connected systems.”

## 3. Services

Present these three service areas without an assumed ranking:

| Service | Example needs |
| --- | --- |
| Web Development | Business websites, custom web applications, startup MVPs and dashboards |
| AI & Automation | Workflow automation, document processing, LLM integrations and knowledge assistants |
| Backend & Integrations | API integration, backend services, data processing and connecting existing systems |

Examples describe offered capabilities, not completed client work or guaranteed outcomes. Detailed scope, pricing and delivery expectations are agreed per project. Public pricing is not required for MVP.

## 4. User journeys and conversion

- A potential client understands the offering and books a free 30-minute introductory consultation when booking is available.
- A technical decision-maker reviews relevant skills and any published case studies, then contacts the owner about a project or subcontracting opportunity.
- Direct email is always available as an alternative. If booking integration is delayed, the site may launch with email as its sole contact channel and a CTA to request the consultation by email.

Collect the visitor’s name, email address and a short project description. When booking is enabled, collect those details through the scheduling provider. For direct email, prompt the visitor to include the details in their message.

A simple external booking link is the preferred MVP approach. The provider, availability configuration and final CTA wording remain open. Publish a booking CTA once the link is working and the owner has approved the configuration. Describe only confirmed availability and consultation terms.

## 5. Information architecture

Recommended homepage structure (subject to owner approval):
1. Navigation: brand, Services, Work when projects are published, About, Contact, language switcher.
2. Hero: business positioning, concise value proposition and primary CTA.
3. Services: three core offerings and the problems they address.
4. Selected Work: relevant, genuine project examples and case-study links when approved projects exist.
5. Engineering Approach: how collaboration and quality assurance work, using only truthful claims.
6. About: personal introduction, relevant technical background and academic context as supporting credibility.
7. Contact: direct email and a booking link when available.
8. Footer: relevant professional links and legal pages.

At least one authentic case study is desirable. The site may launch with no case studies. Hide Selected Work and related navigation and CTAs if no projects are approved for publication. Provide a project overview and individual case-study pages when approved material is available. Case studies should explain the problem, context (personal, academic or client), the owner's contribution, relevant engineering decisions, verification and outcome. Clearly identify illustrative concepts and their status. Publish only substantiated references and project outcomes, and use only genuine metrics and screenshots.

The homepage section order and exact public copy are design/content decisions, not fixed implementation requirements.

## 6. Localization

Launch in English and German. English is the default, and the root URL (`/`) redirects to `/en`. Hungarian is a future extension.

Both launch languages should provide equivalent core content and localized metadata. Offer language navigation for published locales. Preserve the current page when switching languages if a translation exists. If a case study lacks a translation, retain the requested locale’s navigation and show the original article with a localized language notice.

## 7. MVP scope

- Responsive business homepage with services, personal introduction and clear contact options.
- Selected Work and authentic case studies when approved projects are available.
- English and German core content, with `/` redirecting to `/en`.
- Direct email and a free 30-minute introductory consultation. Include a working booking link when booking is enabled.
- Relevant professional links, when supplied and verified.
- Applicable legal and privacy information based on actual business and service-provider details, verified before launch.
- Search-friendly public pages, accessible navigation and the approved light, petrol-blue visual direction. Detailed design requirements will be documented separately.

### Out of scope for MVP

- Dedicated employer funnel, job-seeking CTAs or CV downloads as a required feature.
- AI portfolio assistant, chatbot, RAG or public LLM API.
- Custom booking backend, contact form, CRM, user accounts, database, CMS and admin dashboard, unless later justified by a real requirement.
- Blog, lab, dark mode and nonessential analytics or tracking.

## 8. Non-functional requirements

- Maintainable, minimal architecture and dependency choices, consistent with the actual repository and AGENTS.md.
- Responsive and keyboard-accessible UI; WCAG AA as the accessibility target, with manual checks as well as automation where useful.
- Fast loading, minimal unnecessary client-side JavaScript, and measured performance. Lighthouse Performance 95+ is an optimization goal. Launch acceptance requires evaluating performance and addressing or documenting material issues. Use LCP of 2.5 s or less, CLS of 0.1 or less, and INP of 200 ms or less as performance targets. Assess field metrics when appropriate real-user data is available.
- Localized page metadata, crawlable content, canonical/hreflang configuration where appropriate, sitemap and robots configuration for production.
- Privacy-conscious defaults: no unnecessary tracking or data collection, no exposed secrets, and review of external booking and hosting data processing before release.
- Existing GitHub Actions lint, type-check and production build checks must pass. Browser tests should cover routing (including the root redirect), language switching, navigation, the mobile menu, contact links, and booking links and project routes where applicable.
- Hosting must permit the intended business use; provider and budget remain open.

## 9. MVP acceptance criteria

- A new visitor can quickly identify who offers the services, which problems can be addressed, and how to get in touch.
- All three service areas are represented in clear, truthful language.
- The direct email link works on mobile and desktop. If booking is enabled, verify the booking CTA on both and test the flow end to end with the chosen provider without making unintended appointments. For an email-only launch, the consultation CTA leads to email.
- Each enabled contact path requests the visitor’s name, email address and a short project description.
- English and German have complete core content, correct page language, working navigation and localized metadata. The root redirects to `/en`. Untranslated case studies retain the requested locale’s navigation, display a localized language notice and identify the original article language programmatically.
- Published projects and claims are accurate, with context and personal contribution clearly described. Verify references and links and remove generic placeholders. Hide Selected Work if no approved projects are available.
- Key pages are usable on narrow and desktop viewports and by keyboard; accessibility and performance have been evaluated and material issues resolved or documented.
- Lint, typecheck, production build and relevant automated tests pass; hosted CI is verified for the release.
- The product owner approves all outstanding release inputs before public release, including domain, contact details, hosting, privacy and legal information, and booking configuration if booking is enabled.

## 10. Open product decisions and inputs

- Confirm initial market emphasis.
- Confirm homepage ordering, positioning and final CTA wording.
- Choose the booking provider and configure availability before enabling booking. Verify the provider's terms and privacy implications before enabling it.
- Supply actual business/legal identity, domain, business email and professional profile URLs; keep sensitive or non-public details out of the repository.
- Supply service copy, real project inventory, publishable assets and permissions for any client material.
- Decide whether a portrait and specific academic/technical details should appear publicly.
- Document detailed design requirements separately.
- Select business-appropriate hosting and budget before deployment.
- Decide whether and when an AI assistant would provide real business value after MVP.

## 11. Project context boundaries

This document defines what the product should achieve. It does not prescribe a new repository scaffold, dependency versions, implementation roadmap or agent tooling. The existing Next.js project, AGENTS.md and CI configuration are the technical baseline. Architecture and design decisions should be documented separately as they are agreed. Do not reinitialize the project or introduce features solely because they appeared in an earlier planning brief.
