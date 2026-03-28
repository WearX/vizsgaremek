import { vi } from 'vitest';
import { screen } from '@testing-library/react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HomePage from '../HomePage.jsx';

describe('HomePage', () => {
  const renderHomePage = () => {
    return render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );
  };

  it('renders without crashing', () => {
    renderHomePage();
    expect(document.querySelector('.min-h-screen')).toBeInTheDocument();
  });

  it('contains hero section content ("Autentikus olasz")', () => {
    renderHomePage();
    expect(screen.getByText(/Autentikus olasz/)).toBeInTheDocument();
  });

  it('contains menu section', () => {
    renderHomePage();
    // Menu section has id="menu" and contains "Étlapunk" heading
    const menuSection = document.querySelector('#menu');
    expect(menuSection).toBeInTheDocument();
    expect(screen.getByText(/Étlapunk/)).toBeInTheDocument();
  });

  it('contains contact section', () => {
    renderHomePage();
    // Contact section has id="contact" and contains contact info
    const contactSection = document.querySelector('#contact');
    expect(contactSection).toBeInTheDocument();
  });
});
