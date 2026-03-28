import React from 'react';
import { render, screen } from '@testing-library/react';
import MenuItem from '../MenuItem';

const mockItem = {
  id: 1,
  name: 'Spaghetti Carbonara',
  description: 'Tojás, pancetta, pecorino sajt',
  price: '3200 Ft',
  image: 'https://example.com/carbonara.jpg',
};

describe('MenuItem', () => {
  it('renders item name, description, and price', () => {
    render(<MenuItem item={mockItem} index={0} />);

    expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();
    expect(screen.getByText('Tojás, pancetta, pecorino sajt')).toBeInTheDocument();
    expect(screen.getByText('3200 Ft')).toBeInTheDocument();
  });

  it('renders item image with correct alt text', () => {
    render(<MenuItem item={mockItem} index={0} />);

    const img = screen.getByAltText('Spaghetti Carbonara');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'https://example.com/carbonara.jpg');
  });
});
