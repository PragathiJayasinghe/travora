import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { JournalEntryCard } from '@/features/journal/components/JournalEntryCard';
import { JournalEntry } from '@/storage/journalStorage';
import { renderWithProviders } from '../../test/renderWithProviders';

const ENTRY_WITH_PHOTO: JournalEntry = {
  id: 'entry-photo-1',
  cca3: 'LKA',
  note: 'Watched the blue train cross Nine Arches Bridge at sunrise.',
  location: 'Ella',
  photoUri: 'file:///mock-documents/travora-journal/ella.jpg',
  createdAt: '2026-12-11T07:30:00.000Z',
  updatedAt: '2026-12-11T07:30:00.000Z',
};

const ENTRY_TEXT_ONLY: JournalEntry = {
  id: 'entry-text-2',
  cca3: 'JPN',
  note: 'Quiet walk through Arashiyama bamboo grove.',
  createdAt: '2026-12-12T08:00:00.000Z',
  updatedAt: '2026-12-12T08:00:00.000Z',
};

describe('JournalEntryCard (RNTL)', () => {
  it('displays the note, photo when present, and calls edit and delete callbacks', async () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    await renderWithProviders(
      <JournalEntryCard
        entry={ENTRY_WITH_PHOTO}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(
      screen.getByText(
        'Watched the blue train cross Nine Arches Bridge at sunrise.',
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText('Travel photo from Ella')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Edit travel memory'));
    expect(onEdit).toHaveBeenCalledWith(ENTRY_WITH_PHOTO);

    await fireEvent.press(screen.getByLabelText('Delete travel memory'));
    expect(onDelete).toHaveBeenCalledWith(ENTRY_WITH_PHOTO);
  });

  it('renders cleanly without a photo element for text-only entries', async () => {
    await renderWithProviders(
      <JournalEntryCard
        entry={ENTRY_TEXT_ONLY}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(
      screen.getByText('Quiet walk through Arashiyama bamboo grove.'),
    ).toBeTruthy();
    expect(screen.queryByLabelText('Travel memory photo')).toBeNull();
  });
});
