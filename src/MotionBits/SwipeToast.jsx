
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SpecularButton from "./SpecularButton";
import "./SwipeToast.css";

export default function SwipeToast({
  open = true,
  onClose,
  title = "Notificação",
  description,
  actionLabel,
  onAction,
  background = "#27272a",
  color = "#f5f5f5",
  fuseColor = "#f52424",
  width = 356,
  radius = 12,
  slideMs = 400,
  settleBounce = 0.2,
  swipeDistance = 40,
  duration = 4000,
  fuse = "bottom",
  pauseOnHover = true,
  closeButton = false,
}) {
  const [progress, setProgress] = useState(100);
  const timer = useRef(null);
  const startTime = useRef(null);
  const remaining = useRef(duration);
  const paused = useRef(false);

  useEffect(() => {
    if (!open) return;

    remaining.current = duration;
    setProgress(100);
    paused.current = false;

    const startTimer = () => {
      startTime.current = Date.now();

      timer.current = setTimeout(() => {
        setProgress(0);
        onClose?.("timeout");
      }, remaining.current);
    };

    startTimer();

    return () => clearTimeout(timer.current);
  }, [open, duration, onClose]);

  const pauseTimer = () => {
    if (!pauseOnHover || paused.current) return;

    paused.current = true;
    clearTimeout(timer.current);

    remaining.current = Math.max(
      0,
      remaining.current - (Date.now() - startTime.current)
    );

    setProgress((remaining.current / duration) * 100);
  };

  const resumeTimer = () => {
    if (!pauseOnHover || !paused.current) return;

    paused.current = false;
    startTime.current = Date.now();

    timer.current = setTimeout(() => {
      onClose?.("timeout");
    }, remaining.current);
  };

  return (  
    <AnimatePresence>
      {open && (
        <motion.div
          className="swipe-toast"
          style={{
            background,
            color,
            width: `min(${width}px, calc(100vw - 32px))`,
            borderRadius: radius,
            "--fuse-color": fuseColor,
          }}
          initial={{ opacity: 0, x: 80, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.9 }}
          transition={{
            duration: slideMs / 1000,
            bounce: settleBounce,
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > swipeDistance) {
              onClose?.("swipe");
            }
          }}
          onMouseEnter={pauseTimer}
          onMouseLeave={resumeTimer}
          role="status"
        >
          <div className="swipe-toast-content">
            <div className="swipe-toast-text">
              <strong>{title}</strong>
              {description && <p>{description}</p>}
            </div>

            {actionLabel && (
              <SpecularButton
                size="sm"
                className="swipe-toast-action"
                textColor={color}
                lineColor={color}
                onClick={() => {
                  onAction?.();
                  onClose?.("action");
                }}
              >
                {actionLabel}
              </SpecularButton>
            )}

            {closeButton && (
              <SpecularButton
                size="sm"
                className="swipe-toast-close"
                textColor={color}
                lineColor={color}
                onClick={() => onClose?.("close")}
                aria-label="Fechar"
              >
                ×
              </SpecularButton>
            )}
          </div>

          <div
            className={`swipe-toast-fuse fuse-${fuse}`}
            style={{
              background: fuseColor,
              animationDuration: `${duration}ms`,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
