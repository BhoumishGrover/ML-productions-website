/*
  page.tsx: the homepage, at "/".

  TEMPORARY: five tall placeholder blocks, one per section, in the agreed
  order. They exist only to test the fonts, tokens and smooth scroll.
  Step 2 (3D foundation) replaces them with the real chapters and the
  per-section addresses.
*/
import styles from "./page.module.css";

const SECTIONS = [
  { id: "home", label: "01", title: "Home" },
  { id: "services", label: "02", title: "Services" },
  { id: "about", label: "03", title: "About" },
  { id: "productions", label: "04", title: "Productions & Experience" },
  { id: "contact", label: "05", title: "Contact" },
];

export default function Home() {
  return (
    <main>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className={styles.section}>
          <p className={styles.label}>{s.label}</p>
          <h2 className={styles.title}>{s.title}</h2>
        </section>
      ))}
    </main>
  );
}
