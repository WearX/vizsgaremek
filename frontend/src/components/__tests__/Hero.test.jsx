import React from 'react';
import { render, screen } from '@testing-library/react';
import Hero from '../Hero';

describe('Hero', () => {
  it('renders "Autentikus olasz" heading text', () => {
    render(<Hero />);

    expect(screen.getByText(/Autentikus olasz/)).toBeInTheDocument();
  });

  it('renders "Menü megtekintése" link with href="#menu"', () => {
    render(<Hero />);

    const link = screen.getByText('Menü megtekintése');
    expect(link).toBeInTheDocument();
    expect(link.closest('a')).toHaveAttribute('href', '#menu');
  });

  it('renders "Asztalfoglalás" link with href="#contact"', () => {
    render(<Hero />);

    const link = screen.getByText('Asztalfoglalás');
    expect(link).toBeInTheDocument();
    expect(link.closest('a')).toHaveAttribute('href', '#contact');
  });

  it('renders restaurant image with alt "Olasz ételek"', () => {
    render(<Hero />);

    const img = screen.getByAltText('Olasz ételek');
    expect(img).toBeInTheDocument();
    expect(img.tagName).toBe('IMG');
  });
});
