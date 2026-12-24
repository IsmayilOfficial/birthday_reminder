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
    gifts: [
      { id: 'gift-1', title: 'Art book', price: 35, status: 'idea', url: '' },
    ],
  };

  test('validates input, adds a gift, updates status, deletes item, and saves checklist', () => {
    const onClose = jest.fn();
    const onSaveGifts = jest.fn();

    const { getByLabelText, getByRole, getByText, getAllByText, queryByText } = render(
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

    // Add valid gift
    fireEvent.change(getByLabelText('Estimated price'), {
      target: { value: '25' },
    });
    fireEvent.change(getByLabelText('Gift link URL'), {
      target: { value: 'https://example.com/coffee' },
    });
    fireEvent.click(addButton);
    expect(getByText('Coffee beans')).toBeInTheDocument();
    expect(getAllByText('$60')).toHaveLength(2);

    // Mark Coffee beans as bought
    fireEvent.change(getByLabelText('Status for Coffee beans'), {
      target: { value: 'bought' },
    });
    expect(getByText('1/2')).toBeInTheDocument();

    // Remove original Art book
    fireEvent.click(getByLabelText('Remove Art book'));
    expect(queryByText('Art book')).not.toBeInTheDocument();

    // Save checklist
    fireEvent.click(getByText('Save Checklist'));
    expect(onSaveGifts).toHaveBeenCalledTimes(1);
    const savedArgs = onSaveGifts.mock.calls[0];
    expect(savedArgs[0]).toBe(7);
    expect(savedArgs[1]).toHaveLength(1);
    expect(savedArgs[1][0].title).toBe('Coffee beans');
    expect(savedArgs[1][0].status).toBe('bought');
    expect(savedArgs[1][0].price).toBe(25);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
