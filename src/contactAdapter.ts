import { site } from "./data";
export interface Enquiry {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  description: string;
}
export async function submitEnquiry(data: Enquiry): Promise<"demo" | "sent"> {
  if (!site.endpoint) return "demo";
  const response = await fetch(site.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Submission failed");
  return "sent";
}
