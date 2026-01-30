import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { describe, it, expect } from 'vitest';

const listing = {
  id: '1',
  title: 'NeonAtlas',
  description: 'Urban tech podcast',
  category: 'Technology',
  price: 18000,
  matchScore: 0.88,
  geo: ['United States'],
};

describe('ListingCard', () => {
  it('renders listing information', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={listing} />
      </MemoryRouter>,
    );
    expect(screen.getByText('NeonAtlas')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
  });
});
