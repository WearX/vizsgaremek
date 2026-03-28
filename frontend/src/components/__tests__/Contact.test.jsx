import React from 'react';
import { render, screen } from '@testing-library/react';
import Contact from '../Contact';

describe('Contact', () => {
  it('renders section title with "kapcsolatba" text', () => {
    render(<Contact />);

    expect(screen.getByText(/kapcsolatba/)).toBeInTheDocument();
  });

  it('renders contact cards with address, phone, email, hours info', () => {
    render(<Contact />);

    // Contact card titles
    expect(screen.getByText('Cím')).toBeInTheDocument();
    expect(screen.getByText('Telefon')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Nyitvatartás')).toBeInTheDocument();

    // Contact card values from CONTACT_INFO in menuData.js
    expect(screen.getByText('Budapest, Andrássy út 12.')).toBeInTheDocument();
    expect(screen.getByText('+36 1 234 5678')).toBeInTheDocument();
    expect(screen.getByText('info@platera.hu')).toBeInTheDocument();
    expect(screen.getByText('H-V: 11:00 - 23:00')).toBeInTheDocument();
  });

  it('renders "Foglalas most" CTA link', () => {
    render(<Contact />);

    const ctaLink = screen.getByText('Foglalás most');
    expect(ctaLink).toBeInTheDocument();
    expect(ctaLink.closest('a')).toHaveAttribute('href', 'tel:+3612345678');
  });
});
