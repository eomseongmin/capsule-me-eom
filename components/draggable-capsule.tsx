"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { clampCapsulePosition } from "@/lib/capsule-positions";

const DRAG_THRESHOLD = 8;

type DraggableCapsuleProps = {
  id: string;
  href: string;
  left: number;
  top: number;
  size: number;
  zIndex: number;
  delay: number;
  duration: number;
  onDrag: (id: string, left: number, top: number) => void;
  onDrop: (id: string, left: number, top: number) => void;
  onHover: (id: string | null) => void;
  children: ReactNode;
  label: ReactNode;
};

export function DraggableCapsule({
  id,
  href,
  left,
  top,
  size,
  zIndex,
  delay,
  duration,
  onDrag,
  onDrop,
  onHover,
  children,
  label,
}: DraggableCapsuleProps) {
  const router = useRouter();
  const nodeRef = useRef<HTMLDivElement>(null);
  const startRef = useRef({ x: 0, y: 0, left: 0, top: 0, moved: false });
  const lastPos = useRef({ left, top });
  const [dragging, setDragging] = useState(false);

  lastPos.current = { left, top };

  function parentSize() {
    const field = nodeRef.current?.offsetParent as HTMLElement | null;
    return {
      width: field?.clientWidth || 1,
      height: field?.clientHeight || 1,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = {
      x: event.clientX,
      y: event.clientY,
      left,
      top,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;

    if (!startRef.current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) {
      return;
    }

    startRef.current.moved = true;
    setDragging(true);

    const { width, height } = parentSize();
    const next = clampCapsulePosition(
      startRef.current.left + (dx / width) * 100,
      startRef.current.top + (dy / height) * 100,
    );
    lastPos.current = next;
    onDrag(id, next.left, next.top);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

    event.currentTarget.releasePointerCapture(event.pointerId);
    const dragged = startRef.current.moved;
    setDragging(false);

    if (dragged) {
      onDrop(id, lastPos.current.left, lastPos.current.top);
      return;
    }

    router.push(href);
  }

  return (
    <div
      ref={nodeRef}
      className="group absolute touch-none select-none"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        marginLeft: -size / 2,
        zIndex: dragging ? 40 : zIndex,
        cursor: dragging ? "grabbing" : "grab",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDragging(false)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      <div
        className={dragging ? undefined : "capsule-float"}
        style={{
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        }}
      >
        {children}
      </div>
      {label}
    </div>
  );
}
