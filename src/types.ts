// 1. Define as a constant object with 'as const'
export const ImpairmentMode = {
  NONE: 'NONE',
  VISUAL: 'VISUAL',
  AUDITORY: 'AUDITORY',
  COGNITIVE: 'COGNITIVE'
} as const;

// 2. Create a type alias from the object's values
export type ImpairmentMode = typeof ImpairmentMode[keyof typeof ImpairmentMode];

export const PlatformType = {
  WHATSAPP: 'WHATSAPP',
  TELEGRAM: 'TELEGRAM',
  NEWS: 'NEWS'
} as const;

export type PlatformType = typeof PlatformType[keyof typeof PlatformType];

// These stay exactly the same (Interfaces are purely erasable)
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