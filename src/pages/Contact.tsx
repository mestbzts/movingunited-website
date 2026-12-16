import { Card } from "@/components/ui/card";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import QuoteForm from "@/components/QuoteForm";
import BackToTopButton from "@/components/BackToTopButton";

const Contact = () => {
  const contactInfo = [
    {
      icon: Phone,
      title: "Phone",
      details: ["437-505-8275"],
    },
    {
      icon: Mail,
      title: "Email",
      details: ["info@movingunited.ca"],
    },
    {
      icon: Clock,
      title: "Business Hours",
      details: ["Mon-Fri: 8am - 8pm", "Sat: 8am - 7pm"],
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl max-w-3xl mx-auto">
            Get a free quote or reach out with any questions. We're here to help make your move seamless.
          </p>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="p-8">
              <h2 className="text-3xl font-bold mb-6">Get Your Free Quote</h2>
              <QuoteForm />
            </Card>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            {contactInfo.map((info, index) => (
              <Card key={index} className="p-6">
                <info.icon className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-bold text-lg mb-2">{info.title}</h3>
                {info.title === "Phone" ? (
                  info.details.map((detail, idx) => (
                    <p key={idx} className="text-muted-foreground">
                      <a
                        href={`tel:${detail.replace(/\D/g, "")}`}
                        className="underline hover:text-primary"
                        aria-label={`Call ${detail}`}
                      >
                        {detail}
                      </a>
                    </p>
                  ))
                ) : info.title === "Email" ? (
                  info.details.map((detail, idx) => (
                    <p key={idx} className="text-muted-foreground">
                      <a
                        href={`mailto:${detail}`}
                        className="underline hover:text-primary"
                        aria-label={`Email ${detail}`}
                      >
                        {detail}
                      </a>
                    </p>
                  ))
                ) : (
                  info.details.map((detail, idx) => (
                    <p key={idx} className="text-muted-foreground">
                      {detail}
                    </p>
                  ))
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>
      <BackToTopButton />
    </div>
  );
};

export default Contact;
