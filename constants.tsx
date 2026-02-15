
import React from 'react';
import { VoiceOption, Gender } from './types';

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'v1', name: 'Kavya', gender: Gender.FEMALE, prebuiltName: 'Kore' },
  { id: 'v2', name: 'Pavitra', gender: Gender.FEMALE, prebuiltName: 'Puck' },
  { id: 'v3', name: 'Charan', gender: Gender.MALE, prebuiltName: 'Charon' },
  { id: 'v4', name: 'Ravi', gender: Gender.MALE, prebuiltName: 'Fenrir' },
];

export const APP_LOGO = (
  <div className="w-11 h-11 bg-black rounded-2xl flex items-center justify-center shadow-2xl shadow-black/20 ring-4 ring-gray-50">
    <span className="text-white text-2xl font-[900] mt-[-3px] select-none kannada-font">ಕ</span>
  </div>
);
