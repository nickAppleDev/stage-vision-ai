
import React from 'react';
import type { RoomType, DesignStyle } from '../types';
import { ROOM_TYPES, DESIGN_STYLES } from '../constants';

interface StyleSelectorProps {
  selectedRoom: RoomType;
  setSelectedRoom: (room: RoomType) => void;
  selectedStyle: DesignStyle;
  setSelectedStyle: (style: DesignStyle) => void;
  stepNumbers?: { room: number; style: number };
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({ 
  selectedRoom, 
  setSelectedRoom, 
  selectedStyle, 
  setSelectedStyle,
  stepNumbers = { room: 2, style: 3 }
}) => {
  return (
    <div className="flex flex-col space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-4 text-dark-text">{stepNumbers.room}. Select Room Type</h2>
        <select
          value={selectedRoom.id}
          onChange={(e) => {
            const room = ROOM_TYPES.find(r => r.id === e.target.value);
            if (room) setSelectedRoom(room);
          }}
          className="w-full bg-gray-700 border border-dark-border text-dark-text text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-2.5"
        >
          {ROOM_TYPES.map((room) => (
            <option key={room.id} value={room.id}>{room.name}</option>
          ))}
        </select>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 text-dark-text">{stepNumbers.style}. Choose Design Style</h2>
        <select
          value={selectedStyle.id}
          onChange={(e) => {
            const style = DESIGN_STYLES.find(s => s.id === e.target.value);
            if (style) setSelectedStyle(style);
          }}
          className="w-full bg-gray-700 border border-dark-border text-dark-text text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-2.5"
        >
          {DESIGN_STYLES.map((style) => (
            <option key={style.id} value={style.id}>{style.name}</option>
          ))}
        </select>

      </div>
    </div>
  );
};
