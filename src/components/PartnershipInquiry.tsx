import { ArrowRight, Coffee, MessageSquareText, PackageCheck, Store } from "lucide-react";
import { useState, type FormEvent } from "react";
import { cmsInquiryInterests, type CmsInquiryInterest } from "@/lib/cms-types";
import { submitCmsInquiry } from "@/lib/cms-server";
import { textData, tx } from "@/lib/site-text";

const partnershipOptions = textData("inquiry.partnershipOptions", [
  {
    interest: "Wholesale & supply",
    title: "Coffee supply",
    detail: "Green, roasted and ground formats",
    Icon: Coffee,
  },
  {
    interest: "Retail distribution",
    title: "Retail partnerships",
    detail: "Distribution for your market",
    Icon: Store,
  },
  {
    interest: "Private label",
    title: "Private label",
    detail: "A considered fit for your brand",
    Icon: PackageCheck,
  },
] as const);

const responseSteps = textData("inquiry.responseSteps", [
  ["01", "Share the essentials", "Tell us about your market and what you need."],
  ["02", "Find the right fit", "Choose a coffee format that suits your goals."],
  ["03", "Talk through next steps", "Our team will follow up by email."],
] as const);

export type PartnershipInquiryContent = {
  eyebrow?: string;
  title?: string;
  body?: string;
  formEyebrow?: string;
  formTitle?: string;
  formBody?: string;
};

export function PartnershipInquiry({
  contactEmail,
  contactPhone,
  contactAddress,
  compact = false,
  initialInterest = cmsInquiryInterests[0],
  content,
}: {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  compact?: boolean;
  initialInterest?: CmsInquiryInterest;
  content?: PartnershipInquiryContent;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState("");
  const [inquirySent, setInquirySent] = useState(false);
  const [interest, setInterest] = useState<CmsInquiryInterest>(initialInterest);

  const submitInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSubmitting(true);
    setInquiryError("");
    setInquirySent(false);
    try {
      await submitCmsInquiry({
        data: {
          name: String(values.get("name") ?? ""),
          email: String(values.get("email") ?? ""),
          organization: String(values.get("organization") ?? ""),
          country: String(values.get("country") ?? ""),
          orderVolume: String(values.get("orderVolume") ?? ""),
          interest,
          message: String(values.get("message") ?? ""),
        },
      });
      form.reset();
      setInquirySent(true);
    } catch (reason) {
      setInquiryError(
        reason instanceof Error
          ? reason.message
          : "Your inquiry could not be sent. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`partnership-layout ${compact ? "partnership-contact-layout" : ""}`}
      id={compact ? undefined : "partnership-inquiry"}
    >
      <div className="partnership-copy">
        <p className="section-kicker">
          {content?.eyebrow || (compact ? tx("inquiry.c49bb4", "Get in touch") : tx("inquiry.6a6717", "Work with Ikamba"))}
        </p>
        <h2>
          {content?.title ||
            (compact
              ? tx("inquiry.74102c", "Tell us how we can reach you")
              : tx("inquiry.5b59da", "From one conversation to a lasting coffee partnership"))}
        </h2>
        <p>
          {content?.body ||
            (compact
              ? tx("inquiry.9d279a", "Share a few details and our team will be in touch.")
              : tx("inquiry.b1da78", "Whether you need coffee supply, a retail format or a long-term distribution partner, our team will shape a clear next step around your market."))}
        </p>
        {!compact && (
          <div className="partnership-options" aria-label="Partnership opportunities">
            {partnershipOptions.map(({ interest: option, title, detail, Icon }) => (
              <button
                type="button"
                key={option}
                className={`partnership-option ${interest === option ? "is-selected" : ""}`}
                aria-pressed={interest === option}
                onClick={() => setInterest(option)}
              >
                <Icon size={20} />
                <strong>{title}</strong>
                <span>{detail}</span>
              </button>
            ))}
          </div>
        )}
        <div className="partnership-next-steps">
          <p>{tx("inquiry.51ecc5", "What happens next")}</p>
          <ol>
            {responseSteps.map(([number, title, description]) => (
              <li key={number}>
                <span>{number}</span>
                <div>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="partnership-contact-details">
          <p>{tx("inquiry.41f585", "Contact Ikamba")}</p>
          <ul>
            <li>
              <span>{tx("inquiry.77064d", "Phone")}</span>
              <a href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a>
            </li>
            <li>
              <span>{tx("inquiry.84add5", "Email")}</span>
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </li>
            <li>
              <span>{tx("inquiry.d70f93", "Address")}</span>
              <address>{contactAddress}</address>
            </li>
          </ul>
        </div>
      </div>
      <form
        className={`contact-form ${compact ? "contact-form-compact" : ""}`}
        onSubmit={(event) => void submitInquiry(event)}
      >
        <div className="contact-form-heading">
          <span className="contact-form-icon">
            <MessageSquareText size={19} aria-hidden="true" />
          </span>
          <div>
            <p>{content?.formEyebrow || (compact ? tx("inquiry.e7c424", "GENERAL ENQUIRY") : tx("inquiry.7e2e24", "PARTNERSHIP ENQUIRY"))}</p>
            <h3>
              {content?.formTitle ||
                (compact ? tx("inquiry.1d4e96", "Tell us what you have in mind") : tx("inquiry.8c9a8b", "Let's find the right fit"))}
            </h3>
            <span>{content?.formBody || tx("inquiry.9d279a", "Share a few details and our team will be in touch.")}</span>
          </div>
        </div>
        <label>
          {tx("inquiry.eeb692", "Full name")}<input name="name" required maxLength={120} placeholder="Your name" autoComplete="name" />
        </label>
        <label>
          {tx("inquiry.432057", "Work email")}<input
            name="email"
            type="email"
            required
            maxLength={254}
            placeholder="you@company.com"
            autoComplete="email"
          />
        </label>
        <label>
          {tx("inquiry.4bd18f", "Company name ")}{compact ? <span className="contact-field-optional">{tx("inquiry.0c6c41", "Optional")}</span> : null}
          <input
            name="organization"
            required={!compact}
            maxLength={160}
            placeholder="Your company"
            autoComplete="organization"
          />
        </label>
        {!compact && (
          <>
            <label>
              {tx("inquiry.d523eb", "Country")}<input
                name="country"
                required
                maxLength={100}
                placeholder="Your country"
                autoComplete="country-name"
              />
            </label>
            <label>
              {tx("inquiry.e7d5fa", "Estimated order volume ")}<span className="contact-field-optional">{tx("inquiry.0c6c41", "Optional")}</span>
              <input name="orderVolume" maxLength={120} placeholder="Share an estimate if known" />
            </label>
          </>
        )}
        <label>
          {compact ? tx("inquiry.d99615", "How can we help?") : tx("inquiry.1c810c", "Partnership interest")}
          <select
            name="interest"
            value={interest}
            onChange={(event) => {
              const next = cmsInquiryInterests.find((option) => option === event.target.value);
              if (next) setInterest(next);
            }}
          >
            {cmsInquiryInterests.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="contact-form-message">
          {tx("inquiry.68f414", "Message")}<textarea
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={4000}
            placeholder="Tell us about your project"
          />
        </label>
        {(inquiryError || inquirySent) && (
          <p className={inquiryError ? "contact-error" : "contact-success"} role="status">
            {inquiryError ||
              tx("inquiry.0148fc", "Thank you. Your message has reached the Ikamba team and is in the inquiry inbox.")}
          </p>
        )}
        <button type="submit" className="button-primary-new" disabled={submitting}>
          {submitting ? tx("inquiry.cf7655", "Sending…") : tx("inquiry.4abca9", "Send inquiry")} <ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
