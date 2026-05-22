import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Secodex tactical atlas landing page', () => {
  it('renders the brand, hero, CTA, and key atlas sections', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'SECODEX home' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /təhlükəsizlik risklərini görünür et, yoxla və gücləndir/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /security konsultasiya/i })[0]).toHaveAttribute('href', '#contact');
    expect(screen.getByRole('heading', { name: /attack path simulation/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /web & mobile penetration testing/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /hücum sübutu müdafiə qərarına çevrilir/i })).toBeInTheDocument();
  });

  it('provides navigation links to existing landing page anchors', () => {
    const { container } = render(<App />);
    const header = screen.getByRole('banner');

    expect(within(header).getByRole('link', { name: 'Xidmətlər' })).toHaveAttribute('href', '#services');
    expect(within(header).getByRole('link', { name: 'Red / Blue' })).toHaveAttribute('href', '#redblue');
    expect(within(header).getByRole('link', { name: 'Metodologiya' })).toHaveAttribute('href', '#methodology');
    expect(within(header).getByRole('link', { name: 'Training' })).toHaveAttribute('href', '#training');
    expect(within(header).getByRole('link', { name: 'Əlaqə' })).toHaveAttribute('href', '#contact');

    ['#services', '#redblue', '#methodology', '#training', '#contact'].forEach((selector) => {
      expect(container.querySelector(selector)).toBeInTheDocument();
    });
  });

  it('renders the desktop attack path as a sticky 450vh scroll timeline', () => {
    const { container } = render(<App />);

    const methodology = container.querySelector('#methodology');
    expect(methodology).toBeInTheDocument();
    expect(methodology).toHaveClass('lg:h-[450vh]');
    expect(methodology).toHaveAttribute('aria-labelledby', 'attack-path-heading');

    const stickyStage = screen.getByTestId('attack-path-sticky-stage');
    expect(stickyStage).toHaveClass('lg:sticky');
    expect(stickyStage).toHaveClass('lg:top-[var(--nav-height)]');
    expect(stickyStage).toHaveClass('lg:h-[calc(100vh-var(--nav-height))]');

    expect(screen.getByTestId('attack-path-desktop-scene')).toBeInTheDocument();
  });

  it('opens the mobile navigation menu', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole('button', { name: 'Menyunu aç' });
    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'Menyunu bağla' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Əlaqə' }).length).toBeGreaterThan(1);
  });

  it('keeps the methodology phases and training content visible', () => {
    render(<App />);

    ['Discover', 'Validate', 'Report', 'Harden', 'Retest'].forEach((phase) => {
      expect(screen.getAllByText(phase).length).toBeGreaterThan(0);
    });
    expect(screen.getByText('Secure Development')).toBeInTheDocument();
    expect(screen.getByText('Retest Discipline')).toBeInTheDocument();
    expect(screen.getByText('Methodology Workshops')).toBeInTheDocument();
  });

  it('renders reduced-motion-safe content without hiding the attack path', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }),
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: /attack path simulation/i })).toBeInTheDocument();
    expect(screen.getAllByText('Discover').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Retest').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /security konsultasiya üçün əlaqə saxla/i }).length).toBeGreaterThan(0);
  });
});
