import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let el: HTMLElement;
  let confirmed: number;
  let cancelled: number;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('title', 'Delete your work?');
    fixture.componentRef.setInput('message', 'All of it goes.');
    fixture.componentRef.setInput('confirmLabel', 'Delete my work');
    confirmed = cancelled = 0;
    fixture.componentInstance.confirmed.subscribe(() => confirmed++);
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  const click = (id: string) => el.querySelector<HTMLButtonElement>(`[data-testid=${id}]`)!.click();

  it('says what is being asked and what the buttons do', () => {
    const dialog = el.querySelector('[role=alertdialog]')!;
    expect(dialog.textContent).toContain('Delete your work?');
    expect(dialog.textContent).toContain('All of it goes.');
    expect(el.querySelector('[data-testid=confirm-ok]')!.textContent).toContain('Delete my work');
    expect(el.querySelector('[data-testid=confirm-cancel]')!.textContent).toContain('Keep my work');
  });

  it('confirms only from the destructive button', () => {
    click('confirm-ok');
    expect({ confirmed, cancelled }).toEqual({ confirmed: 1, cancelled: 0 });
  });

  it('cancels from the Cancel button, from Escape and from a click outside the dialog, but not from a click inside it', () => {
    click('confirm-cancel');
    el.querySelector('[role=alertdialog]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    el.querySelector<HTMLElement>('[data-testid=confirm-backdrop]')!.click();
    expect(cancelled).toBe(3);
    el.querySelector<HTMLElement>('[role=alertdialog]')!.click();
    expect(cancelled).toBe(3);
    expect(confirmed).toBe(0);
  });
});
