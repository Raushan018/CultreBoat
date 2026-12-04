import { useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { about, services, site } from "./data";
import { submitEnquiry, type Enquiry } from "./contactAdapter";
import s from "./site.module.css";
import c from "./contact.module.css";
const studioContact = "https://www.cultreboat.in/contact";
const contactLinks = [
  ...about.socials,
  ...(site.email ? [{ label: site.email, url: "mailto:" + site.email }] : []),
];

export default function Contact() {
  const [params] = useSearchParams();
  const [data, set] = useState<Enquiry>({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: services.find((v) => v.id === params.get("service"))?.id || "",
    description: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Enquiry, string>>>(
    {},
  );
  const [status, setStatus] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const prepared = useRef<HTMLTextAreaElement>(null);
  const lock = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const form = e.currentTarget;
    const next: typeof errors = {};
    if (!data.name.trim()) next.name = "Enter your name.";
    if (
      !data.email.trim() ||
      !(form.elements.namedItem("email") as HTMLInputElement).validity.valid
    )
      next.email = "Enter a valid email address.";
    const phone = data.phone.trim();
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15)
      next.phone = "Enter a valid contact number.";
    if (!data.description.trim())
      next.description = "Tell us a little about your project.";
    setErrors(next);
    setStatus("");
    const first = Object.keys(next)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    lock.current = true;
    setStatus("loading");
    try {
      setStatus(await submitEnquiry(data));
    } catch {
      setStatus("failed");
    } finally {
      lock.current = false;
    }
  }
  const update = (k: keyof Enquiry, value: string) => {
    setCopyMessage("");
    set({ ...data, [k]: value });
    setErrors({ ...errors, [k]: undefined });
    setStatus("");
  };
  const attrs = (k: keyof Enquiry) => ({
    id: k,
    name: k,
    value: data[k],
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? k + "-error" : undefined,
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => update(k, e.target.value),
  });
  const brief = [
    data.name.trim(), data.email.trim(), data.phone.trim(), data.company.trim(),
    services.find(service => service.id === data.service)?.title,
    "", data.description.trim(),
  ].filter(line => line !== undefined).join("\n");
  return (
    <section className={c.page}>
      <img className={c.sketch} src="/images/contact-gown-sketch.png"
        alt="Fashion sketch of a woman in a ruffled gown" width="1020" height="1542" />
      <form className={c.form} noValidate onSubmit={submit} aria-labelledby="brief-title">
        <h1 id="brief-title" className={c.screenReaderTitle}>Contact the studio</h1>
        <fieldset disabled={status === "loading"}>
          <div className={c.grid}>
          {(
            ["name", "email", "phone", "description"] as const
          ).map((k) => (
            <div className={c.field} key={k}>
              <label htmlFor={k}>
                {
                  {
                    name: "Name",
                    email: "Email ID",
                    phone: "Contact number",
                    description: "Describe your project",
                  }[k]
                }
              </label>
              {k === "description" ? (
                <textarea {...attrs(k)} required rows={6} placeholder="Tell us about your brand, what you need." />
              ) : (
                <input
                  {...attrs(k)}
                  type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
                  placeholder={{ name: "Your full name", email: "you@example.com", phone: "+91 98765 43210" }[k]}
                  autoComplete={
                    { name: "name", phone: "tel", email: "email" }[k]
                  }
                  required
                />
              )}
              {errors[k] && <small id={k + "-error"}>{errors[k]}</small>}
            </div>
          ))}
          </div>
          <button disabled={status === "sent"} className={`${s.darkBtn} ${c.action}`}>
            {status === "loading"
              ? "Sending…"
              : "Submit"}
          </button>
        </fieldset>
        <p className={c.status} role="status">
          {
            {
              demo: "Your brief is ready to copy.",
              sent: "Your enquiry has been submitted.",
              failed:
                "Your enquiry could not be submitted. Your details are still here. Please try again.",
            }[status]
          }
        </p>
        {status === "demo" && <div className={c.preview}>
          <label htmlFor="ready-brief">Prepared brief</label>
          <textarea ref={prepared} id="ready-brief" className={c.brief} rows={5} value={brief} readOnly
            onFocus={event => event.currentTarget.select()} />
          <button type="button" className={c.copy} onClick={async () => {
            try {
              await navigator.clipboard.writeText(brief);
              setCopyMessage("Brief copied.");
            } catch {
              prepared.current?.focus();
              prepared.current?.select();
              setCopyMessage("Brief selected. Use your device's Copy command.");
            }
          }}>Copy brief</button>
          <a className={c.direct} href={studioContact} target="_blank" rel="noreferrer">Open studio enquiry form (new tab)</a>
          <p role="status">{copyMessage}</p>
        </div>}
        <nav className={c.links} aria-label="Contact the studio">
          <span className={c.studioLogo} role="img" aria-label="CultreBoat" />
          {contactLinks.map(link => (
            <a key={link.url} href={link.url}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                {link.label === "Facebook" && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />}
                {link.label === "Instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></>}
                {link.label === "LinkedIn" && <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>}
                {link.url.startsWith("mailto:") && <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 6 10 7L22 6" /></>}
              </svg>
              <span>{link.label}</span>
            </a>
          ))}
        </nav>
      </form>
    </section>
  );
}
