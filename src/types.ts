export interface ProcessItem {
  id: string;
  phase: string;
  title: string;
  description: string;
  image: string;
  video?: string;
  youtubeUrl?: string;
  span?: string;
  aspect?: string;
  fit?: 'cover' | 'contain';
  bgClass?: string;
}

export interface ArchiveItem {
  id: string;
  year?: string;
  title: string;
  caption: string;
  image: string;
  aspect?: string;
  fit?: 'cover' | 'contain';
}

export interface EditorialFeature {
  eyebrow: string;
  heading: string;
  image: string;
  caption?: string;
  aspect?: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category?: string;
  image: string;
  video?: string;
  youtubeUrl?: string;
  objectPosition?: string;
  detailImages?: [string, string] | string[];
  specs: {
    material: string;
    movement: string;
    weight: string;
    volume?: string;
  };
  technicalOverview?: string;
  keyFeatures?: string[];
  designQuote?: string;
  designNarrative?: string[];
  editorialFeature?: EditorialFeature;
  processGridAspect?: string;
  process?: ProcessItem[];
  motionGallery?: {
    eyebrow: string;
    heading: string;
    description?: string;
    items: ProcessItem[];
  };
  archiveGallery?: {
    eyebrow: string;
    heading: string;
    description?: string;
    items: ArchiveItem[];
  };
}

export type ViewType = 'index' | 'detail' | 'connect' | 'work' | 'not-found';

export interface ViewProps {
  view: ViewType;
  navTo: (newView: 'index' | 'detail' | 'connect' | 'work', project?: Project) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
}
