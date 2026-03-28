import React from 'react';
import { render, screen } from '@testing-library/react';
import Story from '../Story';

describe('Story', () => {
  it('renders "Tortenetunk es szenvedelyunk" heading', () => {
    render(<Story />);

    expect(screen.getByText(/Történetünk és/)).toBeInTheDocument();
    expect(screen.getByText(/szenvedélyünk/)).toBeInTheDocument();
  });

  it('renders statistics: "14+", "50k+", "100%"', () => {
    render(<Story />);

    expect(screen.getByText('14+')).toBeInTheDocument();
    expect(screen.getByText('50k+')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders restaurant image', () => {
    render(<Story />);

    const img = screen.getByAltText('Étterem belső');
    expect(img).toBeInTheDocument();
    expect(img.tagName).toBe('IMG');
  });
});
