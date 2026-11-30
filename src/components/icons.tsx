"use client";

import React from "react";
import {
  FiCheck as CheckIcon,
  FiX as CloseIcon,
  FiStar as StarIcon,
  FiZap as BoltIcon,
  FiAward as TrophyIcon,
  FiAlertCircle as AgeRestrictedIcon,
  FiSpark as SparkIcon,
  FiFlame as FlameIcon,
} from "@/components/wyz-icons";

export { CheckIcon, CloseIcon, StarIcon, BoltIcon, TrophyIcon, AgeRestrictedIcon, SparkIcon, FlameIcon };

export const IconButton = ({
  Icon,
  className,
  size = 20,
  ...rest
}: {
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  className?: string;
  size?: number;
  [key: string]: any;
}) => <Icon width={size} height={size} className={className} {...rest} />;