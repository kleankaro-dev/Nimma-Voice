
export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female'
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: Gender;
  prebuiltName: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
  voiceName: string;
  audioUrl: string;
}
