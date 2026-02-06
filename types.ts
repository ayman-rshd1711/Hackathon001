// 1. Define as a const object
export const ImpairmentMode = {
  NONE: 'NONE',
  VISUAL: 'VISUAL',
  AUDITORY: 'AUDITORY',
  COGNITIVE: 'COGNITIVE'
} as const;

// 2. Create a type from that object
export type ImpairmentMode = typeof ImpairmentMode[keyof typeof ImpairmentMode];

export const PlatformType = {
  WHATSAPP: 'WHATSAPP',
  TELEGRAM: 'TELEGRAM',
  NEWS: 'NEWS'
} as const;

export type PlatformType = typeof PlatformType[keyof typeof PlatformType];

// The interfaces remain exactly the same (they are erasable!)
export interface Message {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export interface SGSLGloss {
  gloss: string;
  duration: number;
  expression: 'neutral' | 'question' | 'emphasis';
}