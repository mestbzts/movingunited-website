import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

// The quote request form, shared by the Contact page and the home page. Pass
// "plain" when it sits inside a card that already has its own padding.
// Submissions go to Formspree, with a mailto fallback.
const QuoteForm = ({ plain = false }: { plain?: boolean }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Capture the form element immediately to avoid React SyntheticEvent pooling issues
    const form = e.currentTarget as HTMLFormElement;
    // Use FormData for the POST (matches native form submit and Formspree expectations)
    const fd = new FormData(form);
    // add a subject field for Formspree
    fd.set("_subject", "New Moving Quote from Website");

    // If offline, provide a mailto fallback immediately
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        title: "Offline",
        description: "You appear to be offline. Opening your email client so you can send the request manually.",
      });
      const mailto = (() => {
        const subject = "New Moving Quote from Website";
        const get = (k: string) => String(fd.get(k) ?? "");
        const body = [
          `Name: ${get("firstName")} ${get("lastName")}`,
          `Email: ${get("email")}`,
          `Phone: ${get("phone")}`,
          `Current Address: ${get("currentAddress")}`,
          `New Address: ${get("newAddress")}`,
          `Move Date: ${get("moveDate")}`,
          `Service Type: ${get("serviceType")}`,
          `Additional Details: ${get("additionalDetails")}`,
          "",
          `Submitted on: ${new Date().toLocaleString()}`,
        ].join("\n");
        return `mailto:info@movingunited.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      })();
      window.open(mailto);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("https://formspree.io/f/xdkpager", {
        method: "POST",
        headers: {
          Accept: "application/json",
          // do NOT set Content-Type when sending FormData — browser sets the boundary
        },
        body: fd,
      });

      // Try to parse JSON if provided
      let data: unknown = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      // Treat any 2xx HTTP status as success
      if (res.ok) {
        // Redirect to thank-you page (full reload) so the browser shows:
        // https://www.movingunited.ca/contact-thankyou
        // Using window.location.href ensures a reload to that path.
        window.location.href = `${window.location.origin}/contact-thankyou`;
      } else {
        // Prefer server messages when available
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parsed: any = data as any;
        const serverMessage =
          parsed?.errors?.[0]?.message || parsed?.error || parsed?.message || `Status ${res.status}`;
        toast({
          title: "Error",
          description: serverMessage,
          variant: "destructive",
        });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast({
        title: "Network error",
        description: message || "Could not send your request. Please try again.",
        variant: "destructive",
      });

      // fallback: open mailto with the form data so user can send manually
      try {
        const subject = "New Moving Quote from Website";
        const get = (k: string) => String(fd.get(k) ?? "");
        const body = [
          `Name: ${get("firstName")} ${get("lastName")}`,
          `Email: ${get("email")}`,
          `Phone: ${get("phone")}`,
          `Current Address: ${get("currentAddress")}`,
          `New Address: ${get("newAddress")}`,
          `Move Date: ${get("moveDate")}`,
          `Service Type: ${get("serviceType")}`,
          `Additional Details: ${get("additionalDetails")}`,
          "",
          `Submitted on: ${new Date().toLocaleString()}`,
        ].join("\n");
        const mailto = `mailto:info@movingunited.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailto);
      } catch (mailtoErr) {
        // ignore mailto fallback errors, already informed user via toast
        // console.error(mailtoErr);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={plain ? "mu-form is-plain" : "mu-form"}>
      <div>
        <label htmlFor="quote-firstName">First name</label>
        <input id="quote-firstName" name="firstName" type="text" autoComplete="given-name" required />
      </div>
      <div>
        <label htmlFor="quote-lastName">Last name</label>
        <input id="quote-lastName" name="lastName" type="text" autoComplete="family-name" required />
      </div>
      <div>
        <label htmlFor="quote-email">Email</label>
        <input id="quote-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label htmlFor="quote-phone">Phone</label>
        <input id="quote-phone" name="phone" type="tel" autoComplete="tel" required />
      </div>
      <div>
        <label htmlFor="quote-currentAddress">Current address</label>
        <input id="quote-currentAddress" name="currentAddress" type="text" placeholder="123 Church St" autoComplete="street-address" required />
      </div>
      <div>
        <label htmlFor="quote-newAddress">New address</label>
        <input id="quote-newAddress" name="newAddress" type="text" placeholder="456 Lawrence Ave" required />
      </div>
      <div>
        <label htmlFor="quote-moveDate">Move date</label>
        <input id="quote-moveDate" name="moveDate" type="date" required />
      </div>
      <div>
        <label htmlFor="quote-serviceType">Service</label>
        <select id="quote-serviceType" name="serviceType" required>
          <option value="">Select a service</option>
          <option value="Residential Moving">Residential Moving</option>
          <option value="Commercial Moving">Commercial Moving</option>
          <option value="Office Relocation">Office Relocation</option>
          <option value="Piano Moving">Piano Moving</option>
          <option value="Staging">Staging</option>
          <option value="Furniture Assembly">Furniture Assembly</option>
          <option value="Handyman Work">Handyman Work</option>
          <option value="Disposal Services">Disposal Services</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="full">
        <label htmlFor="quote-additionalDetails">Additional details</label>
        <textarea
          id="quote-additionalDetails"
          name="additionalDetails"
          rows={5}
          placeholder="Size of home or office, list of items, elevator availability"
        />
      </div>
      <button className="mu-btn mu-btn-primary full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Get a free quote"}
      </button>
    </form>
  );
};

export default QuoteForm;
