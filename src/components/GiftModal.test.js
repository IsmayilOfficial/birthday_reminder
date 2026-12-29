import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import GiftModal from './GiftModal';

describe('GiftModal', () => {
  const person = {
    id: 7,
    name: 'Elena Rostova',
    age: 31,
    birthday: '1995-08-19',
    group: 'Friends',
    giftBudget: 50,
    gifts: [
      { id: 'gift-1', title: 'Art book', price: 35, status: 'idea', url: '' },
    ],
  };

  test('validates input, tracks target budget, supports inline editing, status updates, and saves checklist', () => {
    const onClose = jest.fn();
    const onSaveGifts = jest.fn();

    const { getByLabelText, getByRole, getByText, queryByText } = render(
      <GiftModal
        person={person}
        currency="$"
        onClose={onClose}
        onSaveGifts={onSaveGifts}
      />
    );

    const addButton = getByRole('button', { name: /add/i });

    // Reject empty title
    fireEvent.click(addButton);
    expect(getByText('Please enter a gift idea.')).toBeInTheDocument();

    // Reject unsafe URL
    fireEvent.change(getByLabelText('Add Gift Idea'), {
      target: { value: 'Coffee beans' },
    });
    fireEvent.change(getByLabelText('Gift link URL'), {
      target: { value: 'javascript:alert(1)' },
    });
    fireEvent.click(addButton);
    expect(
      getByText('Gift link must start with http:// or https://.')
    ).toBeInTheDocument();

    // Add valid gift (exceeds $50 budget: $35 + $25 = $60)
    fireEvent.change(getByLabelText('Estimated price'), {
      target: { value: '25' },
    });
    fireEvent.change(getByLabelText('Gift link URL'), {
      target: { value: 'https://example.com/coffee' },
    });
    fireEvent.click(addButton);
    expect(getByText('Coffee beans')).toBeInTheDocument();
    expect(getByText('$60')).toBeInTheDocument();
    expect(getByText('Over Budget')).toBeInTheDocument();

    // Increase target budget to $80 so it is back under budget
    fireEvent.change(getByLabelText('Target gift budget'), {
      target: { value: '80' },
    });
    expect(getByText('Remaining')).toBeInTheDocument();
    expect(getByText('$80')).toBeInTheDocument();

    // Mark Coffee beans as purchased
    fireEvent.change(getByLabelText('Status for Coffee beans'), {
      target: { value: 'purchased' },
    });
    expect(getByText('1/2')).toBeInTheDocument();

    // Inline edit Coffee beans to Wrapped and $30
    fireEvent.click(getByLabelText('Edit Coffee beans'));
    fireEvent.change(getByLabelText('Edit Gift Idea'), {
      target: { value: 'Specialty coffee beans' },
    });
    fireEvent.change(getByLabelText('Estimated price'), {
      target: { value: '30' },
    });
    fireEvent.change(getByLabelText('Gift status'), {
      target: { value: 'wrapped' },
    });
    fireEvent.click(getByRole('button', { name: /update/i }));
    expect(getByText('Specialty coffee beans')).toBeInTheDocument();

    // Remove original Art book
    fireEvent.click(getByLabelText('Remove Art book'));
    expect(queryByText('Art book')).not.toBeInTheDocument();

    // Save checklist & budget cap
    fireEvent.click(getByText('Save Checklist'));
    expect(onSaveGifts).toHaveBeenCalledTimes(1);
    const savedArgs = onSaveGifts.mock.calls[0];
    expect(savedArgs[0]).toBe(7);
    expect(savedArgs[1]).toHaveLength(1);
    expect(savedArgs[1][0].title).toBe('Specialty coffee beans');
    expect(savedArgs[1][0].status).toBe('wrapped');
    expect(savedArgs[1][0].price).toBe(30);
    expect(savedArgs[2]).toBe(80);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
