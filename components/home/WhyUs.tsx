import { MapPin, Landmark, Ticket, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { QuickEnquiry } from "./QuickEnquiry";
import styles from "./WhyUs.module.css";

const reasons = [
  {
    icon: MapPin,
    title: "Nepal trips start at the border",
    text: "Our Raxaul office is at the Birgunj crossing. We handle cars, hotels and documents for Kathmandu, Pokhara and Chitwan.",
  },
  {
    icon: Landmark,
    title: "Pilgrimages planned end to end",
    text: "Char Dham, Kedarnath and Pashupatinath: hotels, transport and sightseeing arranged around darshan.",
  },
  {
    icon: Ticket,
    title: "Everything in one booking",
    text: "Train and flight tickets, cabs and hotels, so you deal with one team for the whole trip.",
  },
  {
    icon: MessageCircle,
    title: "A real planner on WhatsApp",
    text: "Ask questions, change dates and get updates from the same team before and during your trip.",
  },
];

/** Replaces the old generic services block: reasons to book plus a short lead form. */
export function WhyUs() {
  return (
    <section className="section section--alt">
      <Container>
        <div className={styles.grid}>
          <div className={styles.reasons}>
            <span className="eyebrow">Why book with us</span>
            <h2 className="section-title">An India–Nepal travel team that knows these routes</h2>
            <ul className={styles.list}>
              {reasons.map(({ icon: Icon, title, text }) => (
                <li key={title} className={styles.reason}>
                  <span className={styles.icon} aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <QuickEnquiry />
        </div>
      </Container>
    </section>
  );
}
