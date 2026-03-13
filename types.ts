
export enum Category {
  CHARACTER = 'Character',
  ASSET = 'Game Asset',
  BACKGROUND = 'Background',
  STORY = 'Cinematic & Story',
  SOUND = 'Sound & Music',
  CODE = 'Code',
  DESIGN = 'Game Design',
  WORLD = 'World Discovery',
  LOGO = 'Logo Studio',
  MANGA = 'Manga Studio',
  STYLE_TRANSFER = 'Style Transfer'
}

export enum ContentType {
  TEXT = 'text',
  IMAGE = 'image',
  CODE = 'code',
  VIDEO = 'video'
}

export interface CustomizationOption {
  id: string;
  label: string;
  options?: string[];
  defaultValue: string | string[];
  allowMultiple?: boolean;
}

export interface PromptItem {
  id: number;
  title: string;
  description: string;
  prompt: string;
  category: Category;
  type: ContentType;
  modelOverride?: string;
  customizationOptions?: CustomizationOption[];
}

export interface GenerationResult {
  id: string;
  promptId: number;
  content: string;
  type: ContentType;
  timestamp: number;
  loading: boolean;
  statusMessage?: string;
  error?: string;
  metadata?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface LogoDesignState {
  concept: string;
  structure: string;
  layout: string;
  elements: string[];
  animals: string[];
  focus: string;
  typography: string;
  typoEffects: string[];
  baseColor: string;
  accentColor: string;
  glow: number;
}