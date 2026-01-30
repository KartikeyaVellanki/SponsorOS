import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import OfferBuilderPage from '@/pages/OfferBuilderPage';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/api', () => ({
  fetchGraphQL: async () => ({
    listings: { nodes: [{ id: '1', title: 'Demo Listing', category: 'Tech', price: 10000 }] },
  }),
}));

const renderPage = () => {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <OfferBuilderPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('OfferBuilder validation', () => {
  it('shows error when listing is missing on submit', async () => {
    renderPage();
    const user = userEvent.setup();
    await user.click(screen.getByText('Next'));
    await user.click(screen.getByText('Next'));
    await user.click(screen.getByRole('button', { name: /send offer/i }));
    expect(await screen.findByText(/select a listing/i)).toBeInTheDocument();
  });
});
