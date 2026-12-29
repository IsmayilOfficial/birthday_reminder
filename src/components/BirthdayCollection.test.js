import React from 'react';
import { render, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import BirthdayCollection from './BirthdayCollection';

describe('BirthdayCollection group filtering', () => {
  const samplePeople = [
    {
      id: 1,
      name: 'Alice Mom',
      age: 55,
      birthday: '1971-03-10',
      group: 'Family',
      gifts: [],
    },
    {
      id: 2,
      name: 'Bob Colleague',
      age: 34,
      birthday: '1992-08-22',
      group: 'Work',
      gifts: [],
    },
  ];

  const groupCounts = {
    all: 2,
    Family: 1,
    Friends: 0,
    Work: 1,
    Other: 0,
  };

  test('renders relationship group filter buttons with live counts and handles selection', () => {
    const onGroupFilterChange = jest.fn();

    const { getByRole } = render(
      <BirthdayCollection
        people={samplePeople}
        totalCount={2}
        searchQuery=""
        onSearchChange={jest.fn()}
        sortBy="upcoming"
        onSortChange={jest.fn()}
        filterBy="all"
        onFilterChange={jest.fn()}
        groupFilter="all"
        groupCounts={groupCounts}
        onGroupFilterChange={onGroupFilterChange}
        viewMode="grid"
        onViewModeChange={jest.fn()}
        onToggleFavorite={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onOpenGreeting={jest.fn()}
        onOpenAddModal={jest.fn()}
        onImportFile={jest.fn()}
        onExportJson={jest.fn()}
        onClearAll={jest.fn()}
      />
    );

    const groupBar = within(
      getByRole('group', { name: 'Filter by relationship group' })
    );
    const familyBtn = groupBar.getByRole('button', { name: /Family/i });
    const workBtn = groupBar.getByRole('button', { name: /Work/i });
    const allBtn = groupBar.getByRole('button', { name: /All Groups/i });

    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    expect(familyBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(familyBtn);
    expect(onGroupFilterChange).toHaveBeenCalledWith('Family');

    fireEvent.click(workBtn);
    expect(onGroupFilterChange).toHaveBeenCalledWith('Work');
  });

  test('resets groupFilter when clicking Reset Filters on empty filtered result', () => {
    const onSearchChange = jest.fn();
    const onFilterChange = jest.fn();
    const onGroupFilterChange = jest.fn();

    const { getByRole } = render(
      <BirthdayCollection
        people={[]}
        totalCount={2}
        searchQuery=""
        onSearchChange={onSearchChange}
        sortBy="upcoming"
        onSortChange={jest.fn()}
        filterBy="all"
        onFilterChange={onFilterChange}
        groupFilter="Friends"
        groupCounts={groupCounts}
        onGroupFilterChange={onGroupFilterChange}
        viewMode="grid"
        onViewModeChange={jest.fn()}
        onToggleFavorite={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onOpenGreeting={jest.fn()}
        onOpenAddModal={jest.fn()}
        onImportFile={jest.fn()}
        onExportJson={jest.fn()}
        onClearAll={jest.fn()}
      />
    );

    fireEvent.click(getByRole('button', { name: 'Reset Filters' }));
    expect(onSearchChange).toHaveBeenCalledWith('');
    expect(onFilterChange).toHaveBeenCalledWith('all');
    expect(onGroupFilterChange).toHaveBeenCalledWith('all');
  });
});
