import { forwardRef, useImperativeHandle, useRef } from "react";

import { AccessPathPanel } from "@accesspath/react";

import "@accesspath/core/styles/a11y-effects.css";
import "@accesspath/core/styles/panel.css";

const Accessibility = forwardRef(function Accessibility(_, ref) {
  const panelRef = useRef(null);

  useImperativeHandle(ref, () => ({
    open: () => panelRef.current?.open(),
  }));

  return (
    <AccessPathPanel
      ref={panelRef}
      container={document.body}
      storageKey="accesspath-prefs"
    />
  );
});

export default Accessibility;
