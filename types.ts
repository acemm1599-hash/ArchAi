
export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  features: string[];
  type: 'bedroom' | 'bathroom' | 'living' | 'kitchen' | 'garage' | 'other';
}

export interface Floor {
  level: number;
  rooms: Room[];
}

export interface HousePlan {
  projectName: string;
  totalWidth: number;
  totalHeight: number;
  style: string;
  floors: Floor[];
}

export interface AppState {
  plan: HousePlan | null;
  renderedImageUrl: string | null;
  loading: boolean;
  loadingImage: boolean;
  error: string | null;
}
