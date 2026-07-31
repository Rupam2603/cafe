'use client';

import { Hero } from '@/components/home/hero';
import { FeaturedItems } from '@/components/home/featured-items';
import { StoryPreview } from '@/components/home/story-preview';
import { HoursLocation } from '@/components/home/hours-location';

export default function HomePage() {
  return (
    <div className="space-y-0">
      <Hero />
      <FeaturedItems />
      <StoryPreview />
      <HoursLocation />
    </div>
  );
}
