import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EmailCatalogPage, EmailPreviewPage } from './EmailPages';

const IDS = ['ei1', 'ei2', 'ei21', 'ei22', 'ei23', 'ei5', 'ei6', 'ei7', 'ei8', 'ei8b', 'ei11', 'ei12', 'ei13', 'ei14', 'ei15', 'ei16', 'ei17', 'ei18', 'ei19p', 'ek1'];

function at(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dev/email" element={<EmailCatalogPage />} />
        <Route path="/dev/email/:id" element={<EmailPreviewPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('pratinjau email', () => {
  it('katalog memuat semua id kecuali EI9', () => {
    at('/dev/email');
    for (const id of IDS) expect(screen.getByTestId(`row-${id}`).getAttribute('href')).toBe(`/dev/email/${id}`);
    expect(screen.queryByTestId('row-ei9')).toBeNull();
  });

  it('/dev/email/ei2 (Darurat/Krisis) menampilkan subjek dan nomor insiden; EI.3/4/10 dihapus', () => {
    at('/dev/email/ei2');
    expect(screen.getAllByText('Insiden berkeadaan Darurat').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/INS-SEN-2026-0013/).length).toBeGreaterThan(1);
  });

  it('/dev/email/ei4 tidak ada lagi', () => {
    at('/dev/email/ei4');
    expect(screen.getByText('Email tidak ditemukan')).toBeTruthy();
  });

  it('id tak dikenal menampilkan state tidak ditemukan', () => {
    at('/dev/email/ei99');
    expect(screen.getByText('Email tidak ditemukan')).toBeTruthy();
  });
});
