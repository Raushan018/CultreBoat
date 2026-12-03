import { useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { about, services, site } from "./data";
import { submitEnquiry, type Enquiry } from "./contactAdapter";
import s from "./site.module.css";
import c from "./contact.module.css";
const studioContact = "https://www.cultreboat.in/contact";

export default function Contact() {
  const [params] = useSearchParams();
  const [data, set] = useState<Enquiry>({
    name: "",
    email: "",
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
    data.name.trim(), data.email.trim(), data.company.trim(),
    services.find(service => service.id === data.service)?.title,
    "", data.description.trim(),
  ].filter(line => line !== undefined).join("\n");
  return (
    <section className={c.page}>
      <img className={c.sketch} src="/images/contact-gown-sketch.png"
        alt="Fashion sketch of a woman in a ruffled gown" width="1020" height="1542" />
      <form className={c.form} noValidate onSubmit={submit} aria-labelledby="brief-title">
        <p className={s.kicker}>A new idea. A new conversation.</p>
        <h1 id="brief-title">Your project<br /><em>brief.</em></h1>
        <p className={c.intro}>
          {site.endpoint ? "Tell us what you're planning and where you could use a hand." :
            "Prepare a brief here, then copy it into the studio's enquiry form."}
        </p>
        <fieldset disabled={status === "loading"}>
          <div className={c.grid}>
          {(
            ["name", "email", "company", "service", "description"] as const
          ).map((k) => (
            <div className={c.field} key={k}>
              <label htmlFor={k}>
                {
                  {
                    name: "Name",
                    email: "Email",
                    company: "Company (optional)",
                    service: "Service interest (optional)",
                    description: "Project description",
                  }[k]
                }
              </label>
              {k === "description" ? (
                <textarea {...attrs(k)} required rows={4} placeholder="What are you making, who is it for, and when do you need it?" />
              ) : k === "service" ? (
                <select {...attrs(k)}>
                  <option value="">Select a service</option>
                  {services.map((v) => (
                    <option value={v.id} key={v.id}>
                      {v.title}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...attrs(k)}
                  type={k === "email" ? "email" : "text"}
                  autoComplete={
                    { name: "name", company: "organization", email: "email" }[k]
                  }
                  required={k !== "company"}
                />
              )}
              {errors[k] && <small id={k + "-error"}>{errors[k]}</small>}
            </div>
          ))}
          </div>
          <button disabled={status === "sent"} className={`${s.darkBtn} ${c.action}`}>
            {status === "loading"
              ? "Sending…"
              : site.endpoint
                ? "Send enquiry"
                : "Prepare brief"}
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
            <a href={studioContact}>Contact Cultre Boat</a>
            {about.socials.filter(link => link.label === "Instagram").map(link => (
              <a key={link.url} href={link.url}>{link.label}</a>
            ))}
            {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}
          </nav>
      </form>
    </section>
  );
}
