import { useState } from 'react';

export default function DatenEditor({ termine, onUpdateTermine, onReset }) {
  const formatAsJs = (data) => `export const termine = ${JSON.stringify(data, null, 2)};`;

  const [codeText, setCodeText] = useState(() => formatAsJs(termine));
  const [fehler, setFehler] = useState(null);

  const parseAndApply = (rawText) => {
    try {
      const bereinigterText = rawText
        .replace(/export\s+(const|let|var|default)\s+(\w+\s*=\s*)?/, '')
        .replace(/;[\s]*$/, '')
        .trim();

      const geparsteDaten = new Function(`return (${bereinigterText})`)();

      if (!Array.isArray(geparsteDaten)) {
        throw new Error('Die Daten müssen ein Array [...] sein.');
      }

      setFehler(null);
      onUpdateTermine(geparsteDaten);
    } catch (err) {
      setFehler('Syntaxfehler im Code: ' + err.message);
    }
  };

  const handleTextChange = (e) => {
    const neuerText = e.target.value;
    setCodeText(neuerText);
    parseAndApply(neuerText);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const inhalt = event.target.result;
      setCodeText(inhalt);
      parseAndApply(inhalt);
    };
    reader.readAsText(file);
    e.target.value = ''; // Erlaubt erneutes Hochladen derselben Datei
  };

  const handleResetClick = () => {
    onReset();
    // Stellt die ursprünglichen Daten wieder im Editor dar
    setFehler(null);
    // Kurzer Timeout oder direkt über Prop-Übergabe aktualisieren:
    setTimeout(() => {
      setCodeText(formatAsJs(termine));
    }, 0);
  };

  const handleDownload = () => {
    const blob = new Blob([codeText], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'termine.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="editor-card">
      <h3>Daten bearbeiten / hochladen</h3>

      <div className="editor-actions">
        <label className="btn-upload">
          Datei hochladen (.js / .json)
          <input type="file" accept=".js,.json,.txt" onChange={handleFileUpload} hidden />
        </label>
        <button onClick={handleDownload} className="btn-secondary">
          Als .js speichern
        </button>
        <button onClick={handleResetClick} className="btn-secondary">
          Reset
        </button>
      </div>

      {fehler && <div className="editor-fehler">{fehler}</div>}

      <textarea
        className="code-textarea"
        value={codeText}
        onChange={handleTextChange}
        spellCheck="false"
      />
    </div>
  );
}
