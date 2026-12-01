import { MapPin, Map, BedDouble, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import styles from "./TrustStrip.module.css";

interface TrustStripProps {
  packageCount: number;
  hours: string;
}

/** Facts directly under the hero. Only verifiable facts: no invented ratings or counts. */
export function TrustStrip({ packageCount, hours }: TrustStripProps) {
  const items = [
    { icon: MapPin, title: "Gurugram & Raxaul offices", text: "Raxaul is on the India–Nepal border" },
    { icon: Map, title: `${packageCount} ready-made tours`, text: "Nepal, Char Dham, Kashmir, Himachal" },
    { icon: BedDouble, title: "One booking", text: "Hotels, trains, flights and cabs" },
    { icon: MessageCircle, title: "Plan on WhatsApp", text: `Mon–Sat from ${hours.split(/\s*-\s*/)[0]}` },
  ];
  return (
    <section className={styles.strip} aria-label="Why travellers choose us">
      <Container>
        <ul className={styles.list}>
          {items.map(({ icon: Icon, title, text }) => (
            <li key={title} className={styles.item}>
              <span className={styles.icon} aria-hidden="true">
                <Icon size={22} />
              </span>
              <span>
                <strong>{title}</strong>
                <span className={styles.text}>{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
