import accessibilityIcon from '../../assets/accessibility_16440.webp'
import { useRef } from "react";

import {
  AccessPathPanel
} from "@accesspath/react";

import "@accesspath/core/styles/a11y-effects.css";
import "@accesspath/core/styles/panel.css";
import './accessibily.css'
export default function Accessibility() {
  const panelRef = useRef(null);

  return (
    <>
      <AccessPathPanel
        ref={panelRef}
        container={document.body}
        storageKey="accesspath-prefs"
      />

      <button
        className='buttonAccessibility fixed right-2'
        onClick={() => panelRef.current?.open()}
      >
        <img src={accessibilityIcon} alt="accessibilidade icon" className='w-10 h-10 ' />
      </button>
    </>
  );
}
