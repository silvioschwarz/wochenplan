import  { useState } from 'react';
import { termine as initialTermine } from './data/termine';
import Wochenplan from './components/Wochenplan';
import DatenEditor from './components/DatenEditor';
import './App.css';

export default function Wochenplaner() {
  const [termine, setTermine] = useState(initialTermine);

  return (
    <div className="app-layout">
      {/* Linke Seite: Dein Wochenplan */}
      <div className="plan-bereich">
        <Wochenplan termine={termine} />
      </div>

      {/* Rechte Seite: Upload & Live-Editor */}
      <div className="editor-bereich">
        <DatenEditor
          termine={termine}
          onUpdateTermine={setTermine}
          onReset={() => setTermine(initialTermine)}
        />
      </div>
    </div>
  );
}