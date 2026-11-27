import { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./Wochenplan.css";

const WOCHENTAGE = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
];
const ZEITSLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

const formatZeit = (zeitStr) => {
  if (!zeitStr) return "";
  const [stunde = "00", minute = "00"] = String(zeitStr).trim().split(":");
  return `${stunde.padStart(2, "0")}:${minute.padStart(2, "0")}`;
};

export default function Wochenplan({ termine = [] }) {
  // Referenz auf den Bereich, der als PDF gespeichert werden soll
  const planRef = useRef(null);
  const sichereTermine = Array.isArray(termine) ? termine : [];

  const handleExportPdf = async () => {
    const element = planRef.current;
    if (!element) return;

    // Erstellt ein hochauflösendes Bild vom Wochenplan (scale: 2 für scharfe Schrift)
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");

    // A4-PDF im Querformat ('l' = landscape) erstellen
    const pdf = new jsPDF("l", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 10, pdfWidth, pdfHeight);
    pdf.save("wochenplan.pdf");
  };

  const berechneDauer = (kurs, startIndex, startZeitNormiert) => {
    const dauerWert = kurs.duration || kurs.dauer || kurs.slots;
    if (dauerWert) return Number(dauerWert);

    const endZeitRoh = kurs.end || kurs.ende || kurs.endzeit || kurs.bis;
    if (endZeitRoh) {
      const endZeitNormiert = formatZeit(endZeitRoh);
      const endIndex = ZEITSLOTS.indexOf(endZeitNormiert);
      if (endIndex > startIndex) return endIndex - startIndex;

      const startStunde = parseInt(startZeitNormiert.split(":")[0], 10);
      const endStunde = parseInt(endZeitNormiert.split(":")[0], 10);
      if (endStunde > startStunde) return endStunde - startStunde;
    }
    return 1;
  };

  return (
    <div className="wochenplan-container">
      {/* Kopfzeile mit Titel und PDF-Button */}
      <div className="wochenplan-topbar">
        <h2>Mein Wochenplan</h2>
        <button onClick={handleExportPdf} className="btn-pdf">
          Als PDF exportieren
        </button>
      </div>

      {/* Alles innerhalb von planRef landet im PDF */}
      <div ref={planRef} className="pdf-export-bereich">
        <div
          className="wochenplan-grid"
          style={{ "--anzahl-slots": ZEITSLOTS.length }}
        >
          <div className="grid-header" style={{ gridColumn: 1, gridRow: 1 }}>
            Zeit
          </div>

          {WOCHENTAGE.map((tag, index) => (
            <div
              key={tag}
              className="grid-header"
              style={{ gridColumn: index + 2, gridRow: 1 }}
            >
              {tag}
            </div>
          ))}

          {ZEITSLOTS.map((zeit, index) => (
            <div
              key={zeit}
              className="grid-zeit"
              style={{ gridColumn: 1, gridRow: index + 2 }}
            >
              {zeit}
            </div>
          ))}

          {ZEITSLOTS.map((zeit, zeitIndex) =>
            WOCHENTAGE.map((tag, tagIndex) => (
              <div
                key={`${tag}-${zeit}`}
                className="grid-zelle"
                style={{ gridColumn: tagIndex + 2, gridRow: zeitIndex + 2 }}
              />
            )),
          )}

          {sichereTermine.map((kurs, index) => {
            const tag = (kurs.day || kurs.tag || kurs.wochentag || "").trim();
            const startRoh =
              kurs.start || kurs.startzeit || kurs.zeit || kurs.von;
            const startZeit = formatZeit(startRoh);
            const titel =
              kurs.name || kurs.titel || kurs.title || kurs.kurs || "Termin";

            const tagIndex = WOCHENTAGE.findIndex(
              (t) => t.toLowerCase() === tag.toLowerCase(),
            );
            const zeitIndex = ZEITSLOTS.indexOf(startZeit);

            if (tagIndex === -1 || zeitIndex === -1) return null;

            const dauer = berechneDauer(kurs, zeitIndex, startZeit);
            const finaleDauer = Math.min(
              Math.max(1, dauer),
              ZEITSLOTS.length - zeitIndex,
            );

            return (
              <div
                key={kurs.id || `${tag}-${startZeit}-${index}`}
                className="grid-termin"
                style={{
                  gridColumn: tagIndex + 2,
                  gridRow: `${zeitIndex + 2} / span ${finaleDauer}`,
                }}
              >
                <strong>{titel}</strong>
                {(kurs.end || kurs.ende) && (
                  <span>
                    {startZeit} - {formatZeit(kurs.end || kurs.ende)}
                  </span>
                )}
                <span>{kurs.personal}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
