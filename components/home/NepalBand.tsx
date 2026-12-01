import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { NEPAL_HUB_PATH } from "@/lib/seo";
import { formatINR } from "@/lib/utils";
import styles from "./NepalBand.module.css";

const PHOTO =
  "https://res.cloudinary.com/dz07kiunk/image/upload/c_fill,g_auto,w_1200,h_900,q_auto,f_auto/v1782871741/keshari-travels/media/file_gptxwe.jpg";

/** Home-page entry point to the Nepal hub, the site's main search focus. */
export function NepalBand({ fromPrice }: { fromPrice?: number }) {
  return (
    <section className={`section ${styles.band}`}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.photo}>
            <Image src={PHOTO} alt="Annapurna range above Phewa Lake, Pokhara" fill sizes="(max-width: 900px) 100vw, 50vw" className={styles.img} />
          </div>
          <div className={styles.text}>
            <span className={`eyebrow ${styles.eyebrow}`}>Nepal tours from India</span>
            <h2 className={`section-title ${styles.heading}`}>Kathmandu, Pokhara and Chitwan, planned from the border</h2>
            <ul className={styles.points}>
              <li>No visa for Indians: a passport or Voter ID is enough</li>
              <li>Road trips via Raxaul–Birgunj, with pickup from Raxaul station</li>
              <li>Pashupatinath darshan, Phewa Lake and jungle safaris in one trip</li>
            </ul>
            <div className={styles.actions}>
              <Link href={NEPAL_HUB_PATH} className={styles.primary}>
                See Nepal packages{fromPrice ? ` from ${formatINR(fromPrice)}` : ""}
              </Link>
              <a
                href={`https://wa.me/918083721771?text=${encodeURIComponent("Hi Keshari Travels, I want to plan a Nepal trip.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondary}
                data-track="whatsapp_nepal_band"
              >
                Ask about Nepal on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
