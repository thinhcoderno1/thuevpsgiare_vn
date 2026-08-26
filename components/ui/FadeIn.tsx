'use client';

import React, { createContext, useContext } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps, type Variants } from 'framer-motion';

const FadeInStaggerContext = createContext(false);

const defaultViewport = { once: true, margin: '0px 0px -50px 0px', amount: 0.15 as const };

export interface FadeInProps extends HTMLMotionProps<'div'> {
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
  children?: React.ReactNode;
}

export function FadeIn({
  direction = 'up',
  delay = 0,
  duration = 0.5,
  distance = 24,
  className = '',
  children,
  ...props
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion();
  const isStaggerChild = useContext(FadeInStaggerContext);

  const getInitialOffset = () => {
    if (shouldReduceMotion) return { x: 0, y: 0 };
    switch (direction) {
      case 'up':
        return { x: 0, y: distance };
      case 'down':
        return { x: 0, y: -distance };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
      default:
        return { x: 0, y: 0 };
    }
  };

  const variants: Variants = {
    hidden: {
      opacity: 0,
      ...getInitialOffset(),
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.2 : duration,
        delay: isStaggerChild ? undefined : delay,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };


  if (isStaggerChild) {
    return (
      <motion.div variants={variants} className={className} {...props}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface FadeInStaggerProps extends HTMLMotionProps<'div'> {
  faster?: boolean;
  stagger?: number;
  delay?: number;
  className?: string;
  children?: React.ReactNode;
}

export function FadeInStagger({
  faster = false,
  stagger,
  delay = 0,
  className = '',
  children,
  ...props
}: FadeInStaggerProps) {
  const staggerTime = stagger ?? (faster ? 0.08 : 0.12);

  return (
    <FadeInStaggerContext.Provider value={true}>
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={defaultViewport}
        transition={{
          staggerChildren: staggerTime,
          delayChildren: delay,
        }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </FadeInStaggerContext.Provider>
  );
}
