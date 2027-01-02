import { Card } from "@/components/ui/card";
import { Users, Award, Clock, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import { areas } from "@/areas";
import { HOURS } from "@/hours";
import { GOOGLE_MAPS_URL, HOMESTARS_PROFILE_URL } from "@/reviewLinks";

const link = "text-primary underline";

const About = () => {
  const values = [
    {
      icon: Users,
      title: "Customer First",
      description: "We prioritize your needs and satisfaction in every move we make.",
    },
    {
      icon: Award,
      title: "Professional Excellence",
      description: "Our team is trained and committed to the highest standards.",
    },
    {
      icon: Clock,
      title: "Reliability",
      description: "On-time service and transparent communication from start to finish.",
    },
    {
      icon: Heart,
      title: "Care & Respect",
      description: "We treat your belongings as if they were our own.",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <PageHero title="About Moving" accent="United">
        Your Move. Our Mission. We're dedicated to making your relocation experience seamless and stress-free with professional service you can trust.
      </PageHero>

      {/* Our Story */}
      <section className="py-20 container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-6 text-center">Our <span className="accent">Story</span></h2>
          <div className="space-y-6 text-lg text-muted-foreground">
            <p>
              Moving United started in 2024 and is run by Martin Greystone. If you read our reviews, you will see Martin
              and the crew mentioned by name.
            </p>
            <p>
              Moving United began with a simple but powerful mission: Your Move. Our Mission. 
              We understand that every move represents a new chapter in life, and we're honored 
              to be part of that journey.
            </p>
            <p>
              Our commitment goes beyond simply transporting belongings from point A to point B. 
              We treat every item with the care and respect it deserves, ensuring your possessions 
              arrive safely at your new destination. Our professional team is dedicated to making 
              your moving experience as smooth and stress-free as possible.
            </p>
            <p>
              Today, Moving United serves both residential and commercial clients throughout the 
              region, offering comprehensive moving solutions including residential moving, commercial 
              moving, office relocation, staging, furniture assembly, and disposal services.
            </p>
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="pb-20 container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-lg text-muted-foreground">
          <h2 className="text-3xl font-bold mb-6 text-foreground">Moving United at a glance</h2>
          <ul className="list-disc pl-6 space-y-3">
            <li>
              Moving United is a moving company for homes and businesses in Toronto and the GTA. We serve{" "}
              <Link to="/service-areas" className={link}>{areas.length} areas</Link>, from Mississauga to Uxbridge.
            </li>
            <li>
              We do <Link to="/services/residential-moving" className={link}>house and condo moves</Link>,{" "}
              <Link to="/services/office-movers" className={link}>office and commercial moves</Link>, furniture assembly,
              staging, furniture disposal and handyman work.
            </li>
            <li>
              Our <Link to="/projects" className={link}>recent projects</Link> include furniture setup at the Metro Toronto
              Convention Centre, staging for a TIFF VIP lounge and 150 chairs delivered and assembled for a university
              library.
            </li>
            <li>Our movers are insured. We carry $2 million in liability insurance and $15,000 in coverage for your belongings in transit.</li>
            <li>Quotes are free, with no obligation to book.</li>
            <li>We are open {HOURS.join("; ")}.</li>
            <li>
              Read our client reviews on{" "}
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className={link}>Google</a> and{" "}
              <a href={HOMESTARS_PROFILE_URL} target="_blank" rel="noopener noreferrer" className={link}>HomeStars</a>.
            </li>
          </ul>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-12 text-center">Our Core <span className="accent">Values</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <value.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
