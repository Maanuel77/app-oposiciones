import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsersService } from '../users.service';
import { ProfilePasswordComponent } from './profile-password.component';

describe('ProfilePasswordComponent', () => {
  const location = { back: vi.fn() };
  const usersService = {
    getProfile: vi.fn(),
    changePassword: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    usersService.getProfile.mockReturnValue(of({
      id: 1,
      nombre: 'Opositora',
      email: 'opositora@example.com',
      rol: 'USER',
      activo: true,
    }));

    await TestBed.configureTestingModule({
      imports: [ProfilePasswordComponent],
      providers: [
        { provide: Location, useValue: location },
        { provide: UsersService, useValue: usersService },
      ],
    }).compileComponents();
  });

  it('navigates back when cancelling the password form', () => {
    const fixture = TestBed.createComponent(ProfilePasswordComponent);
    fixture.detectChanges();

    const cancelButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((button) => button.textContent?.trim() === 'Cancelar');

    cancelButton?.click();

    expect(location.back).toHaveBeenCalledOnce();
  });
});
