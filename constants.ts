import type { RoomType, DesignStyle } from './types';

export const ROOM_TYPES: RoomType[] = [
  { id: 'living_room', name: 'Living Room', description: 'For relaxing and entertaining guests.', imageUrl: 'https://picsum.photos/seed/living-room/200' },
  { id: 'bedroom', name: 'Bedroom', description: 'A personal sanctuary for rest.', imageUrl: 'https://picsum.photos/seed/bedroom/200' },
  { id: 'kitchen', name: 'Kitchen', description: 'The heart of the home for culinary creation.', imageUrl: 'https://picsum.photos/seed/kitchen/200' },
  { id: 'dining_room', name: 'Dining Room', description: 'For shared meals and conversations.', imageUrl: 'https://picsum.photos/seed/dining-room/200' },
  { id: 'office', name: 'Office', description: 'A productive and focused workspace.', imageUrl: 'https://picsum.photos/seed/office/200' },
  { id: 'bathroom', name: 'Bathroom', description: 'A private space for refreshment.', imageUrl: 'https://picsum.photos/seed/bathroom/200' },
  { id: 'patio', name: 'Patio', description: 'An outdoor extension for leisure.', imageUrl: 'https://picsum.photos/seed/patio/200' },
];

export const DESIGN_STYLES: DesignStyle[] = [
  { id: 'modern', name: 'Modern', imageUrl: 'https://picsum.photos/seed/modern-chair/200' },
  { id: 'minimalist', name: 'Minimalist', imageUrl: 'https://picsum.photos/seed/minimal-sofa/200' },
  { id: 'scandinavian', name: 'Scandinavian', imageUrl: 'https://picsum.photos/seed/scandi-wood/200' },
  { id: 'bohemian', name: 'Bohemian', imageUrl: 'https://picsum.photos/seed/boho-decor/200' },
  { id: 'industrial', name: 'Industrial', imageUrl: 'https://picsum.photos/seed/metal-lamp/200' },
  { id: 'coastal', name: 'Coastal', imageUrl: 'https://picsum.photos/seed/wicker-chair/200' },
  { id: 'luxury', name: 'Luxury', imageUrl: 'https://picsum.photos/seed/velvet-couch/200' },
  { id: 'farmhouse', name: 'Farmhouse', imageUrl: 'https://picsum.photos/seed/rustic-table/200' },
  { id: 'mid-century-modern', name: 'Mid-Century Modern', imageUrl: 'https://picsum.photos/seed/mid-century/200' },
  { id: 'art-deco', name: 'Art Deco', imageUrl: 'https://picsum.photos/seed/art-deco/200' },
  { id: 'japandi', name: 'Japandi', imageUrl: 'https://picsum.photos/seed/japandi/200' },
  { id: 'traditional', name: 'Traditional', imageUrl: 'https://picsum.photos/seed/traditional/200' },
  { id: 'rustic', name: 'Rustic', imageUrl: 'https://picsum.photos/seed/rustic-wood/200' },
];