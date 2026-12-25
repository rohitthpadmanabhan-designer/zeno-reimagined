import React, { useEffect, useState } from "react";
import { motion, useAnimation, PanInfo } from "framer-motion";

interface DraggableBottomSheetProps {
  children: React.ReactNode;
  // The onHeightChange prop is now optional.
  onHeightChange?: (height: number) => void;
}

export default function DraggableBottomSheet({
  children,
  onHeightChange = () => {},
}: DraggableBottomSheetProps) {
  const controls = useAnimation();
  const [activeSnapPoint, setActiveSnapPoint] = useState<number>(1);

  // Snap points derived from the viewport. The clamps keep the points
  // monotonic on short viewports (e.g. landscape phones), where a fixed
  // 400px middle snap would exceed the 85% top snap; on typical portrait
  // heights they resolve to the original [200, 400, 85%].
  const computeSnapPoints = () => {
    const viewportHeight = window.innerHeight;
    return [
      Math.min(200, viewportHeight * 0.3),
      Math.min(400, viewportHeight * 0.6),
      viewportHeight * 0.85,
    ];
  };
  const [snapPoints, setSnapPoints] = useState<number[]>(computeSnapPoints);

  // Recompute on resize/orientation change so the sheet can never end up
  // taller than the screen; the snapPoints effect below re-applies the
  // height for the active snap index.
  useEffect(() => {
    const onResize = () => setSnapPoints(computeSnapPoints());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Set initial height and notify parent on mount
  useEffect(() => {
    const initialHeight = snapPoints[activeSnapPoint];
    controls.set({ height: initialHeight });
    onHeightChange(initialHeight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapPoints]); // Run only when snapPoints are calculated

  const onDrag = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const currentHeight = snapPoints[activeSnapPoint];
    // Calculate new height based on drag offset (upward drag is negative)
    const newHeight = currentHeight - info.offset.y;

    // Clamp the new height between the min and max snap points
    const clampedHeight = Math.max(
      snapPoints[0],
      Math.min(newHeight, snapPoints[snapPoints.length - 1])
    );

    // Update the sheet's height visually in real-time during the drag
    controls.set({ height: clampedHeight });
    // Notify the parent component of the height change for map resizing
    onHeightChange(clampedHeight);
  };

  const onDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const { offset, velocity } = info;
    const currentHeight = snapPoints[activeSnapPoint] - offset.y;

    let nextSnapPointIndex = activeSnapPoint;
    if (velocity.y > 500 && activeSnapPoint > 0) {
      nextSnapPointIndex = activeSnapPoint - 1; // Snapped down
    } else if (velocity.y < -500 && activeSnapPoint < snapPoints.length - 1) {
      nextSnapPointIndex = activeSnapPoint + 1; // Snapped up
    } else {
      // Find the closest snap point based on final position
      nextSnapPointIndex = snapPoints.reduce((closestIndex, point, index) => {
        const distance = Math.abs(currentHeight - point);
        const closestDistance = Math.abs(
          currentHeight - snapPoints[closestIndex]
        );
        return distance < closestDistance ? index : closestIndex;
      }, activeSnapPoint);
    }

    const finalHeight = snapPoints[nextSnapPointIndex];
    setActiveSnapPoint(nextSnapPointIndex);

    // Animate to the final snap position
    controls.start({
      height: finalHeight,
      transition: { type: "spring", damping: 30, stiffness: 300 },
    });
    // Ensure the parent gets the final snapped height
    onHeightChange(finalHeight);
  };

  return (
    <motion.div
      drag="y"
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      animate={controls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.1, bottom: 0.1 }}
      className="absolute inset-x-0 bottom-0 z-200 flex touch-none flex-col rounded-t-xl bg-background shadow-lg"
    >
      <div className="flex w-full cursor-grab items-center justify-center border-b border-border py-3">
        <div className="h-[5px] w-10 rounded-full bg-[var(--zeno-neutral-400)]" />
      </div>

      <div className="flex-1 touch-auto overflow-hidden">{children}</div>
    </motion.div>
  );
}
