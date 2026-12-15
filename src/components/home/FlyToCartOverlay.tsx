import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { getOptimizedMedia } from '@/src/config/media';
import { useOrderTray } from '@/src/context/OrderTrayContext';

/**
 * Renders non-blocking floating tokens that arc smoothly from any clicked
 * Add-to-Cart button into the active header Order Tray trigger.
 */
export function FlyToCartOverlay() {
  const { flyingItems, completeFlyingItem } = useOrderTray();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || flyingItems.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      <AnimatePresence>
        {flyingItems.map((token) => {
          const midX = token.startX + (token.targetX - token.startX) * 0.45;
          const arcLift = Math.min(
            95,
            Math.max(42, Math.abs(token.targetY - token.startY) * 0.24)
          );
          const midY = Math.min(token.startY, token.targetY) - arcLift;
          const resolvedImg = token.imageSrc
            ? getOptimizedMedia(token.imageSrc)?.src ?? token.imageSrc
            : null;

          return (
            <motion.div
              key={token.id}
              initial={{
                x: token.startX - 19,
                y: token.startY - 19,
                scale: 0.85,
                opacity: 0.95,
              }}
              animate={{
                x: [token.startX - 19, midX - 19, token.targetX - 19],
                y: [token.startY - 19, midY - 19, token.targetY - 19],
                scale: [0.85, 1.12, 0.36],
                opacity: [0.95, 1, 0.2],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.62,
                times: [0, 0.45, 1],
                ease: 'easeInOut',
              }}
              onAnimationComplete={() => completeFlyingItem(token.id)}
              className="fixed left-0 top-0 flex h-[38px] w-[38px] items-center justify-center overflow-hidden rounded-full border border-[#D4AF37] bg-[#101010] shadow-[0_0_22px_rgba(212,175,55,0.55)] will-change-transform"
            >
              {resolvedImg ? (
                <img
                  src={resolvedImg}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <ShoppingBag
                  className="h-4 w-4 text-[#D4AF37]"
                  aria-hidden="true"
                />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
