import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LampComponent } from './lamp.component';

@Component({ standalone: true, imports: [LampComponent], template: `<app-lamp [(lit)]="lit" />` })
class HostComponent {
  readonly lit = signal(false);
}

describe('LampComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let handle: SVGGElement;

  const pointer = (type: string, clientY: number) =>
    handle.dispatchEvent(new PointerEvent(type, { clientY, pointerId: 1, bubbles: true }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    // One SVG unit per pixel, so the distances below mean what they say.
    (fixture.nativeElement.querySelector('app-lamp') as HTMLElement).style.width = '240px';
    fixture.detectChanges();
    handle = fixture.nativeElement.querySelector('.handle');
  });

  it('starts off, and exposes itself as a switch', () => {
    expect(fixture.componentInstance.lit()).toBeFalse();
    expect(handle.getAttribute('role')).toBe('switch');
    expect(handle.getAttribute('aria-checked')).toBe('false');
  });

  it('switches with Enter and with Space, so the keyboard works without the pointer', () => {
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.lit()).toBeTrue();
    expect(handle.getAttribute('aria-checked')).toBe('true');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(fixture.componentInstance.lit()).toBeFalse();
  });

  it('switches on a tap that barely moves', () => {
    pointer('pointerdown', 100);
    pointer('pointerup', 102);
    expect(fixture.componentInstance.lit()).toBeTrue();
  });

  it('switches when the cord is pulled far enough', () => {
    pointer('pointerdown', 100);
    pointer('pointermove', 135);
    pointer('pointerup', 135);
    expect(fixture.componentInstance.lit()).toBeTrue();
  });

  it('does nothing when the cord is only tugged a little', () => {
    pointer('pointerdown', 100);
    pointer('pointermove', 112);
    pointer('pointerup', 112);
    expect(fixture.componentInstance.lit()).toBeFalse();
  });

  it('lets go of a cancelled drag without switching', () => {
    pointer('pointerdown', 100);
    pointer('pointermove', 140);
    pointer('pointercancel', 140);
    pointer('pointerup', 140);
    expect(fixture.componentInstance.lit()).toBeFalse();
  });
});
