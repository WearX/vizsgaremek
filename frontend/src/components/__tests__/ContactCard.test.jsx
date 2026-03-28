import React from 'react';
import { render, screen } from '@testing-library/react';
import ContactCard from '../ContactCard';

describe('ContactCard', () => {
  it('renders title and value', () => {
    render(
      <ContactCard
        icon={<span>icon-svg</span>}
        title="Telefon"
        value="+36 1 234 5678"
      />
    );

    expect(screen.getByText('Telefon')).toBeInTheDocument();
    expect(screen.getByText('+36 1 234 5678')).toBeInTheDocument();
  });

  it('renders icon content', () => {
    render(
      <ContactCard
        icon={<span data-testid="test-icon">icon-content</span>}
        title="Cím"
        value="Budapest"
      />
    );

    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    expect(screen.getByText('icon-content')).toBeInTheDocument();
  });
});
