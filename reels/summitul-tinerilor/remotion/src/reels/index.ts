import type React from 'react';
import type {OverlayProps} from '../types';
import {R1} from './r1';
import {R2} from './r2';

export const OVERLAYS: Record<string, React.FC<OverlayProps>> = {r1: R1, r2: R2};
