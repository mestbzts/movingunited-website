import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

// The quote request form, shared by the Contact page and the moving day story
// on the home page. Submissions go to Formspree, with a mailto fallback.
const QuoteForm = ({ submitLabel = "Get Free Quote" }: { submitLabel?: string }) => {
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="quote-firstName" className="block text-sm font-medium mb-2">First Name</label>
          <Input id="quote-firstName" name="firstName" placeholder="EX:John" required />
        </div>
        <div>
          <label htmlFor="quote-lastName" className="block text-sm font-medium mb-2">Last Name</label>
          <Input id="quote-lastName" name="lastName" placeholder="EX:Stone" required />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="quote-email" className="block text-sm font-medium mb-2">Email</label>
          <Input id="quote-email" name="email" type="email" placeholder="john@example.com" required />
        </div>
        <div>
          <label htmlFor="quote-phone" className="block text-sm font-medium mb-2">Phone</label>
          <Input id="quote-phone" name="phone" type="tel" placeholder="(xxx) xxx-xxxx" required />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="quote-currentAddress" className="block text-sm font-medium mb-2">Current Address</label>
          <Input id="quote-currentAddress" name="currentAddress" placeholder="123 church St" required />
        </div>
        <div>
          <label htmlFor="quote-newAddress" className="block text-sm font-medium mb-2">New Address</label>
          <Input id="quote-newAddress" name="newAddress" placeholder="456 lawrence Ave" required />
        </div>
      </div>

      <div>
        <label htmlFor="quote-moveDate" className="block text-sm font-medium mb-2">Move Date</label>
        <Input id="quote-moveDate" name="moveDate" type="date" required />
      </div>

      <div>
        <label htmlFor="quote-serviceType" className="block text-sm font-medium mb-2">Service Type</label>
        <select id="quote-serviceType" name="serviceType" className="w-full px-4 py-2 rounded-md border bg-background" required>
          <option value="">Select a service</option>
          <option value="Residential Moving">Residential Moving</option>
          <option value="Commercial Moving">Commercial Moving</option>
          <option value="Office Relocation">Office Relocation</option>
          <option value="Staging">Staging</option>
          <option value="Furniture Assembly">Furniture Assembly</option>
          <option value="Handyman Work">Handyman Work</option>
          <option value="Disposal Services">Disposal Services</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label htmlFor="quote-additionalDetails" className="block text-sm font-medium mb-2">Additional Details</label>
        <Textarea id="quote-additionalDetails"
          name="additionalDetails"
          placeholder="Tell us about your move (size of home/office, list of items, elevator availability, etc.)"
          rows={5}
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Preparing Quote..." : submitLabel}
      </Button>
    </form>
  );
};

export default QuoteForm;
