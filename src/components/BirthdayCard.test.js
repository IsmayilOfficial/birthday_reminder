import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import BirthdayCard from './BirthdayCard';

describe('BirthdayCard', () => {
  const samplePerson = {
    id: 1,
    name: 'Clara Vance',
    age: 29,
    birthday: '1997-12-31',
    group: 'Family',
    image: '',
    notes: 'Loves ceramics',
    favorite: false,
    reminderDays: 14,
    giftBudget: 50,
    gifts: [
      { id: 'g1', title: 'Ceramic mug', price: 30, status: 'purchased', url: '' },
      { id: 'g2', title: 'Matcha whisk', price: 20, status: 'idea', url: '' },
    ],
  };

  test('renders group, gift progress summary, and fires action callbacks', () => {
    const onToggleFavorite = jest.fn();
    const onOpenGifts = jest.fn();
    const onOpenGreeting = jest.fn();
    const onExportIcs = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onSelectGroup = jest.fn();

    const { getByText, getByLabelText } = render(
      <BirthdayCard
        person={samplePerson}
        currency="$"
        defaultReminderDays={7}
        onToggleFavorite={onToggleFavorite}
        onOpenGifts={onOpenGifts}
        onOpenGreeting={onOpenGreeting}
        onExportIcs={onExportIcs}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelectGroup={onSelectGroup}
      />
    );

    expect(getByText('Clara Vance')).toBeInTheDocument();
    expect(getByText('Family')).toBeInTheDocument();
    expect(getByText(/1\/2 gifts ready/)).toBeInTheDocument();
    expect(getByText(/\$30 \/ \$50/)).toBeInTheDocument();

    fireEvent.click(getByLabelText('Filter by Family group'));
    expect(onSelectGroup).toHaveBeenCalledWith('Family');

    fireEvent.click(getByLabelText('Add Clara Vance to favorites'));
    expect(onToggleFavorite).toHaveBeenCalledWith(1);

    fireEvent.click(getByLabelText('Manage gift checklist for Clara Vance'));
    expect(onOpenGifts).toHaveBeenCalledWith(samplePerson);

    fireEvent.click(getByLabelText('Write birthday wish for Clara Vance'));
    expect(onOpenGreeting).toHaveBeenCalledWith(samplePerson);

    fireEvent.click(getByLabelText('Export calendar event for Clara Vance'));
    expect(onExportIcs).toHaveBeenCalledWith(samplePerson);

    fireEvent.click(getByLabelText('Edit Clara Vance'));
    expect(onEdit).toHaveBeenCalledWith(samplePerson);

    fireEvent.click(getByLabelText('Delete Clara Vance'));
    expect(onDelete).toHaveBeenCalledWith(1);
  });
});
