import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders label and handles click events', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Add to Cart</Button>);

    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onClick when disabled', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button disabled onClick={handleClick}>
        Sold Out
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: /sold out/i }));
    expect(handleClick).not.toHaveBeenCalled();
  });
});
