import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../Header';

describe('Header (public)', () => {
  it('renders "PLATERA" logo', () => {
    render(<Header />);
    expect(screen.getByText('PLATERA')).toBeInTheDocument();
  });

  it('renders "Foglalás" CTA link', () => {
    render(<Header />);
    // There may be both desktop and mobile versions, check at least one exists
    const links = screen.getAllByText('Foglalás');
    expect(links.length).toBeGreaterThanOrEqual(1);
  });

  it('mobile menu button toggles menu visibility', async () => {
    const user = userEvent.setup();
    render(<Header />);

    // Mobile menu button is the only button in the header
    const menuButton = screen.getByRole('button');

    // Initially, only desktop nav items are rendered (hidden via CSS),
    // and mobile menu is not in the DOM
    // The mobile menu block only appears when mobileMenuOpen is true
    // Desktop nav items are always in the DOM (hidden with CSS class "hidden md:flex")
    // So we check that there is exactly one set of nav link text initially (desktop)
    const initialMenuLinks = screen.getAllByText('Menü');
    expect(initialMenuLinks).toHaveLength(1);

    // Click to open mobile menu
    await user.click(menuButton);

    // Now mobile menu is open, so nav items appear twice (desktop + mobile)
    const openMenuLinks = screen.getAllByText('Menü');
    expect(openMenuLinks).toHaveLength(2);

    // Click again to close
    await user.click(menuButton);

    // Back to one set
    const closedMenuLinks = screen.getAllByText('Menü');
    expect(closedMenuLinks).toHaveLength(1);
  });

  it('clicking a mobile nav link closes the menu', async () => {
    const user = userEvent.setup();
    render(<Header />);

    const menuButton = screen.getByRole('button');

    // Open mobile menu
    await user.click(menuButton);

    // Mobile menu should now show duplicate nav items
    const menuLinks = screen.getAllByText('Rólunk');
    expect(menuLinks).toHaveLength(2);

    // Click the mobile nav link (the second one is in the mobile menu)
    await user.click(menuLinks[1]);

    // Menu should close - back to one set of nav items
    const afterClickLinks = screen.getAllByText('Rólunk');
    expect(afterClickLinks).toHaveLength(1);
  });
});
