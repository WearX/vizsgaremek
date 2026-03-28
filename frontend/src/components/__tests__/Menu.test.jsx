import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Menu from '../Menu';

describe('Menu', () => {
  it('renders section title "Etlapunk kinalata"', () => {
    render(<Menu />);

    expect(screen.getByText(/Étlapunk/)).toBeInTheDocument();
    expect(screen.getByText(/kínálata/)).toBeInTheDocument();
  });

  it('renders category tabs (Eloetelek, Tesztak, Pizzak, Desszertek)', () => {
    render(<Menu />);

    expect(screen.getByText('Előételek')).toBeInTheDocument();
    expect(screen.getByText('Tészták')).toBeInTheDocument();
    expect(screen.getByText('Pizzák')).toBeInTheDocument();
    expect(screen.getByText('Desszertek')).toBeInTheDocument();
  });

  it('default active category is pasta - shows pasta items', () => {
    render(<Menu />);

    // Pasta items from menuData.js
    expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();
    expect(screen.getByText('Penne Arrabbiata')).toBeInTheDocument();
    expect(screen.getByText('Tagliatelle al Tartufo')).toBeInTheDocument();
    expect(screen.getByText('Lasagne Bolognese')).toBeInTheDocument();
  });

  it('clicking a category tab changes displayed items', async () => {
    const user = userEvent.setup();
    render(<Menu />);

    // Initially pasta items are shown
    expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();

    // Click on "Pizzák" tab
    await user.click(screen.getByText('Pizzák'));

    // After the transition timeout (200ms), pizza items should appear
    // Wait for pizza items to appear
    const margherita = await screen.findByText('Margherita');
    expect(margherita).toBeInTheDocument();

    // Pasta items should no longer be shown
    expect(screen.queryByText('Spaghetti Carbonara')).not.toBeInTheDocument();
  });
});
